import { Injectable, signal } from '@angular/core';
import { AuthService, LLMConfig } from './auth.service';

export interface ChatMessage {
  text: string;
  isUser: boolean;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class LLMService {
  public readonly chatHistory = signal<ChatMessage[]>([]);
  public readonly isGenerating = signal(false);

  constructor(private _authService: AuthService) {}

  sendMessage(text: string): void {
    const config = this._authService.llmConfig();
    if (!config) {
      console.error('No LLM config found');
      return;
    }

    const message: ChatMessage = {
      text,
      isUser: true,
      timestamp: new Date()
    };

    this.chatHistory.update(msgs => [...msgs, message]);
    this.isGenerating.set(true);

    setTimeout(() => {
      const aiMessage: ChatMessage = {
        text: this.generateAIResponse(text),
        isUser: false,
        timestamp: new Date()
      };
      
      this.chatHistory.update(msgs => [...msgs, aiMessage]);
      this.isGenerating.set(false);
    }, 1000);
  }

  generateAIResponse(userMessage: string): string {
    const responses = [
      "I can help you with that! What would you like to know?",
      "That's an interesting question. Let me think about it...",
      "Based on my knowledge, I can provide some insights on this topic.",
      "Could you elaborate more on what you're looking for?",
      "I'll do my best to assist you with that request."
    ];

    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    if (userMessage.length > 100) {
      return `You said: "${userMessage.substring(0, 100)}...". ${randomResponse}`;
    }
    
    return `${userMessage}? ${randomResponse}`;
  }

  clearHistory(): void {
    this.chatHistory.set([]);
    this.isGenerating.set(false);
  }

  getHistory(): ChatMessage[] {
    return this.chatHistory();
  }
}
