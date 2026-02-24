import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import { Send, ArrowLeft, User, Phone, Video, MoreVertical, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

export const Chat = () => {
  const { otherId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [messages, setMessages] = React.useState<any[]>([]);
  const [content, setContent] = React.useState('');
  const [otherUser, setOtherUser] = React.useState<any>(null);

  const fetchMessages = async () => {
    if (!user || !otherId) return;
    try {
      const res = await fetch(`/api/messages/${user.id}/${otherId}`);
      const data = await res.json();
      setMessages(data);
      
      // Fetch other user info for header
      if (!otherUser) {
        const userRes = await fetch(`/api/professionals/${otherId}`);
        const userData = await userRes.json();
        setOtherUser(userData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  React.useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [user, otherId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !user || !otherId) return;

    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_id: user.id,
          receiver_id: parseInt(otherId),
          content,
        }),
      });
      setContent('');
      fetchMessages();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-64px)] flex flex-col">
      <div className="bg-white rounded-t-3xl border border-slate-200 p-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-50 rounded-full mr-2">
            <ArrowLeft className="w-5 h-5 text-slate-500" />
          </button>
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold mr-3">
            {otherUser?.name?.[0] || '?'}
          </div>
          <div>
            <h2 className="font-bold text-slate-900">{otherUser?.name || 'Loading...'}</h2>
            <p className="text-xs text-emerald-500 font-medium flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
              Online
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
            <Video className="w-5 h-5" />
          </button>
          <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-slate-50 border-x border-slate-200 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] p-4 rounded-2xl shadow-sm ${
                msg.sender_id === user?.id
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
              }`}
            >
              <p className="text-sm leading-relaxed">{msg.content}</p>
              <span className={`text-[10px] mt-2 block ${msg.sender_id === user?.id ? 'text-indigo-200' : 'text-slate-400'}`}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </motion.div>
        ))}
        {messages.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-10" />
            <p className="text-sm">No messages yet. Start the conversation!</p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-b-3xl border border-slate-200 p-4 shadow-sm">
        <form onSubmit={handleSend} className="flex space-x-3">
          <input
            type="text"
            placeholder="Type a message..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white p-3 rounded-2xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 active:scale-95 transition-all"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
