import React, { useState, useEffect } from 'react';
import { User, Attendance } from '../types';
import { USER_1, USER_2 } from '../constants';
import { Button } from './Button';
import { X, Check, User as UserIcon } from 'lucide-react';

interface EventModalProps {
  isOpen: boolean;
  date: Date | null;
  data: Attendance | undefined;
  onClose: () => void;
  onSave: (dateStr: string, data: Attendance) => void;
}

export const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  date,
  data,
  onClose,
  onSave,
}) => {
  const [user1Attending, setUser1Attending] = useState(false);
  const [user2Attending, setUser2Attending] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    
    if (isOpen && data) {
      setUser1Attending(data.user1);
      setUser2Attending(data.user2);
      setNote(data.note || '');
    } else if (isOpen) {
      // Defaults for new entry
      setUser1Attending(false);
      setUser2Attending(false);
      setNote('');
    }
  }, [isOpen, data]);

  if (!isOpen || !date) return null;

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const dateStr = `${y}-${m}-${d}`;
  const formattedDate = date.toLocaleDateString('cs-CZ', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleSave = () => {
    onSave(dateStr, {
      user1: user1Attending,
      user2: user2Attending,
      note,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all scale-100">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">{formattedDate}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-500 uppercase tracking-wider">kdo jde po 'spa'?</label>
            
            {/* User 1 Toggle */}
            <div 
              onClick={() => setUser1Attending(!user1Attending)}
              className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                user1Attending 
                  ? `border-${USER_1.color.split('-')[1]}-500 bg-${USER_1.color.split('-')[1]}-50` 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${USER_1.color}`}>
                  {USER_1.name[0]}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{USER_1.name}</p>
                  <p className="text-xs text-gray-500">{user1Attending ? 'Spí' : 'Spinká?'}</p>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                user1Attending ? `bg-${USER_1.color.split('-')[1]}-500 border-transparent` : 'border-gray-300'
              }`}>
                {user1Attending && <Check size={14} className="text-white" />}
              </div>
            </div>

            {/* User 2 Toggle */}
            <div 
              onClick={() => setUser2Attending(!user2Attending)}
              className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                user2Attending 
                  ? `border-${USER_2.color.split('-')[1]}-500 bg-${USER_2.color.split('-')[1]}-50` 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${USER_2.color}`}>
                  {USER_2.name[0]}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{USER_2.name}</p>
                  <p className="text-xs text-gray-500">{user2Attending ? 'Spí' : 'Spinká?'}</p>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                user2Attending ? `bg-${USER_2.color.split('-')[1]}-500 border-transparent` : 'border-gray-300'
              }`}>
                {user2Attending && <Check size={14} className="text-white" />}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500 uppercase tracking-wider">poznámka</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Co se děje?"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[100px] resize-none text-sm"
            />
          </div>
        </div>
        <div className="p-4 bg-gray-50 flex justify-end space-x-3">
          <Button variant="ghost" onClick={onClose}>Zrušit</Button>
          <Button onClick={handleSave}>Uložit změny</Button>
        </div>
      </div>
    </div>
  );
};
