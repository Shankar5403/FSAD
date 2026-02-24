import React from 'react';
import { Shield, Users, CheckCircle, XCircle, BarChart3, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export const AdminDashboard = () => {
  const [pendingProfs, setPendingProfs] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const fetchPending = async () => {
    try {
      const res = await fetch('/api/admin/pending-professionals');
      const data = await res.json();
      setPendingProfs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (id: number, approved: boolean) => {
    try {
      const res = await fetch('/api/admin/approve-professional', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: id, approved }),
      });
      if (res.ok) fetchPending();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <Shield className="w-6 h-6 mr-2 text-indigo-600" />
          Admin Control Center
        </h1>
        <p className="text-slate-500">Platform oversight and management.</p>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { label: 'Total Users', value: '1,284', icon: Users, color: 'text-blue-600' },
          { label: 'Monthly Revenue', value: '$12,450', icon: BarChart3, color: 'text-emerald-600' },
          { label: 'Open Disputes', value: '3', icon: AlertCircle, color: 'text-red-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm text-slate-500">{stat.label}</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</div>
              </div>
              <stat.icon className={`w-8 h-8 ${stat.color} opacity-20`} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Pending Professional Approvals</h2>
          
          {loading ? (
            <div className="animate-pulse space-y-4">
              {[1, 2].map(i => <div key={i} className="h-24 bg-slate-100 rounded-2xl"></div>)}
            </div>
          ) : pendingProfs.length > 0 ? (
            pendingProfs.map((prof) => (
              <motion.div
                key={prof.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between"
              >
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold mr-4">
                    {prof.name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{prof.name}</h3>
                    <p className="text-xs text-slate-500">{prof.email} • {prof.category}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleApprove(prof.id, false)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                  <button
                    onClick={() => handleApprove(prof.id, true)}
                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
                  >
                    <CheckCircle className="w-6 h-6" />
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-500">No pending approvals.</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">System Health</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">API Status</span>
                <span className="flex items-center text-emerald-600 text-xs font-bold">
                  <div className="w-2 h-2 rounded-full bg-emerald-600 mr-2"></div>
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Database</span>
                <span className="flex items-center text-emerald-600 text-xs font-bold">
                  <div className="w-2 h-2 rounded-full bg-emerald-600 mr-2"></div>
                  Healthy
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
