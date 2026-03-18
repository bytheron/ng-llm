import { Component, computed, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { DatePipe } from "@angular/common";
import { AuthService } from "../services/auth.service";
import { Router } from "@angular/router";
import { LLMService } from "../services/llm.service";

@Component({
  selector: "app-chat-dashboard",
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <div class="header-content">
          <h1>Chat Dashboard</h1>
          @if (username) {
            <p class="user-info">Welcome, {{ username }}</p>
          }
        </div>
        <button (click)="logout()" class="logout-btn">Logout</button>
      </div>

      <div class="dashboard-content">
        <div class="sidebar">
          <h3>Recent Chats</h3>
          <div class="chat-list">
            @for (chat of recentChats; track $index) {
              <div class="chat-item">
                <div class="chat-preview">
                  <span class="provider-badge">{{ chat.providerName }}</span>
                  <p class="preview-text">{{ chat.preview }}</p>
                </div>
                <span class="chat-time">{{
                  chat.timestamp | date: "MM/dd HH:mm"
                }}</span>
              </div>
            }
          </div>
          <button (click)="startNewChat()" class="new-chat-btn">
            + Start New Chat
          </button>
        </div>

        <div class="chat-area">
          <div class="chat-messages">
            @if (config?.providerId === "openai") {
              <div class="provider-info">
                <span class="provider-icon">🤖</span>
                <span class="provider-name">{{ providerName() }}</span>
              </div>
            }

            <div class="message-input">
              <textarea
                [(ngModel)]="currentMessage"
                placeholder="Type your message..."
                rows="3"
                (keydown.enter)="sendMessage()"
              ></textarea>
              <button
                (click)="sendMessage()"
                [disabled]="!currentMessage.trim() || llmService.isGenerating()"
              >
                {{ llmService.isGenerating() ? "Thinking..." : "Send" }}
              </button>
            </div>
          </div>

          <div class="chat-history">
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
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .dashboard-container {
        display: flex;
        flex-direction: column;
        height: 100vh;
        max-width: 1200px;
        margin: 0 auto;
        background: #f5f5f6;
      }

      .dashboard-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 2rem;
        background: #ffffff;
        border-bottom: 1px solid #ddd;
      }

      .header-content h1 {
        margin: 0;
        font-size: 1.5rem;
      }

      .user-info {
        color: #666;
        margin: 0.5rem 0 0 0;
      }

      .logout-btn {
        padding: 0.5rem 1.5rem;
        background: #dc3545;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.9rem;
      }

      .logout-btn:hover {
        background: #c82333;
      }

      .dashboard-content {
        display: flex;
        flex: 1;
        overflow: hidden;
      }

      .sidebar {
        width: 300px;
        background: #ffffff;
        border-right: 1px solid #ddd;
        padding: 1rem;
        display: flex;
        flex-direction: column;
      }

      .sidebar h3 {
        margin: 0 0 1rem 0;
        color: #333;
      }

      .chat-list {
        flex: 1;
        overflow-y: auto;
      }

      .chat-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.2s;
        margin-bottom: 0.5rem;
      }

      .chat-item:hover {
        background: #f0f0f0;
      }

      .chat-preview {
        flex: 1;
      }

      .provider-badge {
        display: inline-block;
        padding: 0.25rem 0.5rem;
        background: #007bff;
        color: white;
        border-radius: 4px;
        font-size: 0.75rem;
        margin-bottom: 0.25rem;
      }

      .preview-text {
        margin: 0;
        font-size: 0.85rem;
        color: #666;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .chat-time {
        font-size: 0.75rem;
        color: #999;
        flex-shrink: 0;
        margin-left: 0.5rem;
      }

      .new-chat-btn {
        width: 100%;
        padding: 0.75rem;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.9rem;
        transition: background 0.2s;
      }

      .new-chat-btn:hover {
        background: #0056b3;
      }

      .chat-area {
        flex: 1;
        padding: 2rem;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        background: #fafafa;
      }

      .provider-info {
        display: flex;
        align-items: center;
        margin-bottom: 1rem;
        padding-right: 1rem;
      }

      .provider-icon {
        font-size: 1.5rem;
        margin-right: 0.5rem;
      }

      .provider-name {
        font-size: 1.1rem;
        color: #333;
        font-weight: 500;
      }

      .message-input {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1rem;
      }

      .message-input textarea {
        flex: 1;
        padding: 0.75rem;
        border: 1px solid #ddd;
        border-radius: 4px;
        resize: none;
        font-family: inherit;
        font-size: 1rem;
      }

      .message-input textarea:focus {
        outline: none;
        border-color: #007bff;
      }

      .message-input button {
        padding: 0.75rem 1.5rem;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 1rem;
        white-space: nowrap;
      }

      .message-input button:disabled {
        background: #ccc;
        cursor: not-allowed;
      }

      .chat-history {
        flex: 1;
        overflow-y: auto;
        padding-right: 0.5rem;
      }

      .message {
        max-width: 75%;
        padding: 0.75rem 1rem;
        border-radius: 18px;
        line-height: 1.5;
        margin-bottom: 1rem;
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
    `,
  ],
})
export class ChatDashboardComponent {
  currentMessage = "";
  recentChats: { providerName: string; preview: string; timestamp: string }[] =
    [];
  llmService = inject(LLMService);

  private _authService = inject(AuthService);
  private _router = inject(Router);

  username = this._authService.currentUser()?.username || "User";
  config = this._authService.llmConfig();

  providerName = computed(() => {
    if (this.config) {
      return (
        this._authService.getProviderById(this.config.providerId)?.name || "LLM"
      );
    }
    return "LLM";
  });

  logout(): void {
    this._authService.logout();
  }

  startNewChat(): void {
    this.currentMessage = "";
    this.llmService.clearHistory();
  }

  sendMessage(): void {
    if (this.currentMessage.trim() && !this.llmService.isGenerating()) {
      const message = this.currentMessage.trim();

      this.llmService.sendMessage(message);

      const chat = {
        providerName: this.providerName(),
        preview: message.substring(0, 50) + (message.length > 50 ? "..." : ""),
        timestamp: new Date().toISOString(),
      };

      this.recentChats = [chat, ...this.recentChats];

      this.currentMessage = "";
    }
  }
}
