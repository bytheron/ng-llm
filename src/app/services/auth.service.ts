import { Injectable, signal, Signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';

export interface User {
  email: string;
  username: string;
  passwordHash?: string;
}

export interface LLMProvider {
  id: string;
  name: string;
  description: string;
  requiresApiKey: boolean;
  isLocal: boolean;
}

export interface LLMConfig {
  providerId: string;
  apiUrl: string;
  apiKey: string;
  isLocal: boolean;
}

export interface UserProfile {
  email: string;
  username: string;
  passwordHash?: string;
  llmConfig: LLMConfig | null;
  createdAt: string;
  lastLogin?: string;
  preferredProvider?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _currentUserSignal = signal<UserProfile | null>(null);
  private _llmConfigSignal = signal<LLMConfig | null>(null);

  currentUser: Signal<UserProfile | null> = this._currentUserSignal.asReadonly();
  llmConfig: Signal<LLMConfig | null> = this._llmConfigSignal.asReadonly();

  // Available providers
  private readonly _allProviders: LLMProvider[] = [
    {
      id: 'openai',
      name: 'OpenAI',
      description: 'Access GPT-4, GPT-3.5, and other OpenAI models',
      requiresApiKey: true,
      isLocal: false
    },
    {
      id: 'anthropic',
      name: 'Anthropic',
      description: 'Claude models from Anthropic',
      requiresApiKey: true,
      isLocal: false
    },
    {
      id: 'localhost:11434',
      name: 'Ollama (Local)',
      description: 'Run AI models locally on your machine (port 11434)',
      requiresApiKey: false,
      isLocal: true
    },
    {
      id: 'custom-local',
      name: 'Custom Local Service',
      description: 'Any local AI service (Enter custom URL)',
      requiresApiKey: false,
      isLocal: true
    },
    {
      id: 'custom-remote',
      name: 'Custom Remote API',
      description: 'Any cloud API with custom endpoint',
      requiresApiKey: true,
      isLocal: false
    }
  ];

  providers: Signal<LLMProvider[]> = signal(this._allProviders);

  constructor(private _router: Router) {
    this._restoreSession();
  }

  private _saveToStorage(key: string, data: any): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  private _readFromStorage<T>(key: string): T | null {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Failed to read from localStorage:', e);
      return null;
    }
  }

  private _deleteUserFromStorage(): void {
    try {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('llmConfig');
    } catch (e) {
      console.error('Failed to remove from localStorage:', e);
    }
  }

  private _restoreSession(): void {
    const user = this._readFromStorage<UserProfile>('currentUser');
    const config = this._readFromStorage<LLMConfig>('llmConfig');
    
    if (user) {
      this._currentUserSignal.set(user);
    }
    
    if (config) {
      this._llmConfigSignal.set(config);
    }
  }

  hasSelectedProvider(): boolean {
    return this.llmConfig() !== null;
  }

  login(email: string, password: string): boolean {
    const users = this._readFromStorage<{email: string, passwordHash?: string}[]>('users') || [];
    const user = users.find(u => u.email === email);
    
    if (user) {
      const profile: UserProfile = {
        email: user.email,
        username: user.email.split('@')[0],
        passwordHash: user.passwordHash,
        llmConfig: null,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      };
      
      this._currentUserSignal.set(profile);
      this._saveToStorage('currentUser', profile);
      return true;
    }
    
    return false;
  }

  signup(email: string, password: string, username?: string): boolean {
    const users = this._readFromStorage<{email: string, passwordHash?: string}[]>('users') || [];
    
    if (users.some(u => u.email === email)) {
      return false;
    }
    
    const profile: UserProfile = {
      email: email,
      username: username || email.split('@')[0],
      passwordHash: password,
      llmConfig: null,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString()
    };
    
    users.push({ email, passwordHash: password });
    this._saveToStorage('users', users);
    
    this._currentUserSignal.set(profile);
    this._saveToStorage('currentUser', profile);
    
    return true;
  }

  logout(): void {
    this._currentUserSignal.set(null);
    this._llmConfigSignal.set(null);
    this._deleteUserFromStorage();
    this._router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return this._currentUserSignal() !== null;
  }

  setLLMConfig(config: LLMConfig): void {
    this._llmConfigSignal.set(config);
    this._currentUserSignal.update(user => {
      if (user) {
        const updatedUser = { ...user, llmConfig: config };
        this._saveToStorage('currentUser', updatedUser);
        return updatedUser;
      }
      return user;
    });
    this._saveToStorage('llmConfig', config);
  }

  clearLLMConfig(): void {
    this._llmConfigSignal.set(null);
    this._currentUserSignal.update(user => {
      if (user) {
        const updatedUser = { ...user, llmConfig: null };
        this._saveToStorage('currentUser', updatedUser);
        return updatedUser;
      }
      return user;
    });
    this._deleteUserFromStorage();
  }

  getProviderById(providerId: string): LLMProvider | undefined {
    return this._allProviders.find(p => p.id === providerId);
  }

  getProvider(): LLMProvider | undefined {
    const config = this._llmConfigSignal();
    if (config) {
      return this._allProviders.find(p => p.id === config.providerId);
    }
    return undefined;
  }
}
