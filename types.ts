export interface User {
  id: string;
  name: string;
  color: string;
  avatar?: string;
}

export interface Attendance {
  user1: boolean;
  user2: boolean;
  note?: string;
  type?: 'event' | 'task' | 'reminder';
}

export interface CalendarData {
  [dateString: string]: Attendance;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
