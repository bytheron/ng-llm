import { Component, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { DatePipe } from "@angular/common";
import { AuthService } from "../../services/auth.service";
import { LLMService } from "../../services/llm.service";

@Component({
  selector: "app-chat",
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="chat-container">
      <div class="chat-header">
        <h3>Chat with LLM</h3>
        @let user = authService.currentUser();
        @if (user) {
          <small> Logged in as {{ user.username }} </small>
        }
        <button (click)="logout()" class="logout-btn">Logout</button>
      </div>

      <div class="chat-messages">
        @for (msg of llmService.chatHistory(); track $index) {
          <div class="message {{ msg.isUser ? 'user' : 'ai' }}">
            <div class="message-content">
              {{ msg.text }}
            </div>
            <div class="message-time">
              {{ msg.timestamp | date: "HH:mm" }}
            </div>
          </div>
        }
        @if (llmService.chatHistory().length === 0) {
          <p class="empty-state">Start chatting with your LLM provider!</p>
        }
      </div>

      <div class="chat-input">
        <textarea
          [(ngModel)]="message"
          (keydown.enter)="sendMessage()"
          placeholder="Type your message..."
          rows="2"
        ></textarea>
        <button
          (click)="sendMessage()"
          [disabled]="!message.trim() || llmService.isGenerating()"
        >
          {{ llmService.isGenerating() ? "Thinking..." : "Send" }}
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .chat-container {
        display: flex;
        flex-direction: column;
        height: 100vh;
        max-width: 800px;
        margin: 0 auto;
        background: #f5f5f5;
      }

      .chat-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        background: #ffffff;
        border-bottom: 1px solid #ddd;
      }

      .chat-header h3 {
        margin: 0;
        font-size: 1.25rem;
      }

      .chat-header small {
        color: #666;
        margin-right: 1rem;
      }

      .logout-btn {
        padding: 0.5rem 1rem;
        background: #dc3545;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.875rem;
      }

      .logout-btn:hover {
        background: #c82333;
      }

      .chat-messages {
        flex: 1;
        padding: 1rem;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        background: #fafafa;
      }

      .message {
        max-width: 75%;
        padding: 0.75rem 1rem;
        border-radius: 18px;
        line-height: 1.5;
      }

      .message.user {
        align-self: flex-end;
        background: #007bff;
        color: white;
        border-bottom-right-radius: 4px;
      }

      .message.ai {
        align-self: flex-start;
        background: #e9ecef;
        color: #333;
        border-bottom-left-radius: 4px;
      }

      .message-content {
        margin-bottom: 0.25rem;
      }

      .message-time {
        font-size: 0.75rem;
        opacity: 0.7;
        text-align: right;
      }

      .empty-state {
        text-align: center;
        color: #999;
        margin-top: 2rem;
        font-style: italic;
      }

      .chat-input {
        display: flex;
        gap: 0.5rem;
        padding: 1rem;
        background: #ffffff;
        border-top: 1px solid #ddd;
      }

      .chat-input textarea {
        flex: 1;
        padding: 0.75rem;
        border: 1px solid #ddd;
        border-radius: 4px;
        resize: none;
        font-family: inherit;
        font-size: 1rem;
      }

      .chat-input textarea:focus {
        outline: none;
        border-color: #007bff;
      }

      .chat-input button {
        padding: 0.75rem 1.5rem;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 1rem;
        white-space: nowrap;
      }

      .chat-input button:hover:not(:disabled) {
        background: #0056b3;
      }

      .chat-input button:disabled {
        background: #ccc;
        cursor: not-allowed;
      }
    `,
  ],
})
export class ChatComponent {
  message = "";
  llmService = inject(LLMService);

  constructor(public authService: AuthService) {}

  sendMessage(): void {
    if (this.message.trim() && !this.llmService.isGenerating()) {
      const msg = this.message.trim();

      this.llmService.sendMessage(msg);

      this.message = "";
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
