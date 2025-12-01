import React from 'react';
import { WEEKDAYS, USER_1, USER_2 } from '../constants';
import { CalendarData, Attendance } from '../types';

interface CalendarGridProps {
  currentDate: Date;
  calendarData: CalendarData;
  onDayClick: (date: Date, data: Attendance | undefined) => void;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  currentDate,
  calendarData,
  onDayClick,
}) => {
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  // Generate calendar cells
  const blanks = Array(firstDay).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const totalSlots = [...blanks, ...days];

  // Helper to format date key
  const getDateKey = (day: number) => {
    const d = new Date(year, month, day);
    // Use local date string part to match storage key format 'YYYY-MM-DD'
    // Note: To avoid timezone issues, manually construct YYYY-MM-DD
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const da = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${da}`;
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  return (
    <div className="w-full">
      {/* Weekday Headers */}
      <div className="grid grid-cols-7 mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-gray-400 uppercase tracking-wide py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-2 sm:gap-4">
        {totalSlots.map((day, index) => {
          if (!day) {
            return <div key={`blank-${index}`} className="aspect-square bg-transparent" />;
          }

          const dateKey = getDateKey(day);
          const data = calendarData[dateKey];
          const hasUser1 = data?.user1;
          const hasUser2 = data?.user2;
          const hasNote = !!data?.note;

          return (
            <div
              key={dateKey}
              onClick={() => onDayClick(new Date(year, month, day), data)}
              className={`
                relative aspect-square rounded-2xl border transition-all duration-200 cursor-pointer group hover:shadow-md
                flex flex-col items-center justify-start pt-2 overflow-hidden
                ${isToday(day) ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-100' : 'bg-white border-gray-100 hover:border-gray-300'}
              `}
            >
              <span className={`
                text-sm font-medium z-10 w-7 h-7 flex items-center justify-center rounded-full mb-1
                ${isToday(day) ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-700 group-hover:bg-gray-100'}
              `}>
                {day}
              </span>

              {/* Attendance Indicators */}
              <div className="flex flex-col gap-1 w-full px-1 sm:px-2">
                {hasUser1 && (
                  <div className={`h-1.5 w-full rounded-full ${USER_1.color} opacity-80`} title={`${USER_1.name} is busy`} />
                )}
                {hasUser2 && (
                  <div className={`h-1.5 w-full rounded-full ${USER_2.color} opacity-80`} title={`${USER_2.name} is busy`} />
                )}
                {/* Fallback for empty state visuals if preferred, but currently clean is better */}
              </div>

              {/* Note Indicator */}
              {hasNote && (
                <div className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400" title="Has notes" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
