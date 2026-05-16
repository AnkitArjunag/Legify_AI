export interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface GeminiRequest {
  contents: GeminiMessage[];
  generationConfig?: {
    temperature?: number;
    topK?: number;
    topP?: number;
    maxOutputTokens?: number;
  };
}

export class GeminiService {
  private baseUrl = 'https://legify-ai-backend-production.up.railway.app/api';

  constructor() {
    // No longer needs API key as it's handled by the backend
  }

  async generateResponse(message: string, conversationHistory: { sender: 'user' | 'ai'; text: string }[] = []): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          conversationHistory
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.response) {
        return data.response;
      } else {
        throw new Error('Invalid response format from backend API');
      }
    } catch (error) {
      console.error('Error calling backend API:', error);
      throw new Error('Failed to generate AI response. Please try again later.');
    }
  }
}
