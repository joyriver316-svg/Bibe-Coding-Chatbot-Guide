import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { VIBE_CODING_SYSTEM_INSTRUCTION } from "../types";

// Singleton instance to hold the chat session
let chatSession: Chat | null = null;

export const initializeChat = (): Chat => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: VIBE_CODING_SYSTEM_INSTRUCTION,
      temperature: 0.7, 
    },
  });

  return chatSession;
};

export const sendMessageStream = async function* (message: string) {
  if (!chatSession) {
    initializeChat();
  }

  if (!chatSession) {
    throw new Error("Failed to initialize chat session");
  }

  try {
    const result = await chatSession.sendMessageStream({ message });
    
    for await (const chunk of result) {
      const responseChunk = chunk as GenerateContentResponse;
      if (responseChunk.text) {
        yield responseChunk.text;
      }
    }
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    yield "죄송합니다. 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
  }
};

export const getChatSession = () => chatSession;