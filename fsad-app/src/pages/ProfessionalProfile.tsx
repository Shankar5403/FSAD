import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, MapPin, Calendar, MessageSquare, ShieldCheck, CheckCircle2, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuthStore } from '../store';

export const ProfessionalProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [prof, setProf] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [selectedService, setSelectedService] = React.useState<any>(null);
  const [bookingDate, setBookingDate] = React.useState('');

  React.useEffect(() => {
    const fetchProf = async () => {
      try {
        const res = await fetch(`/api/professionals/${id}`);
        const data = await res.json();
        setProf(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProf();
  }, [id]);

  const handleHire = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!selectedService || !bookingDate) {
      alert('Please select a service and date');
      return;
    }

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          professional_id: prof.id,
          service_id: selectedService.id,
          booking_date: bookingDate,
          total_price: selectedService.price,
        }),
      });
      if (res.ok) {
        navigate('/dashboard/user?success=true');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  if (!prof) return <div className="text-center py-20">Professional not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center text-slate-500 hover:text-indigo-600 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to results
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Profile Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-8">
              <img
                src={`https://picsum.photos/seed/prof${prof.id}/400/400`}
                alt={prof.name}
                className="w-32 h-32 sm:w-48 sm:h-48 rounded-2xl object-cover shadow-lg"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl font-bold text-slate-900">{prof.name}</h1>
                    <p className="text-lg text-indigo-600 font-medium">{prof.profile.category}</p>
                  </div>
                  <div className="flex items-center bg-indigo-50 px-3 py-1.5 rounded-xl">
                    <Star className="w-5 h-5 text-yellow-400 fill-current" />
                    <span className="ml-1 text-lg font-bold text-indigo-700">{prof.profile.rating}</span>
                    <span className="ml-1 text-sm text-indigo-400 font-normal">({prof.profile.review_count} reviews)</span>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1 text-indigo-500" />
                    {prof.profile.location}
                  </div>
                  <div className="flex items-center">
                    <ShieldCheck className="w-4 h-4 mr-1 text-emerald-500" />
                    Verified Identity
                  </div>
                  <div className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-500" />
                    Background Checked
                  </div>
                </div>
                <div className="mt-6">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">About</h3>
                  <p className="mt-2 text-slate-600 leading-relaxed">{prof.profile.bio}</p>
                </div>
                <div className="mt-6">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Skills</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {prof.profile.skills?.split(',').map((skill: string) => (
                      <span key={skill} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium">
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Services */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Services Offered</h2>
            <div className="grid gap-4">
              {prof.services.map((service: any) => (
                <div
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className={`p-6 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedService?.id === service.id
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-slate-100 bg-slate-50 hover:border-indigo-200'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{service.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">{service.description}</p>
                    </div>
                    <span className="text-xl font-bold text-indigo-600">${service.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Client Reviews</h2>
            <div className="space-y-6">
              {prof.reviews.length > 0 ? prof.reviews.map((review: any) => (
                <div key={review.id} className="border-b border-slate-100 pb-6 last:border-0 last:pb-0">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold mr-3">
                        {review.reviewer_name[0]}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{review.reviewer_name}</div>
                        <div className="text-xs text-slate-400">{new Date(review.created_at).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-slate-200'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-600 text-sm">{review.comment}</p>
                </div>
              )) : (
                <p className="text-slate-500 italic">No reviews yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Booking Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-lg sticky top-24">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Book a Service</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <input
                    type="date"
                    className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex justify-between text-sm text-slate-500 mb-2">
                  <span>Service</span>
                  <span>{selectedService ? selectedService.name : 'None selected'}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-slate-900">
                  <span>Total</span>
                  <span>${selectedService ? selectedService.price : '0'}</span>
                </div>
              </div>

              <button
                onClick={handleHire}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
              >
                Confirm & Hire
              </button>

              <button 
                onClick={() => navigate(`/chat/${prof.id}`)}
                className="w-full py-4 border border-slate-200 text-slate-700 rounded-2xl font-bold flex items-center justify-center hover:bg-slate-50 transition-all"
              >
                <MessageSquare className="w-5 h-5 mr-2" />
                Message {prof.name.split(' ')[0]}
              </button>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <div className="flex items-center text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 mr-2 text-emerald-500" />
                Your payment is held securely until the job is completed.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
