import { useEffect } from 'react';
import { Trophy, MapPin, Calendar, Clock, TrendingUp, Users } from 'lucide-react';
import { useSportsStore } from '../../stores/sportsStore';
import { useVenuesStore } from '../../stores/venuesStore';
import { useSlotsStore } from '../../stores/slotsStore';
import { useBookingsStore } from '../../stores/bookingsStore';

export default function AdminDashboard() {
  const { sports, fetchSports } = useSportsStore();
  const { venues, fetchVenues } = useVenuesStore();
  const { slots, fetchSlots } = useSlotsStore();
  const { stats, fetchBookingStats } = useBookingsStore();

  useEffect(() => {
    fetchSports();
    fetchVenues();
    fetchSlots();
    fetchBookingStats();
  }, [fetchSports, fetchVenues, fetchSlots, fetchBookingStats]);

  const activeSlots = slots.filter(s => s.status === 'available').length;

  const statsCards = [
    {
      title: 'Total Sports',
      value: sports.length,
      icon: Trophy,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      title: 'Total Venues',
      value: venues.length,
      icon: MapPin,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      title: 'Bookings Today',
      value: stats?.todayBookings || 0,
      icon: Calendar,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
    {
      title: 'Active Slots',
      value: activeSlots,
      icon: Clock,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-600 mt-1">Welcome to the admin dashboard. Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Quick Stats</h2>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Total Bookings</p>
                  <p className="text-sm text-gray-500">All time</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-gray-900">{stats?.totalBookings || 0}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Cancelled Bookings</p>
                  <p className="text-sm text-gray-500">All time</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-gray-900">{stats?.cancelledBookings || 0}</span>
            </div>
          </div>
        </div>

        {/* Sports Overview */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Sports Overview</h2>
            <Trophy className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {sports.slice(0, 6).map((sport) => (
              <div
                key={sport._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{sport.icon}</span>
                  <div>
                    <p className="font-medium text-gray-900">{sport.sportName}</p>
                    <p className="text-sm text-gray-500">{sport.venueId?.venueName}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  sport.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {sport.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
            {sports.length === 0 && (
              <p className="text-center text-gray-500 py-4">No sports available</p>
            )}
          </div>
        </div>
      </div>

      {/* All Sports Showcase */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">All Campus Sports</h2>
            <p className="text-sm text-gray-500">Sports facilities available for booking</p>
          </div>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
            {sports.length} sports
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
          {sports.map((sport) => (
            <div
              key={sport._id}
              className="flex flex-col items-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
            >
              <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-2">
                <span className="text-2xl">{sport.icon}</span>
              </div>
              <span className="text-sm font-medium text-gray-900 text-center">
                {sport.sportName}
              </span>
              <span className="text-xs text-gray-500 text-center mt-1 truncate w-full">
                {sport.venueId?.location || sport.venueId?.venueName?.split(' ').slice(0, 2).join(' ')}
              </span>
            </div>
          ))}
        </div>
        {sports.length === 0 && (
          <div className="text-center py-8">
            <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No sports configured yet. Add sports in Manage Sports.</p>
          </div>
        )}
      </div>
    </div>
  );
}
