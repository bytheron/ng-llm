# LLM-NG - Angular LLM Chat Application

A Test-Driven Development (TDD) Angular v21 application that allows users to chat with LLMs after authentication.

![App Preview](preview.png)

## Features

- **User Authentication**: Login/Signup with username and email
- **LLM Provider Selection**: Choose your preferred AI provider
  - OpenAI (GPT-4, GPT-3.5)
  - Anthropic (Claude)
  - Ollama (Local)
  - Custom Local Services
  - Custom Remote APIs
- **API Key Configuration**: Securely configure API keys or local URLs
- **Real-time Chat**: Chat with selected LLM with message history

## Getting Started

```bash
# Install dependencies
npm install

# Run the application in development mode
npm start

# Build for production
npm run build
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test --watch

# Run tests with coverage
npm run test --coverage
```

The application uses **Vitest** for unit testing.

### Test Coverage

- **AuthService**: 13 tests for user authentication and LLM configuration management
- **ChatComponent**: 6 tests for chat functionality
- **LoginComponent**: 2 tests for login form
- **SignupComponent**: 2 tests for signup form
- **AppComponent**: 2 tests for overall app flow

**Total: 25 passing tests**

## Project Structure

```
llm-ng/
├── src/app/
│   ├── app.ts (Main application component)
│   ├── app.spec.ts
│   ├── components/
│   │   ├── chat/
│   │   │   ├── chat.component.ts
│   │   │   └── chat.component.spec.ts
│   │   ├── login/
│   │   │   ├── login.component.ts
│   │   │   └── login.component.spec.ts
│   │   ├── provider-selection/
│   │   │   ├── provider-selection.component.ts
│   │   │   └── provider-selection.component.spec.ts
│   │   └── signup/
│   │       ├── signup.component.ts
│   │       └── signup.component.spec.ts
│   └── services/
│       ├── auth.service.ts
│       └── auth.service.spec.ts
└── main.ts
```

## Available Providers

1. **OpenAI** - Access GPT-4, GPT-3.5 and other models (requires API key)
2. **Anthropic** - Claude models (requires API key)
3. **Ollama (Local)** - Run AI models locally on port 11434 (optional API key)
4. **Custom Local Service** - Any local AI service (optional API key)
5. **Custom Remote API** - Any cloud API with custom endpoint (requires API key)

## Technology Stack

- **Angular 21.2.0** - Framework
- **Vitest** - Unit testing framework
- **TypeScript** - Type safety
- **Signals** - Reactive state management
- **Standalone Components** - No NgModules
