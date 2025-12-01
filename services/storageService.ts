import { CalendarData,Attendance } from '../types';
import { supabase } from '../supabase';


const STORAGE_KEY = 'duocal_data_v1';

export const loadCalendarData = async (): Promise<CalendarData> => {
  try {
    const { data, error } = await supabase
      .from('calendar_entries')
      .select('*');

    if (error) {
      console.error('Supabase load error:', error);
      return {};
    }

    // Konvertuj pole na objekt { 'YYYY-MM-DD': Attendance }
    const calendarData: CalendarData = {};
    data?.forEach((entry) => {
      calendarData[entry.date_key] = {
        user1: entry.user1,
        user2: entry.user2,
        note: entry.note || '',
      };
    });

    console.log('Loaded from Supabase:', calendarData);
    return calendarData;
  } catch (e) {
    console.error('Failed to load calendar data', e);
    return {};
  }
};

export const saveCalendarData = async (data: CalendarData): Promise<void> => {
  try {
    // Konvertuj objekt na pole pre upsert
    const entries = Object.entries(data).map(([dateKey, attendance]) => ({
      date_key: dateKey,
      user1: attendance.user1,
      user2: attendance.user2,
      note: attendance.note || '',
      updated_at: new Date().toISOString(),
    }));

    if (entries.length === 0) return;

    const { error } = await supabase
      .from('calendar_entries')
      .upsert(entries, { onConflict: 'date_key' });

    if (error) {
      console.error('Supabase save error:', error);
    } else {
      console.log('Saved to Supabase');
    }
  } catch (e) {
    console.error('Failed to save calendar data', e);
  }
};

// Funkcia na uloženie jedného záznamu (efektívnejšie)
export const saveSingleEntry = async (dateKey: string, attendance: Attendance): Promise<void> => {
  try {
    const { error } = await supabase
      .from('calendar_entries')
      .upsert({
        date_key: dateKey,
        user1: attendance.user1,
        user2: attendance.user2,
        note: attendance.note || '',
        updated_at: new Date().toISOString(),
      }, { onConflict: 'date_key' });

    if (error) {
      console.error('Supabase save error:', error);
    } else {
      console.log('Entry saved to Supabase:', dateKey);
    }
  } catch (e) {
    console.error('Failed to save entry', e);
  }
};

// Funkcia na vymazanie záznamu
export const deleteEntry = async (dateKey: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('calendar_entries')
      .delete()
      .eq('date_key', dateKey);

    if (error) {
      console.error('Supabase delete error:', error);
    } else {
      console.log('Entry deleted from Supabase:', dateKey);
    }
  } catch (e) {
    console.error('Failed to delete entry', e);
  }
};