import { GoogleGenAI } from "@google/genai";
import { Medicine } from "../types";

// Initialize Gemini Client
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const checkDrugInteractions = async (medicines: string[]): Promise<string> => {
  if (!apiKey) return "API Key not configured.";
  
  try {
    const prompt = `
      Act as a senior clinical pharmacist. 
      Analyze the following list of medicines for potential drug interactions or contraindications.
      Medicines: ${medicines.join(', ')}.
      
      Provide a concise summary. If there are no major interactions, state that clearly.
      Keep the tone professional but easy to understand for a cashier or patient.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "No response generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error analyzing interactions. Please consult a manual reference.";
  }
};

export const getMedicineInfo = async (medicineName: string): Promise<string> => {
  if (!apiKey) return "API Key not configured.";

  try {
    const prompt = `
      Provide a very brief summary (max 3 sentences) for the medicine: "${medicineName}".
      Include its primary use and one common side effect.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "No info available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Could not retrieve medicine info.";
  }
};

export const analyzeSalesTrends = async (transactions: any[]): Promise<string> => {
    if (!apiKey) return "API Key not configured.";

    // Simplify data for token limit
    const summaryData = JSON.stringify(transactions.slice(-10).map(t => ({
        total: t.total,
        date: t.date,
        items: t.items.map((i: any) => i.name)
    })));

    try {
        const prompt = `
            Analyze these recent pharmacy transactions: ${summaryData}.
            Identify the best selling item and any brief trend you see.
            Keep it under 50 words.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });

        return response.text || "No analysis available.";
    } catch (error) {
        return "Error analyzing trends.";
    }
}
