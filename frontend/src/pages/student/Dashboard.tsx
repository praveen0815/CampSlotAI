import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Calendar, Clock, ArrowRight, MapPin } from 'lucide-react';
import { useSportsStore } from '../../stores/sportsStore';
import { useBookingsStore } from '../../stores/bookingsStore';
import { format } from 'date-fns';

export default function StudentDashboard() {
  const { sports, fetchSports } = useSportsStore();
  const { myBookings, fetchMyBookings } = useBookingsStore();

  useEffect(() => {
    fetchSports();
    fetchMyBookings();
  }, [fetchSports, fetchMyBookings]);

  const upcomingBookings = myBookings
    .filter(b => b.bookingStatus === 'confirmed')
    .slice(0, 3);

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          to="/student/book"
          className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl p-6 text-white hover:from-primary-700 hover:to-primary-800 transition-all"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold mb-2">Book a Slot</h2>
              <p className="text-primary-100">Reserve your spot for your favorite sport</p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-primary-100">
            <span>Browse available slots</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>

        <Link
          to="/student/bookings"
          className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 text-white hover:from-green-700 hover:to-green-800 transition-all"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold mb-2">My Bookings</h2>
              <p className="text-green-100">View and manage your reservations</p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-green-100">
            <span>{myBookings.filter(b => b.bookingStatus === 'confirmed').length} active bookings</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>
      </div>

      {/* Upcoming Bookings */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Upcoming Bookings</h2>
          <Link
            to="/student/bookings"
            className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
          >
            View all
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {upcomingBookings.length > 0 ? (
          <div className="space-y-4">
            {upcomingBookings.map((booking) => (
              <div
                key={booking._id}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl"
              >
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center text-2xl">
                  {booking.sportId?.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{booking.sportId?.sportName}</h3>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {booking.venueId?.venueName}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">{formatDate(booking.slotId?.date)}</p>
                  <p className="text-sm text-gray-500 flex items-center gap-1 justify-end">
                    <Clock className="w-3 h-3" />
                    {booking.slotId?.startTime} - {booking.slotId?.endTime}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No upcoming bookings</p>
            <Link
              to="/student/book"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
            >
              Book Now
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Available Sports Showcase */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Available Sports</h2>
            <p className="text-sm text-gray-500">Click on any sport to book a slot</p>
          </div>
          <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">{sports.length} sports</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {sports.map((sport) => (
            <Link
              key={sport._id}
              to={`/student/book?sport=${sport._id}`}
              className="flex flex-col items-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl hover:from-primary-50 hover:to-primary-100 border-2 border-transparent hover:border-primary-300 transition-all group cursor-pointer"
            >
              <div className="w-14 h-14 bg-white rounded-xl shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <span className="text-3xl">{sport.icon}</span>
              </div>
              <span className="text-sm font-semibold text-gray-900 text-center group-hover:text-primary-700">
                {sport.sportName}
              </span>
              <span className="text-xs text-gray-500 text-center mt-1 truncate w-full">
                {sport.venueId?.venueName?.split(' ').slice(0, 3).join(' ')}
              </span>
            </Link>
          ))}
        </div>
        {sports.length === 0 && (
          <div className="text-center py-8">
            <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No sports available yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
