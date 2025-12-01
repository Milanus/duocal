import { GoogleGenAI } from "@google/genai";
import { CalendarData } from "../types";
import { USER_1, USER_2 } from "../constants";

// Initialize Gemini
// Note: In a real app, ensure process.env.API_KEY is defined.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateCalendarInsight = async (
  calendarData: CalendarData,
  userQuery: string,
  currentMonth: Date
): Promise<string> => {
  const model = "gemini-2.5-flash";
  
  // Prepare context
  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
  const simplifiedData = Object.entries(calendarData)
    .filter(([date]) => date.startsWith(currentMonth.toISOString().slice(0, 7))) // Filter for current month
    .map(([date, attendance]) => ({
      date,
      [USER_1.name]: attendance.user1 ? 'Attending' : 'Free',
      [USER_2.name]: attendance.user2 ? 'Attending' : 'Free',
      note: attendance.note || ''
    }));

  const context = `
    You are a smart calendar assistant for a couple, ${USER_1.name} and ${USER_2.name}.
    Current Month Context: ${monthName}.
    
    Here is their schedule data for this month (dates where nothing is listed are assumed free):
    ${JSON.stringify(simplifiedData, null, 2)}
    
    User Query: "${userQuery}"
    
    Instructions:
    1. Analyze the schedule to answer the user's question.
    2. If they ask for suggestions, propose activities for days where BOTH are 'Free'.
    3. Keep responses concise, friendly, and helpful.
    4. Format the response in plain text with emojis where appropriate.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: context,
    });
    return response.text || "I couldn't generate a response at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to my brain right now. Please check your API key.";
  }
};
