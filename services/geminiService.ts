
import { GoogleGenAI } from "@google/genai";

export const askGeminiAboutDiode = async (question: string) => {
  // Use process.env.API_KEY directly as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const model = 'gemini-3-flash-preview';
  
  const systemInstruction = `
    You are an expert Physics Professor specializing in semiconductor electronics.
    Your goal is to explain p-n junctions, forward bias, reverse bias, and diode characteristics clearly.
    Use the following key concepts:
    - Depletion region: Width decreases in forward bias, increases in reverse bias.
    - Built-in potential (Vb): Barrier for carriers.
    - Forward Bias: P to (+), N to (-). Majority carriers cross junction.
    - Reverse Bias: P to (-), N to (+). Minority carriers cross (saturation current).
    - Diode Equation: I = I0(exp(qV/kT) - 1).
    Keep explanations concise and accurate.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: question,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });
    return response.text || "I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to my knowledge base right now.";
  }
};
