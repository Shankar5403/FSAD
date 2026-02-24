import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Filter, Star, MapPin, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';

export const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [professionals, setProfessionals] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const category = searchParams.get('category') || '';
  const location = searchParams.get('location') || '';

  React.useEffect(() => {
    const fetchProfessionals = async () => {
      setLoading(true);
      try {
        const query = new URLSearchParams({ category, location }).toString();
        const res = await fetch(`/api/professionals?${query}`);
        const data = await res.json();
        setProfessionals(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfessionals();
  }, [category, location]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 space-y-4 md:space-y-0">
        <h1 className="text-2xl font-bold text-slate-900">
          {category ? `${category} Professionals` : 'All Professionals'}
          <span className="ml-2 text-sm font-normal text-slate-500">({professionals.length} found)</span>
        </h1>
        <div className="flex space-x-2">
          <button className="inline-flex items-center px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 bg-white hover:bg-slate-50">
            <Filter className="w-4 h-4 mr-2" />
            Category
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 bg-white hover:bg-slate-50">
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Sort by
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="hidden lg:block space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">Location</h3>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="City or Zip"
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                value={location}
                onChange={(e) => setSearchParams({ category, location: e.target.value })}
              />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">Rating</h3>
            <div className="space-y-2">
              {[4, 3, 2].map((r) => (
                <label key={r} className="flex items-center space-x-2 cursor-pointer group">
                  <input type="checkbox" className="rounded text-indigo-600 focus:ring-indigo-500" />
                  <div className="flex items-center text-sm text-slate-600 group-hover:text-indigo-600">
                    <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                    {r}+ Stars
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Results List */}
        <div className="lg:col-span-3 space-y-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : professionals.length > 0 ? (
            professionals.map((prof) => (
              <motion.div
                key={prof.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row gap-6"
              >
                <img
                  src={`https://picsum.photos/seed/prof${prof.id}/200/200`}
                  alt={prof.name}
                  className="w-full sm:w-32 h-32 rounded-xl object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">{prof.name}</h2>
                      <p className="text-sm text-indigo-600 font-medium">{prof.category}</p>
                    </div>
                    <div className="flex items-center bg-indigo-50 px-2 py-1 rounded-lg">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm font-bold text-indigo-700">{prof.rating}</span>
                      <span className="ml-1 text-xs text-indigo-400 font-normal">({prof.review_count})</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-500 line-clamp-2">{prof.bio}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {prof.skills?.split(',').map((skill: string) => (
                      <span key={skill} className="px-2 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium">
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex items-center text-sm text-slate-500">
                      <MapPin className="w-4 h-4 mr-1" />
                      {prof.location}
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-lg font-bold text-slate-900">${prof.hourly_rate}<span className="text-slate-500 font-normal text-sm">/hr</span></span>
                      <Link
                        to={`/professional/${prof.id}`}
                        className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all"
                      >
                        View Profile
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900">No professionals found</h3>
              <p className="text-slate-500">Try adjusting your filters or search terms.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
