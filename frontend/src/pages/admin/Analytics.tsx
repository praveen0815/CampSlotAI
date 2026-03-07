import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Users, Calendar, Trophy, Clock, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useSportsStore } from '../../stores/sportsStore';
import { useVenuesStore } from '../../stores/venuesStore';
import { useBookingsStore } from '../../stores/bookingsStore';

export default function Analytics() {
  const { sports, fetchSports } = useSportsStore();
  const { venues, fetchVenues } = useVenuesStore();
  const { stats, fetchBookingStats } = useBookingsStore();

  useEffect(() => {
    fetchSports();
    fetchVenues();
    fetchBookingStats();
  }, [fetchSports, fetchVenues, fetchBookingStats]);

  // Mock data for charts (in production, fetch from Supabase)
  const weeklyBookings = [
    { day: 'Mon', bookings: 12 },
    { day: 'Tue', bookings: 18 },
    { day: 'Wed', bookings: 15 },
    { day: 'Thu', bookings: 22 },
    { day: 'Fri', bookings: 28 },
    { day: 'Sat', bookings: 35 },
    { day: 'Sun', bookings: 30 },
  ];

  const sportPopularity = [
    { name: 'Cricket', bookings: 145, color: 'bg-blue-500' },
    { name: 'Badminton', bookings: 120, color: 'bg-green-500' },
    { name: 'Football', bookings: 98, color: 'bg-purple-500' },
    { name: 'Basketball', bookings: 76, color: 'bg-orange-500' },
    { name: 'Table Tennis', bookings: 65, color: 'bg-pink-500' },
    { name: 'Volleyball', bookings: 54, color: 'bg-yellow-500' },
  ];

  const peakHours = [
    { time: '6-7 AM', percentage: 45 },
    { time: '7-8 AM', percentage: 65 },
    { time: '4-5 PM', percentage: 78 },
    { time: '5-6 PM', percentage: 92 },
    { time: '6-7 PM', percentage: 88 },
    { time: '7-8 PM', percentage: 72 },
  ];

  const maxBookings = Math.max(...weeklyBookings.map(d => d.bookings));
  const maxSportBookings = Math.max(...sportPopularity.map(s => s.bookings));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-600 mt-1">Track booking trends and facility usage</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Bookings</p>
              <p className="text-2xl font-bold mt-1">{stats?.totalBookings || 0}</p>
              <div className="flex items-center gap-1 mt-2 text-green-600 text-sm">
                <ArrowUpRight className="w-4 h-4" />
                <span>12% vs last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Users</p>
              <p className="text-2xl font-bold mt-1">248</p>
              <div className="flex items-center gap-1 mt-2 text-green-600 text-sm">
                <ArrowUpRight className="w-4 h-4" />
                <span>8% vs last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg. Daily Bookings</p>
              <p className="text-2xl font-bold mt-1">23</p>
              <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                <ArrowDownRight className="w-4 h-4" />
                <span>3% vs last week</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Facility Utilization</p>
              <p className="text-2xl font-bold mt-1">76%</p>
              <div className="flex items-center gap-1 mt-2 text-green-600 text-sm">
                <ArrowUpRight className="w-4 h-4" />
                <span>5% vs last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Bookings Chart */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Weekly Bookings</h2>
          <div className="flex items-end justify-between h-48 gap-2">
            {weeklyBookings.map((item) => (
              <div key={item.day} className="flex flex-col items-center flex-1">
                <div 
                  className="w-full bg-blue-500 rounded-t-lg transition-all hover:bg-blue-600"
                  style={{ height: `${(item.bookings / maxBookings) * 100}%` }}
                />
                <span className="text-xs text-gray-600 mt-2">{item.day}</span>
                <span className="text-xs font-medium text-gray-900">{item.bookings}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sport Popularity */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Sport Popularity</h2>
          <div className="space-y-4">
            {sportPopularity.map((sport) => (
              <div key={sport.name} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-700">{sport.name}</span>
                  <span className="font-medium text-gray-900">{sport.bookings} bookings</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${sport.color} rounded-full transition-all`}
                    style={{ width: `${(sport.bookings / maxSportBookings) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Peak Hours */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Peak Hours</h2>
          </div>
          <div className="space-y-3">
            {peakHours.map((hour) => (
              <div key={hour.time} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-20">{hour.time}</span>
                <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all ${
                      hour.percentage >= 80 ? 'bg-red-500' : 
                      hour.percentage >= 60 ? 'bg-orange-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${hour.percentage}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900 w-12">{hour.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Venues */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Top Venues</h2>
          </div>
          <div className="space-y-4">
            {[
              { name: 'BIT Indoor Badminton Court', bookings: 89, trend: '+12%' },
              { name: 'BIT Play Field Cricket Field', bookings: 76, trend: '+8%' },
              { name: 'BIT Sports Complex', bookings: 65, trend: '+5%' },
              { name: 'Boys Recreation Hall', bookings: 54, trend: '+3%' },
            ].map((venue, idx) => (
              <div key={venue.name} className="flex items-center gap-3">
                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                  {idx + 1}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{venue.name}</p>
                  <p className="text-xs text-gray-500">{venue.bookings} bookings</p>
                </div>
                <span className="text-xs text-green-600 font-medium">{venue.trend}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {[
              { action: 'New booking', user: 'Rahul S.', sport: 'Cricket', time: '2 min ago' },
              { action: 'Cancelled', user: 'Priya M.', sport: 'Badminton', time: '15 min ago' },
              { action: 'New booking', user: 'Arun K.', sport: 'Football', time: '32 min ago' },
              { action: 'New booking', user: 'Sneha P.', sport: 'Table Tennis', time: '1 hr ago' },
            ].map((activity, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className={`w-2 h-2 mt-2 rounded-full ${
                  activity.action === 'Cancelled' ? 'bg-red-500' : 'bg-green-500'
                }`} />
                <div className="flex-1">
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">{activity.user}</span>
                    {' '}{activity.action.toLowerCase()} {activity.sport}
                  </p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
