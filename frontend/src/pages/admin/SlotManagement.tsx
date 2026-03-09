import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Calendar, Clock, Sun, Sunset } from 'lucide-react';
import { useSlotsStore } from '../../stores/slotsStore';
import { useSportsStore } from '../../stores/sportsStore';
import { useVenuesStore } from '../../stores/venuesStore';
import { Slot } from '../../types';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface SlotFormData {
  sportId: string;
  venueId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'available' | 'booked' | 'disabled';
}

const MORNING_SLOTS = [
  { startTime: '06:00', endTime: '07:00', label: '6:00 AM - 7:00 AM' },
  { startTime: '07:00', endTime: '08:00', label: '7:00 AM - 8:00 AM' },
  { startTime: '08:00', endTime: '09:00', label: '8:00 AM - 9:00 AM' },
];

const EVENING_SLOTS = [
  { startTime: '16:00', endTime: '17:00', label: '4:00 PM - 5:00 PM' },
  { startTime: '17:00', endTime: '18:00', label: '5:00 PM - 6:00 PM' },
  { startTime: '18:00', endTime: '19:00', label: '6:00 PM - 7:00 PM' },
  { startTime: '19:00', endTime: '20:00', label: '7:00 PM - 8:00 PM' },
];

const DEFAULT_SLOTS = [...MORNING_SLOTS, ...EVENING_SLOTS];

