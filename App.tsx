import React, { useState, useEffect } from 'react';
import { CalendarGrid } from './components/CalendarGrid';
import { EventModal } from './components/EventModal';
import { CalendarData, Attendance } from './types';
import { loadCalendarData, saveSingleEntry, deleteEntry } from './services/storageService';
import { ChevronLeft, ChevronRight, Sparkles, User as UserIcon } from 'lucide-react';
import { USER_1, USER_2, MONTHS } from './constants';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState<CalendarData>({});
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);


  // Load data on mount
useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const data = await loadCalendarData();
      console.log('Loaded Data:', data);
      setCalendarData(data);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const handleMonthChange = (direction: 'prev' | 'next') => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const handleDayClick = (date: Date, data: Attendance | undefined) => {
    console.log('--- Day Clicked ---');
    console.log('Selected Date:', date);
    console.log('Date String:', date.toISOString());
    console.log('Existing Data:', data);
    setSelectedDate(date);
    setIsModalOpen(true);
  };

   const handleSaveEvent = async (dateStr: string, attendance: Attendance) => {
    console.log('--- Saving Event ---');
    console.log('Date String:', dateStr);
    console.log('Attendance:', attendance);

    // Ak je prázdne, vymaž
    if (!attendance.user1 && !attendance.user2 && !attendance.note) {
      console.log('Deleting empty entry');
      const newData = { ...calendarData };
      delete newData[dateStr];
      setCalendarData(newData);
      await deleteEntry(dateStr);
      return;
    }

    // Inak ulož
    const newData = {
      ...calendarData,
      [dateStr]: attendance,
    };
    setCalendarData(newData);
    await saveSingleEntry(dateStr, attendance);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Načítavam...</div>
      </div>
    );
  }

  const getSelectedData = () => {
    if (!selectedDate) return undefined;
    const y = selectedDate.getFullYear();
    const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const d = String(selectedDate.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${d}`;
    console.log('getSelectedData - Key:', key);
    console.log('getSelectedData - Data:', calendarData[key]);
    return calendarData[key];
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Kalendář Školka</h1>
            <p className="text-gray-500 text-sm mt-1">Sdílené plánování jednoduše</p>
          </div>
          <div className="flex -space-x-3">
             <div className={`w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-white font-medium ${USER_1.color} shadow-sm`} title={USER_1.name}>
               {USER_1.name[0]}
             </div>
             <div className={`w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-white font-medium ${USER_2.color} shadow-sm`} title={USER_2.name}>
               {USER_2.name[0]}
             </div>
          </div>
        </header>

        {/* Controls */}
        <div className="flex items-center justify-between mb-6 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => handleMonthChange('prev')}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-lg font-semibold w-36 text-center">
              {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <button 
              onClick={() => handleMonthChange('next')}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600"
            >
              <ChevronRight size={20} />
            </button>
          </div>
          
          {/* <button
            onClick={() => setIsAssistantOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Sparkles size={16} />
            <span className="text-sm font-medium">Assistant</span>
          </button> */}
        </div>

        {/* Calendar */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-4 sm:p-6 mb-8">
          <CalendarGrid 
            currentDate={currentDate} 
            calendarData={calendarData} 
            onDayClick={handleDayClick}
          />
        </div>

        {/* Legend */}
        <div className="flex justify-center space-x-6 text-sm text-gray-500">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${USER_1.color}`}></div>
            <span>{USER_1.name}</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${USER_2.color}`}></div>
            <span>{USER_2.name}</span>
          </div>
        </div>
      </div>

      {/* Components */}
      <EventModal
        isOpen={isModalOpen}
        date={selectedDate}
        data={getSelectedData()}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEvent}
      />

      {/* <AssistantPanel
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        calendarData={calendarData}
        currentDate={currentDate}
      /> */}
    </div>
  );
};

export default App;
