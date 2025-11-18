
import { GoogleGenAI } from "@google/genai";
import { Sale } from '../types';

export const generateInsights = async (sales: Sale[]): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key not found. Please ensure it is configured in your environment variables to use AI insights.";
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const simplifiedSales = sales.slice(0, 20).map(sale => ({
      total: sale.total,
      itemCount: sale.items.reduce((acc, item) => acc + item.quantity, 0),
      paymentMethod: sale.paymentMethod,
      date: new Date(sale.timestamp).toLocaleDateString('en-GB', { weekday: 'long' })
  }));

  const prompt = `
    You are a friendly and encouraging business consultant for a small provision shop owner in Ghana.
    Based on the following recent sales data, provide 3-5 simple, actionable insights to help the owner increase profit or improve operations.
    Keep the language clear, positive, and easy to understand for someone who may not be a business expert.
    Address the owner directly (e.g., "Here are some good things happening in your shop...").

    Sales Data:
    ${JSON.stringify(simplifiedSales, null, 2)}

    Example insights:
    - "Your customers love buying on Saturdays! Maybe you can stock up on popular items like FanYogo before the weekend."
    - "I see many people are using Mobile Money. This is great! Make sure your MoMo service is always active to avoid losing sales."
    - "Your average sale is around ₵25. You could try creating small bundles of items for ₵30 to encourage customers to spend a little more."
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating insights:", error);
    return "Sorry, I couldn't generate insights at the moment. Please check your connection or API key and try again.";
  }
};