export default function SlotManagement() {
  const { slots, fetchSlots, createSlot, createBulkSlots, updateSlot, deleteSlot, isLoading } = useSlotsStore();
  const { sports, fetchSports } = useSportsStore();
  const { venues, fetchVenues } = useVenuesStore();
  
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedSport, setSelectedSport] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<Slot | null>(null);
  const [formData, setFormData] = useState<SlotFormData>({
    sportId: '',
    venueId: '',
    date: selectedDate,
    startTime: '06:00',
    endTime: '07:00',
    status: 'available',
  });
  const [bulkFormData, setBulkFormData] = useState({
    sportId: '',
    venueId: '',
    date: selectedDate,
    selectedSlots: DEFAULT_SLOTS.map(() => true),
  });

  useEffect(() => {
    fetchSports();
    fetchVenues();
  }, [fetchSports, fetchVenues]);

  useEffect(() => {
    const filters: { date?: string; sportId?: string } = { date: selectedDate };
    if (selectedSport) filters.sportId = selectedSport;
    fetchSlots(filters);
  }, [selectedDate, selectedSport, fetchSlots]);

  const filteredSlots = slots.filter(slot => {
    const slotDate = format(new Date(slot.date), 'yyyy-MM-dd');
    return slotDate === selectedDate;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-700';
      case 'booked':
        return 'bg-blue-100 text-blue-700';
      case 'disabled':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const openCreateModal = () => {
    setEditingSlot(null);
    const selectedSportData = sports.find(s => s._id === selectedSport);
    setFormData({
      sportId: selectedSport || sports[0]?._id || '',
      venueId: selectedSportData?.venueId._id || venues[0]?._id || '',
      date: selectedDate,
      startTime: '06:00',
      endTime: '07:00',
      status: 'available',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (slot: Slot) => {
    setEditingSlot(slot);
    setFormData({
      sportId: slot.sportId._id,
      venueId: slot.venueId._id,
      date: format(new Date(slot.date), 'yyyy-MM-dd'),
      startTime: slot.startTime,
      endTime: slot.endTime,
      status: slot.status,
    });
    setIsModalOpen(true);
  };

  const openBulkModal = () => {
    const selectedSportData = sports.find(s => s._id === selectedSport);
    setBulkFormData({
      sportId: selectedSport || sports[0]?._id || '',
      venueId: selectedSportData?.venueId._id || venues[0]?._id || '',
      date: selectedDate,
      selectedSlots: DEFAULT_SLOTS.map(() => true),
    });
    setIsBulkModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSlot) {
        await updateSlot(editingSlot._id, formData as unknown as Partial<Slot>);
        toast.success('Slot updated successfully');
      } else {
        await createSlot({
          ...formData,
          date: new Date(formData.date).toISOString(),
        } as unknown as Partial<Slot>);
        toast.success('Slot created successfully');
      }
      setIsModalOpen(false);
      fetchSlots({ date: selectedDate });
    } catch {
      toast.error('Operation failed');
    }
  };

  const handleBulkCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedSlotTimings = DEFAULT_SLOTS.filter((_, idx) => bulkFormData.selectedSlots[idx]);
      await createBulkSlots({
        sportId: bulkFormData.sportId,
        venueId: bulkFormData.venueId,
        date: bulkFormData.date,
        slots: selectedSlotTimings,
      });
      toast.success('Slots created successfully');
      setIsBulkModalOpen(false);
      fetchSlots({ date: selectedDate });
    } catch {
      toast.error('Failed to create slots');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this slot?')) {
      try {
        await deleteSlot(id);
        toast.success('Slot deleted successfully');
      } catch {
        toast.error('Failed to delete slot');
      }
    }
  };

  const handleSportChange = (sportId: string) => {
    const sport = sports.find(s => s._id === sportId);
    setFormData({
      ...formData,
      sportId,
      venueId: sport?.venueId._id || formData.venueId,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Slot Management</h1>
          <p className="text-gray-600 mt-1">Create and manage booking slots for sports facilities</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={openBulkModal}
            className="inline-flex items-center gap-2 px-4 py-2 border border-primary-600 text-primary-600 rounded-xl hover:bg-primary-50 transition-colors"
          >
            <Clock className="w-5 h-5" />
            Bulk Create
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Slot
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Sport
            </label>
            <select
              value={selectedSport}
              onChange={(e) => setSelectedSport(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Sports</option>
              {sports.map((sport) => (
                <option key={sport._id} value={sport._id}>
                  {sport.icon} {sport.sportName}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <div className="grid grid-cols-3 gap-2 w-full">
              <div className="text-center p-2 bg-green-50 rounded-lg">
                <span className="text-xs text-green-600 font-medium">Available</span>
                <p className="text-lg font-bold text-green-700">
                  {filteredSlots.filter(s => s.status === 'available').length}
                </p>
              </div>
              <div className="text-center p-2 bg-blue-50 rounded-lg">
                <span className="text-xs text-blue-600 font-medium">Booked</span>
                <p className="text-lg font-bold text-blue-700">
                  {filteredSlots.filter(s => s.status === 'booked').length}
                </p>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded-lg">
                <span className="text-xs text-gray-600 font-medium">Disabled</span>
                <p className="text-lg font-bold text-gray-700">
                  {filteredSlots.filter(s => s.status === 'disabled').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slots Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Sport</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Venue</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Time</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSlots.map((slot) => (
                <tr key={slot._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{slot.sportId?.icon}</span>
                      <span className="font-medium text-gray-900">{slot.sportId?.sportName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{slot.venueId?.venueName}</td>
                  <td className="px-6 py-4">
                    <span className="text-gray-900 font-medium">
                      {slot.startTime} - {slot.endTime}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(slot.status)}`}>
                      {slot.status.charAt(0).toUpperCase() + slot.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(slot)}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(slot._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredSlots.length === 0 && (
          <div className="py-8 px-6">
            {/* Default Slot Timings Showcase */}
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-8">
                <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No slots found for the selected date</h3>
                <p className="text-gray-500">Create slots using our default timing schedule below</p>
              </div>

              {/* Slot Timings Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Morning Session */}
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-amber-100 rounded-xl">
                      <Sun className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-amber-800">Morning Session</h4>
                      <p className="text-sm text-amber-600">6:00 AM - 9:00 AM</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {MORNING_SLOTS.map((slot, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-3 bg-white/70 rounded-xl border border-amber-100"
                      >
                        <Clock className="w-4 h-4 text-amber-500" />
                        <span className="font-medium text-amber-800">{slot.label}</span>
                        <span className="ml-auto text-xs text-amber-600 bg-amber-100 px-2 py-1 rounded-full">1 hour</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Evening Session */}
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-indigo-100 rounded-xl">
                      <Sunset className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-indigo-800">Evening Session</h4>
                      <p className="text-sm text-indigo-600">4:00 PM - 8:00 PM</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {EVENING_SLOTS.map((slot, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-3 bg-white/70 rounded-xl border border-indigo-100"
                      >
                        <Clock className="w-4 h-4 text-indigo-500" />
                        <span className="font-medium text-indigo-800">{slot.label}</span>
                        <span className="ml-auto text-xs text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">1 hour</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="flex justify-center gap-6 mb-6 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                  <span>3 Morning Slots</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-indigo-400"></div>
                  <span>4 Evening Slots</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  <span>7 Total Slots/Day</span>
                </div>
              </div>

              {/* Create Button */}
              <div className="text-center">
                <button
                  onClick={openBulkModal}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all hover:shadow-lg"
                >
                  <Clock className="w-5 h-5" />
                  Create slots for this date
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit/Create Single Slot Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingSlot ? 'Edit Slot' : 'Create Slot'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sport</label>
                <select
                  value={formData.sportId}
                  onChange={(e) => handleSportChange(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select sport</option>
                  {sports.map((sport) => (
                    <option key={sport._id} value={sport._id}>
                      {sport.icon} {sport.sportName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Venue</label>
                <select
                  value={formData.venueId}
                  onChange={(e) => setFormData({ ...formData, venueId: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select venue</option>
                  {venues.map((venue) => (
                    <option key={venue._id} value={venue._id}>
                      {venue.venueName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as 'available' | 'booked' | 'disabled' })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="available">Available</option>
                  <option value="booked">Booked</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Create Modal */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900">Bulk Create Slots</h2>
              <button
                onClick={() => setIsBulkModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleBulkCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sport</label>
                <select
                  value={bulkFormData.sportId}
                  onChange={(e) => {
                    const sport = sports.find(s => s._id === e.target.value);
                    setBulkFormData({ 
                      ...bulkFormData, 
                      sportId: e.target.value,
                      venueId: sport?.venueId._id || bulkFormData.venueId,
                    });
                  }}
                  required
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select sport</option>
                  {sports.map((sport) => (
                    <option key={sport._id} value={sport._id}>
                      {sport.icon} {sport.sportName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Venue</label>
                <select
                  value={bulkFormData.venueId}
                  onChange={(e) => setBulkFormData({ ...bulkFormData, venueId: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select venue</option>
                  {venues.map((venue) => (
                    <option key={venue._id} value={venue._id}>
                      {venue.venueName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={bulkFormData.date}
                  onChange={(e) => setBulkFormData({ ...bulkFormData, date: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Select Time Slots</label>
                
                {/* Morning Session */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span className="text-sm font-semibold text-amber-700">Morning (6 AM - 9 AM)</span>
                  </div>
                  <div className="space-y-2 pl-6">
                    {MORNING_SLOTS.map((slot, idx) => (
                      <label
                        key={idx}
                        className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                          bulkFormData.selectedSlots[idx]
                            ? 'border-amber-400 bg-amber-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={bulkFormData.selectedSlots[idx]}
                          onChange={(e) => {
                            const newSelected = [...bulkFormData.selectedSlots];
                            newSelected[idx] = e.target.checked;
                            setBulkFormData({ ...bulkFormData, selectedSlots: newSelected });
                          }}
                          className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                        />
                        <Clock className="w-4 h-4 text-amber-400" />
                        <span className="font-medium text-gray-700">{slot.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Evening Session */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Sunset className="w-4 h-4 text-indigo-500" />
                    <span className="text-sm font-semibold text-indigo-700">Evening (4 PM - 8 PM)</span>
                  </div>
                  <div className="space-y-2 pl-6">
                    {EVENING_SLOTS.map((slot, idx) => (
                      <label
                        key={idx + MORNING_SLOTS.length}
                        className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                          bulkFormData.selectedSlots[idx + MORNING_SLOTS.length]
                            ? 'border-indigo-400 bg-indigo-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={bulkFormData.selectedSlots[idx + MORNING_SLOTS.length]}
                          onChange={(e) => {
                            const newSelected = [...bulkFormData.selectedSlots];
                            newSelected[idx + MORNING_SLOTS.length] = e.target.checked;
                            setBulkFormData({ ...bulkFormData, selectedSlots: newSelected });
                          }}
                          className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                        />
                        <Clock className="w-4 h-4 text-indigo-400" />
                        <span className="font-medium text-gray-700">{slot.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsBulkModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading || !bulkFormData.selectedSlots.some(s => s)}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Creating...' : 'Create Slots'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
