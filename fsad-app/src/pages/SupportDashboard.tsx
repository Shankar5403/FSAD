import React from 'react';
import { LifeBuoy, MessageSquare, CheckCircle, Clock, Search } from 'lucide-react';
import { motion } from 'motion/react';

export const SupportDashboard = () => {
  const [tickets, setTickets] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedTicket, setSelectedTicket] = React.useState<any>(null);

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/support/tickets');
      const data = await res.json();
      setTickets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchTickets();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <LifeBuoy className="w-6 h-6 mr-2 text-indigo-600" />
          Support Helpdesk
        </h1>
        <p className="text-slate-500">Manage user inquiries and resolve disputes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Ticket List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search tickets..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          <div className="space-y-2 overflow-y-auto max-h-[600px] pr-2">
            {loading ? (
              <div className="animate-pulse space-y-2">
                {[1, 2, 3].map(i => <div key={i} className="h-20 bg-slate-100 rounded-xl"></div>)}
              </div>
            ) : tickets.map((ticket) => (
              <div
                key={ticket.id}
                onClick={() => setSelectedTicket(ticket)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedTicket?.id === ticket.id
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-slate-100 bg-white hover:border-indigo-200'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-slate-900 text-sm truncate">{ticket.subject}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    ticket.status === 'open' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {ticket.status}
                  </span>
                </div>
                <div className="text-xs text-slate-500 flex justify-between">
                  <span>{ticket.user_name}</span>
                  <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Conversation View */}
        <div className="lg:col-span-2">
          {selectedTicket ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm h-full flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedTicket.subject}</h2>
                  <p className="text-sm text-slate-500">Ticket #{selectedTicket.id} • From {selectedTicket.user_name}</p>
                </div>
                <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700">
                  Resolve Ticket
                </button>
              </div>
              
              <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                <div className="flex flex-col items-start">
                  <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none max-w-[80%]">
                    <p className="text-sm text-slate-700">{selectedTicket.description}</p>
                    <span className="text-[10px] text-slate-400 mt-2 block">
                      {new Date(selectedTicket.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
                
                <div className="flex flex-col items-end">
                  <div className="bg-indigo-600 p-4 rounded-2xl rounded-tr-none max-w-[80%] text-white">
                    <p className="text-sm">Hello {selectedTicket.user_name}, I'm looking into this issue for you right now. Could you provide more details about the booking?</p>
                    <span className="text-[10px] text-indigo-200 mt-2 block">Just now</span>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100">
                <div className="relative">
                  <textarea
                    placeholder="Type your reply..."
                    className="w-full p-4 pr-12 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 h-24 resize-none"
                  ></textarea>
                  <button className="absolute right-4 bottom-4 p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700">
                    <MessageSquare className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-slate-50 rounded-3xl border border-dashed border-slate-200 h-full flex flex-col items-center justify-center text-slate-400">
              <MessageSquare className="w-12 h-12 mb-4 opacity-20" />
              <p>Select a ticket to view conversation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
