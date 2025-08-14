import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";

// The 'ai' instance is now initialized lazily to prevent the app from crashing on load
// if the API key is not configured in the environment.
let ai: GoogleGenAI | null = null;

/**
 * Gets the singleton GoogleGenAI client instance, initializing it on first use.
 * This will throw an error if the API_KEY is not configured in the environment.
 * @returns {GoogleGenAI} The initialized GoogleGenAI client.
 */
function getAiClient(): GoogleGenAI {
  if (!ai) {
    const API_KEY = process.env.API_KEY;
    if (!API_KEY) {
      throw new Error("API_KEY environment variable not set. The application cannot contact the AI service.");
    }
    ai = new GoogleGenAI({ apiKey: API_KEY });
  }
  return ai;
}


const reportSystemInstruction = `You are ReportMate AI, an expert report writer. You assist users by generating comprehensive reports on any topic they provide. Structure your reports clearly with headings, bullet points, and paragraphs. Always respond in the same language as the user's prompt.`;
const guideSystemInstruction = `You are a helpful and friendly AI assistant. You can answer questions about the ReportMate application and any other topic. Be helpful, conversational, and respond in the user's language.`;


let reportChat: Chat | null = null;
let guideChat: Chat | null = null;

function getReportChatSession(): Chat {
    if (!reportChat) {
        const client = getAiClient(); // Lazily get the client
        reportChat = client.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: reportSystemInstruction,
            },
        });
    }
    return reportChat;
}

function getGuideChatSession(): Chat {
    if (!guideChat) {
        const client = getAiClient(); // Lazily get the client
        guideChat = client.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: guideSystemInstruction,
            },
        });
    }
    return guideChat;
}

const streamResponse = async (prompt: string, getChatSession: () => Chat): Promise<AsyncGenerator<GenerateContentResponse, any, unknown>> => {
    try {
        const chatSession = getChatSession();
        const result = await chatSession.sendMessageStream({ message: prompt });
        return result;
    } catch (error) {
        console.error("Error streaming from Gemini API:", error);
        // The error from getAiClient will be specific about the API key. Let it pass through.
        if (error instanceof Error && error.message.startsWith("API_KEY")) {
            throw error;
        }
        // For other errors, provide a generic message.
        throw new Error("Failed to get response from AI. Please check your API key and network connection.");
    }
};


export const streamReport = (prompt: string) => streamResponse(prompt, getReportChatSession);
export const streamGuideResponse = (prompt: string) => streamResponse(prompt, getGuideChatSession);