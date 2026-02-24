import React from 'react';
import { Search, Star, MapPin, ArrowRight, ShieldCheck, Clock, CreditCard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export const LandingPage = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8">
            <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl tracking-tight font-extrabold text-slate-900 sm:text-5xl md:text-6xl"
              >
                Find the perfect <span className="text-indigo-600">professional</span> for any task.
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mt-3 text-base text-slate-500 sm:mt-5 sm:text-xl lg:text-lg xl:text-xl"
              >
                ProLink connects you with verified experts in technology, home services, creative arts, and more. Get things done with confidence.
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-8 sm:max-w-lg sm:mx-auto sm:text-center lg:text-left lg:mx-0"
              >
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    className="block w-full pl-10 pr-3 py-4 border border-slate-300 rounded-2xl leading-5 bg-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm shadow-sm"
                    placeholder="What service do you need today?"
                  />
                  <div className="absolute inset-y-2 right-2">
                    <Link
                      to="/search"
                      className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none shadow-sm transition-all"
                    >
                      Search
                    </Link>
                  </div>
                </div>
              </motion.div>
              <div className="mt-6 flex items-center space-x-6 text-sm text-slate-500">
                <div className="flex items-center">
                  <ShieldCheck className="w-4 h-4 mr-1 text-emerald-500" />
                  Verified Experts
                </div>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1 text-emerald-500" />
                  Fast Booking
                </div>
                <div className="flex items-center">
                  <CreditCard className="w-4 h-4 mr-1 text-emerald-500" />
                  Secure Payments
                </div>
              </div>
            </div>
            <div className="mt-12 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:flex lg:items-center">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="relative mx-auto w-full rounded-3xl shadow-2xl overflow-hidden"
              >
                <img
                  className="w-full"
                  src="https://picsum.photos/seed/prolink/800/600"
                  alt="Professional at work"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-slate-900">Popular Categories</h2>
            <p className="mt-4 text-lg text-slate-500">Explore our wide range of professional services.</p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {['Technology', 'Home Services', 'Creative', 'Business', 'Education', 'Health', 'Legal', 'Events'].map((cat) => (
              <Link
                key={cat}
                to={`/search?category=${cat}`}
                className="group relative bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all border border-slate-200 text-center"
              >
                <div className="text-indigo-600 font-semibold group-hover:text-indigo-700">{cat}</div>
                <div className="mt-2 text-xs text-slate-400">100+ Pros</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Professionals */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900">Top Rated Professionals</h2>
              <p className="mt-2 text-lg text-slate-500">Work with the best in the industry.</p>
            </div>
            <Link to="/search" className="text-indigo-600 font-medium hover:text-indigo-700 flex items-center">
              View all <ArrowRight className="ml-1 w-4 h-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
              >
                <img className="h-48 w-full object-cover" src={`https://picsum.photos/seed/prof${i}/400/300`} alt="Professional" referrerPolicy="no-referrer" />
                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Jane Doe</h3>
                      <p className="text-sm text-indigo-600 font-medium">Web Developer</p>
                    </div>
                    <div className="flex items-center bg-indigo-50 px-2 py-1 rounded-lg">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm font-bold text-indigo-700">4.9</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-slate-500">
                    <MapPin className="w-4 h-4 mr-1" />
                    San Francisco, CA
                  </div>
                  <div className="mt-6 flex items-center justify-between">
                    <span className="text-slate-900 font-bold">$85<span className="text-slate-500 font-normal text-sm">/hr</span></span>
                    <Link
                      to="/professional/1"
                      className="inline-flex items-center px-4 py-2 border border-slate-200 text-sm font-medium rounded-xl text-slate-700 bg-white hover:bg-slate-50 transition-colors"
                    >
                      View Profile
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
