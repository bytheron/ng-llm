import {
  Component,
  Input,
  Output,
  EventEmitter,
  signal,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AuthService, LLMProvider } from "../services/auth.service";

export interface ProviderSelectionResult {
  providerId: string;
  apiUrl: string;
  apiKey: string;
  isLocal: boolean;
}

@Component({
  selector: "app-provider-selection",
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="provider-container">
      <h2>Select LLM Provider</h2>
      <p class="instruction">Choose the AI provider you want to connect to:</p>

      <div class="providers-grid">
        @for (provider of providers(); track $index) {
          <div
            class="provider-card"
            [class.selected]="selectedProvider()?.id === provider.id"
            (click)="selectProvider(provider)"
          >
            <h3>{{ provider.name }}</h3>
            <p>{{ provider.description }}</p>
            @if (provider.requiresApiKey) {
              <span class="badge badge-required">API Key Required</span>
            } @else {
              <span class="badge badge-optional">Optional API Key</span>
            }
          </div>
        }
      </div>

      @if (selectedProvider()) {
        <div class="selected-provider-info">
          <h3>Selected: {{ selectedProvider()?.name }}</h3>
          @if (selectedProvider()?.isLocal) {
            <p>Connecting to local AI service...</p>
            <div class="local-settings">
              <label>API URL</label>
              <input type="text" [(ngModel)]="selectedUrl" />
            </div>
            @if (selectedProvider()?.id === "custom-remote") {
              <div class="api-key-input">
                <label>API Key</label>
                <input
                  type="password"
                  [(ngModel)]="apiKey"
                  placeholder="sk-..."
                />
              </div>
            }
          } @else {
            <div class="api-key-input">
              <label>API Key <span class="required">*</span></label>
              <input
                type="password"
                [(ngModel)]="apiKey"
                placeholder="sk-..."
              />
              <p class="help-text">
                Your API key is stored locally in your browser.
              </p>
            </div>
          }
        </div>
      }

      <div class="actions">
        <button (click)="saveSelection()" [disabled]="!selectedProvider()">
          Save & Continue
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .provider-container {
        max-width: 800px;
        margin: 0 auto;
        padding: 2rem;
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      }

      .provider-container h2 {
        margin-top: 0;
        text-align: center;
        color: #333;
      }

      .instruction {
        text-align: center;
        color: #666;
        margin-bottom: 2rem;
      }

      .providers-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
      }

      .provider-card {
        border: 2px solid #e0e0e0;
        border-radius: 8px;
        padding: 1.5rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .provider-card:hover {
        border-color: #007bff;
        transform: translateY(-2px);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
      }

      .provider-card.selected {
        border-color: #007bff;
        background: #f0f7ff;
        box-shadow: 0 4px 8px rgba(0, 123, 255, 0.2);
      }

      .provider-card h3 {
        margin: 0 0 0.5rem 0;
        color: #333;
      }

      .provider-card p {
        margin: 0;
        color: #666;
        font-size: 0.9rem;
      }

      .badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 600;
        margin-top: 0.75rem;
      }

      .badge-required {
        background: #dc3545;
        color: white;
      }

      .badge-optional {
        background: #28a745;
        color: white;
      }

      .selected-provider-info {
        background: #f8f9fa;
        padding: 1.5rem;
        border-radius: 8px;
        margin-bottom: 1.5rem;
      }

      .selected-provider-info h3 {
        margin-top: 0;
        color: #007bff;
      }

      .local-settings label,
      .api-key-input label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        color: #333;
      }

      .required {
        color: #dc3545;
      }

      .local-settings input,
      .api-key-input input {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 1rem;
        margin-bottom: 1rem;
      }

      .local-settings input:focus,
      .api-key-input input:focus {
        outline: none;
        border-color: #007bff;
        box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
      }

      .help-text {
        font-size: 0.8rem;
        color: #666;
      }

      .actions {
        display: flex;
        justify-content: center;
        margin-top: 2rem;
      }

      .actions button {
        padding: 0.75rem 2rem;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 4px;
        font-size: 1rem;
        cursor: pointer;
        transition: background 0.2s;
      }

      .actions button:hover:not(:disabled) {
        background: #0056b3;
      }

      .actions button:disabled {
        background: #ccc;
        cursor: not-allowed;
      }
    `,
  ],
})
export class ProviderSelectionComponent {
  @Input({ required: false }) providers = signal<LLMProvider[]>([
    {
      id: "openai",
      name: "OpenAI",
      description: "Access GPT-4, GPT-3.5, and other OpenAI models",
      requiresApiKey: true,
      isLocal: false,
    },
    {
      id: "anthropic",
      name: "Anthropic",
      description: "Claude models from Anthropic",
      requiresApiKey: true,
      isLocal: false,
    },
    {
      id: "localhost:11434",
      name: "Ollama (Local)",
      description: "Run AI models locally on your machine (port 11434)",
      requiresApiKey: false,
      isLocal: true,
    },
    {
      id: "custom-local",
      name: "Custom Local Service",
      description: "Any local AI service (Enter custom URL)",
      requiresApiKey: false,
      isLocal: true,
    },
    {
      id: "custom-remote",
      name: "Custom Remote API",
      description: "Any cloud API with custom endpoint",
      requiresApiKey: true,
      isLocal: false,
    },
  ]);

  selectedProvider = signal<LLMProvider | null>(null);
  selectedUrl = 'http://localhost:11434';
  apiKey = '';

  @Output() onFinish = new EventEmitter<ProviderSelectionResult>();

  selectProvider(provider: LLMProvider): void {
    this.selectedProvider.set(provider);
    this.selectedUrl = provider.id === 'custom-local' ? 'http://localhost:3000' : 
                       provider.id === 'localhost:11434' ? 'http://localhost:11434' : '';
    this.apiKey = '';
  }

  saveSelection(): void {
    const provider = this.selectedProvider();
    if (provider) {
      const result: ProviderSelectionResult = {
        providerId: provider.id,
        apiUrl: this.selectedUrl,
        apiKey: this.apiKey,
        isLocal: provider.isLocal
      };
      this.onFinish.emit(result);
    }
  }
}
