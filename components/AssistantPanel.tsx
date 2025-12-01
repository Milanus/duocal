import React, { useState, useRef, useEffect } from 'react';
import { CalendarData, ChatMessage, Attendance } from '../types';
import { Button } from './Button';
import { generateCalendarInsight } from '../services/geminiService';
import { Send, Bot, X, Sparkles, PieChart as PieChartIcon } from 'lucide-react';
import { USER_1, USER_2 } from '../constants';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface AssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  calendarData: CalendarData;
  currentDate: Date;
}

export const AssistantPanel: React.FC<AssistantPanelProps> = ({
  isOpen,
  onClose,
  calendarData,
  currentDate,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Hi! I'm your DuoCal assistant. Ask me about your schedule for ${currentDate.toLocaleString('default', { month: 'long' })} or ask for date ideas!`,
      timestamp: Date.now(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const responseText = await generateCalendarInsight(calendarData, userMsg.text, currentDate);

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, botMsg]);
    setIsLoading(false);
  };

  // Calculate stats for charts
  const currentMonthPrefix = currentDate.toISOString().slice(0, 7);
  let user1Count = 0;
  let user2Count = 0;
  let bothCount = 0;
  let freeCount = 0;

  // Simple approximation of days in month (approx 30 for visualization)
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  
  Object.entries(calendarData).forEach(([date, data]) => {
    const attendance = data as Attendance;
    if (date.startsWith(currentMonthPrefix)) {
      if (attendance.user1 && attendance.user2) bothCount++;
      else if (attendance.user1) user1Count++;
      else if (attendance.user2) user2Count++;
    }
  });
  
  // Calculate free days roughly
  freeCount = daysInMonth - (user1Count + user2Count + bothCount);
  if (freeCount < 0) freeCount = 0;

  const chartData = [
    { name: `${USER_1.name} Only`, value: user1Count, color: '#3b82f6' }, // blue-500
    { name: `${USER_2.name} Only`, value: user2Count, color: '#f43f5e' }, // rose-500
    { name: 'Both Busy', value: bothCount, color: '#8b5cf6' }, // violet-500
    { name: 'Both Free', value: freeCount, color: '#10b981' }, // emerald-500
  ];

  return (
    <div
      className={`fixed inset-y-0 right-0 w-full sm:w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-40 flex flex-col ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-white">
        <div className="flex items-center space-x-2 text-indigo-700">
          <Sparkles size={20} />
          <h2 className="font-bold text-lg">Smart Assistant</h2>
        </div>
        <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Stats Section */}
      <div className="p-4 border-b border-gray-100 bg-white">
        <div className="flex items-center space-x-2 mb-2 text-gray-700">
           <PieChartIcon size={16} />
           <span className="text-xs font-semibold uppercase tracking-wider">Month Overview</span>
        </div>
        <div className="h-48 w-full">
           <ResponsiveContainer width="100%" height="100%">
             <PieChart>
               <Pie
                 data={chartData}
                 cx="50%"
                 cy="50%"
                 innerRadius={40}
                 outerRadius={60}
                 paddingAngle={5}
                 dataKey="value"
               >
                 {chartData.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={entry.color} />
                 ))}
               </Pie>
               <Tooltip 
                 contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                 itemStyle={{ fontSize: '12px' }}
               />
               <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
             </PieChart>
           </ResponsiveContainer>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
              }`}
            >
               {msg.role === 'model' && (
                 <div className="flex items-center space-x-2 mb-1 opacity-50">
                   <Bot size={12} />
                   <span className="text-[10px] uppercase font-bold tracking-wider">Gemini</span>
                 </div>
               )}
              <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
               <div className="flex space-x-1">
                 <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                 <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                 <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
               </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about schedule..."
            disabled={isLoading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition-shadow disabled:bg-gray-100"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};