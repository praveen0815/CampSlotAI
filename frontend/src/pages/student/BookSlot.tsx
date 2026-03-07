import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Clock, Check, MapPin, Trophy, ChevronRight, Sun, Sunset } from 'lucide-react';
import { useSportsStore } from '../../stores/sportsStore';
import { useSlotsStore } from '../../stores/slotsStore';
import { useBookingsStore } from '../../stores/bookingsStore';
import { Sport, Slot } from '../../types';
import { format, addDays } from 'date-fns';
import toast from 'react-hot-toast';

// Default slot timings
const SLOT_TIMINGS = {
  morning: [
    { time: '6:00 AM - 7:00 AM', period: 'Early Morning' },
    { time: '7:00 AM - 8:00 AM', period: 'Morning' },
    { time: '8:00 AM - 9:00 AM', period: 'Late Morning' },
  ],
  evening: [
    { time: '4:00 PM - 5:00 PM', period: 'Afternoon' },
    { time: '5:00 PM - 6:00 PM', period: 'Evening' },
    { time: '6:00 PM - 7:00 PM', period: 'Evening' },
    { time: '7:00 PM - 8:00 PM', period: 'Late Evening' },
  ],
};

export default function BookSlot() {
  const [searchParams] = useSearchParams();
  const { sports, fetchSports } = useSportsStore();
  const { slots, fetchAvailableSlots, isLoading: slotsLoading } = useSlotsStore();
  const { createBooking, isLoading: bookingLoading } = useBookingsStore();

  const [selectedSport, setSelectedSport] = useState<Sport | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [step, setStep] = useState<number>(1);
  const [bookingConfirmation, setBookingConfirmation] = useState<{
    bookingId: string;
    sport: string;
    venue: string;
    date: string;
    time: string;
  } | null>(null);

  // Generate next 7 days for date selection
  const dateOptions = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(new Date(), i);
    return {
      value: format(date, 'yyyy-MM-dd'),
      label: format(date, 'EEE, MMM d'),
      isToday: i === 0,
    };
  });

  useEffect(() => {
    fetchSports();
  }, [fetchSports]);

  useEffect(() => {
    const sportId = searchParams.get('sport');
    if (sportId && sports.length > 0) {
      const sport = sports.find(s => s._id === sportId);
      if (sport) {
        setSelectedSport(sport);
        setStep(2);
      }
    }
  }, [searchParams, sports]);

  useEffect(() => {
    if (selectedSport && selectedDate) {
      fetchAvailableSlots({
        sportId: selectedSport._id,
        date: selectedDate,
      });
    }
  }, [selectedSport, selectedDate, fetchAvailableSlots]);

  const handleSportSelect = (sport: Sport) => {
    setSelectedSport(sport);
    setSelectedSlot(null);
    setStep(2);
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleSlotSelect = (slot: Slot) => {
    setSelectedSlot(slot);
    setStep(3);
  };

  const handleBooking = async () => {
    if (!selectedSport || !selectedSlot) return;

    try {
      const booking = await createBooking({
        sportId: selectedSport._id,
        venueId: selectedSlot.venueId._id,
        slotId: selectedSlot._id,
      });

      setBookingConfirmation({
        bookingId: booking.bookingId,
        sport: selectedSport.sportName,
        venue: selectedSlot.venueId.venueName,
        date: format(new Date(selectedSlot.date), 'EEEE, MMMM d, yyyy'),
        time: `${selectedSlot.startTime} - ${selectedSlot.endTime}`,
      });

      setStep(4);
      toast.success('Booking confirmed!');
    } catch {
      toast.error('Failed to book slot');
    }
  };

  const resetBooking = () => {
    setSelectedSport(null);
    setSelectedSlot(null);
    setBookingConfirmation(null);
    setStep(1);
  };

  // Filter available slots for the selected sport and date
  const availableSlots = slots.filter(slot => 
    slot.status === 'available' && 
    slot.sportId?._id === selectedSport?._id
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress Steps */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between">
          {[
            { num: 1, label: 'Select Sport' },
            { num: 2, label: 'Choose Slot' },
            { num: 3, label: 'Confirm' },
            { num: 4, label: 'Done' },
          ].map((s, idx) => (
            <div key={s.num} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                    step >= s.num
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {step > s.num ? <Check className="w-5 h-5" /> : s.num}
                </div>
                <span className={`text-xs mt-2 ${step >= s.num ? 'text-primary-600' : 'text-gray-400'}`}>
                  {s.label}
                </span>
              </div>
              {idx < 3 && (
                <ChevronRight className={`w-5 h-5 mx-4 ${step > s.num ? 'text-primary-600' : 'text-gray-300'}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Select Sport */}
      {step === 1 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Select a Sport</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {sports.map((sport) => (
              <button
                key={sport._id}
                onClick={() => handleSportSelect(sport)}
                className="flex flex-col items-center p-6 bg-gray-50 rounded-xl hover:bg-primary-50 hover:border-primary-300 border-2 border-transparent transition-all"
              >
                <span className="text-4xl mb-3">{sport.icon}</span>
                <span className="font-medium text-gray-900">{sport.sportName}</span>
                <span className="text-xs text-gray-500 mt-1 text-center">{sport.venueId?.venueName}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Choose Date and Slot */}
      {step === 2 && selectedSport && (
        <div className="space-y-6">
          {/* Selected Sport Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-4xl">{selectedSport.icon}</span>
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedSport.sportName}</h3>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {selectedSport.venueId?.venueName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setStep(1)}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Change
              </button>
            </div>
          </div>

          {/* Date Selection */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary-600" />
              Select Date
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {dateOptions.map((date) => (
                <button
                  key={date.value}
                  onClick={() => handleDateSelect(date.value)}
                  className={`flex-shrink-0 px-4 py-3 rounded-xl border-2 transition-all ${
                    selectedDate === date.value
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="text-sm font-medium">
                    {date.isToday ? 'Today' : date.label}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Time Slots */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary-600" />
              Available Time Slots
            </h3>
            {slotsLoading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-gray-500 mt-4">Loading slots...</p>
              </div>
            ) : availableSlots.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {availableSlots.map((slot) => (
                  <button
                    key={slot._id}
                    onClick={() => handleSlotSelect(slot)}
                    className={`p-4 rounded-xl border-2 transition-all text-center ${
                      selectedSlot?._id === slot._id
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-primary-300 hover:bg-primary-50'
                    }`}
                  >
                    <Clock className="w-5 h-5 mx-auto mb-2 text-gray-400" />
                    <p className="font-medium">
                      {slot.startTime} - {slot.endTime}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-6">
                <div className="text-center mb-6">
                  <Clock className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600 font-medium">No available slots for this date</p>
                  <p className="text-sm text-gray-400 mt-1">Try selecting a different date or check our regular timings below</p>
                </div>

                {/* Default Slot Timings Showcase */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-gray-700 text-center mb-4">Regular Booking Timings</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Morning */}
                    <div className="bg-white rounded-xl p-4 border border-amber-100">
                      <div className="flex items-center gap-2 mb-3">
                        <Sun className="w-5 h-5 text-amber-500" />
                        <span className="font-semibold text-amber-700">Morning Session</span>
                      </div>
                      <div className="space-y-2">
                        {SLOT_TIMINGS.morning.map((slot, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-gray-600 bg-amber-50 px-3 py-2 rounded-lg">
                            <Clock className="w-3 h-3 text-amber-400" />
                            <span>{slot.time}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Evening */}
                    <div className="bg-white rounded-xl p-4 border border-indigo-100">
                      <div className="flex items-center gap-2 mb-3">
                        <Sunset className="w-5 h-5 text-indigo-500" />
                        <span className="font-semibold text-indigo-700">Evening Session</span>
                      </div>
                      <div className="space-y-2">
                        {SLOT_TIMINGS.evening.map((slot, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-gray-600 bg-indigo-50 px-3 py-2 rounded-lg">
                            <Clock className="w-3 h-3 text-indigo-400" />
                            <span>{slot.time}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Confirm Booking */}
      {step === 3 && selectedSport && selectedSlot && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Confirm Your Booking</h2>
          <div className="bg-gray-50 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-4xl">{selectedSport.icon}</span>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{selectedSport.sportName}</h3>
                <p className="text-gray-500 flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {selectedSlot.venueId.venueName}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium text-gray-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary-600" />
                  {format(new Date(selectedSlot.date), 'EEEE, MMMM d, yyyy')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Time</p>
                <p className="font-medium text-gray-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary-600" />
                  {selectedSlot.startTime} - {selectedSlot.endTime}
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setStep(2)}
              className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleBooking}
              disabled={bookingLoading}
              className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {bookingLoading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Booking Confirmation */}
      {step === 4 && bookingConfirmation && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
          <p className="text-gray-500 mb-6">Your slot has been successfully booked</p>
          
          <div className="bg-gray-50 rounded-xl p-6 text-left space-y-4 max-w-md mx-auto">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-gray-500">Booking ID</span>
              <span className="font-mono font-bold text-primary-600">{bookingConfirmation.bookingId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Sport</span>
              <span className="font-medium text-gray-900">{bookingConfirmation.sport}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Venue</span>
              <span className="font-medium text-gray-900">{bookingConfirmation.venue}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Date</span>
              <span className="font-medium text-gray-900">{bookingConfirmation.date}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Time</span>
              <span className="font-medium text-gray-900">{bookingConfirmation.time}</span>
            </div>
          </div>

          <div className="flex gap-3 mt-6 max-w-md mx-auto">
            <button
              onClick={resetBooking}
              className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Book Another
            </button>
            <a
              href="/student/bookings"
              className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors text-center"
            >
              View My Bookings
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
