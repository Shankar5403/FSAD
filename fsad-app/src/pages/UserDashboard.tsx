import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import { Briefcase, Clock, CheckCircle2, Star, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

export const UserDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [bookings, setBookings] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [reviewingBooking, setReviewingBooking] = React.useState<any>(null);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState('');

  const fetchBookings = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/bookings/user/${user.id}`);
      const data = await res.json();
      setBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchBookings();
  }, [user]);

  const handleSubmitReview = async () => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id: reviewingBooking.id,
          user_id: user?.id,
          professional_id: reviewingBooking.professional_id,
          rating,
          comment,
        }),
      });
      if (res.ok) {
        setReviewingBooking(null);
        fetchBookings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'accepted': return 'bg-blue-100 text-blue-700';
      case 'completed': return 'bg-emerald-100 text-emerald-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
        <p className="text-slate-500">Manage your bookings and service history.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <Briefcase className="w-5 h-5 mr-2 text-indigo-600" />
            Recent Bookings
          </h2>
          
          {loading ? (
            <div className="animate-pulse space-y-4">
              {[1, 2].map(i => <div key={i} className="h-32 bg-slate-100 rounded-2xl"></div>)}
            </div>
          ) : bookings.length > 0 ? (
            bookings.map((booking) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold mr-4">
                      {booking.professional_name[0]}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{booking.service_name}</h3>
                      <p className="text-sm text-slate-500">with {booking.professional_name}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(booking.status)}`}>
                    {booking.status}
                  </span>
                </div>
                
                <div className="mt-6 flex items-center justify-between text-sm">
                  <div className="flex space-x-6 text-slate-500">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {new Date(booking.booking_date).toLocaleDateString()}
                    </div>
                    <div className="font-bold text-slate-900">${booking.total_price}</div>
                  </div>
                  <div className="flex space-x-2">
                    {booking.status === 'completed' && (
                      <button
                        onClick={() => setReviewingBooking(booking)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700"
                      >
                        Leave Review
                      </button>
                    )}
                    <button 
                      onClick={() => navigate(`/chat/${booking.professional_id}`)}
                      className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50"
                    >
                      Message
                    </button>
                    <button className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50">
                      View Details
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-500">You haven't made any bookings yet.</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-600 p-6 rounded-3xl text-white shadow-lg shadow-indigo-200">
            <h3 className="font-bold text-lg mb-2">Need help?</h3>
            <p className="text-indigo-100 text-sm mb-4">Our support team is available 24/7 to assist you with any issues.</p>
            <button className="w-full py-3 bg-white text-indigo-600 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors">
              Contact Support
            </button>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">Quick Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Total Spent</span>
                <span className="font-bold text-slate-900">$1,240</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Completed Jobs</span>
                <span className="font-bold text-slate-900">12</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Active Requests</span>
                <span className="font-bold text-slate-900">2</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {reviewingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
          >
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Rate your experience</h3>
            <p className="text-slate-500 mb-6">How was your service with {reviewingBooking.professional_name}?</p>
            
            <div className="flex justify-center space-x-2 mb-6">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setRating(s)}
                  className={`p-2 rounded-xl transition-all ${rating >= s ? 'text-yellow-400' : 'text-slate-200'}`}
                >
                  <Star className={`w-8 h-8 ${rating >= s ? 'fill-current' : ''}`} />
                </button>
              ))}
            </div>

            <textarea
              className="w-full p-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none mb-6 h-32"
              placeholder="Share your thoughts..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            ></textarea>

            <div className="flex space-x-3">
              <button
                onClick={() => setReviewingBooking(null)}
                className="flex-1 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReview}
                className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100"
              >
                Submit Review
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
