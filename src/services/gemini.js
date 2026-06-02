import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API. Assumes VITE_GEMINI_API_KEY is in .env
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

export const parseNaturalLanguageCommand = async (text) => {
  if (!apiKey) {
    throw new Error("Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.");
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const prompt = `
      You are BizBot, an AI assistant for a business dashboard.
      Parse the following user input into a structured JSON command.
      Do not wrap the output in markdown code blocks, just return raw JSON.
      
      Possible actions:
      1. 'add_expense' -> requires 'amount' (number), 'description' (string), 'category' (string: 'office', 'travel', 'food', 'software', 'other')
      2. 'log_sale' -> requires 'amount' (number), 'description' (string)
      3. 'general_query' -> requires 'text' (string) with a helpful, conversational response.
      
      Always respond in valid JSON format only, nothing else. 
      Example 1: {"action": "add_expense", "amount": 500, "description": "printer ink", "category": "office"}
      Example 2: {"action": "log_sale", "amount": 1000, "description": "website design"}
      Example 3: {"action": "general_query", "text": "Sure, I can help you track expenses and sales."}
      
      User Input: "${text}"
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean potential markdown wrapping just in case
    const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Gemini API Error:', error);
    return { action: 'general_query', text: "I'm having trouble connecting to the AI brain right now." };
  }
};
