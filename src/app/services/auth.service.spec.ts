import { describe, it, expect, beforeEach, vi } from "vitest";
import { AuthService, LLMProvider } from "./auth.service";
import { Router } from "@angular/router";

describe("AuthService", () => {
  let service: AuthService;
  let routerSpy: any;

  beforeEach(() => {
    routerSpy = { navigate: vi.fn() };
    service = new AuthService(routerSpy);

    // Clear storage for each test
    localStorage.clear();
  });

  describe("login", () => {
    it("should return false for non-existent user", () => {
      const result = service.login("nonexistent@example.com", "password123");
      expect(result).toBe(false);
    });

    it("should login successfully with valid credentials", () => {
      // First create a user
      service.signup("test@example.com", "password123");

      // Then login
      const result = service.login("test@example.com", "password123");
      expect(result).toBe(true);
      expect(service.isLoggedIn()).toBe(true);
    });
  });

  describe("signup", () => {
    it("should create new user successfully", () => {
      const result = service.signup("newuser@example.com", "password123");
      expect(result).toBe(true);
      expect(service.isLoggedIn()).toBe(true);
    });

    it("should prevent duplicate email signup", () => {
      service.signup("duplicate@example.com", "password123");
      const result = service.signup("duplicate@example.com", "password456");
      expect(result).toBe(false);
    });

    it("should set username from email if not provided", () => {
      service.signup("testuser@example.com", "password123");
      const user = service.currentUser();
      expect(user?.username).toBe("testuser");
    });
  });

  describe("logout", () => {
    it("should clear user and navigate to login", () => {
      service.signup("test@example.com", "password123");
      service.logout();
      expect(service.isLoggedIn()).toBe(false);
      expect(routerSpy.navigate).toHaveBeenCalledWith(["/login"]);
    });
  });

  describe("isLoggedIn", () => {
    it("should return false when no user is logged in", () => {
      expect(service.isLoggedIn()).toBe(false);
    });

    it("should return true after signup", () => {
      service.signup("test@example.com", "password123");
      expect(service.isLoggedIn()).toBe(true);
    });
  });

  describe("hasSelectedProvider", () => {
    it("should return false when no provider is selected", () => {
      expect(service.hasSelectedProvider()).toBe(false);
    });

    it("should return true when provider is selected", () => {
      const config = {
        providerId: "openai",
        apiUrl: "https://api.openai.com/v1",
        apiKey: "sk-test123",
        isLocal: false,
      };
      service.setLLMConfig(config);

      expect(service.hasSelectedProvider()).toBe(true);
    });
  });

  describe("LLM Config", () => {
    it("should set and get LLM config", () => {
      const config = {
        providerId: "openai",
        apiUrl: "https://api.openai.com/v1",
        apiKey: "sk-test123",
        isLocal: false,
      };

      service.setLLMConfig(config);
      expect(service.llmConfig()).toEqual(config);
    });

    it("should persist LLM config to localStorage", () => {
      const config = {
        providerId: "openai",
        apiUrl: "https://api.openai.com/v1",
        apiKey: "sk-test123",
        isLocal: false,
      };

      service.setLLMConfig(config);
      const stored = localStorage.getItem("llmConfig");
      expect(stored).not.toBeNull();
      expect(JSON.parse(stored!)).toEqual(config);
    });

    it("should clear LLM config when logout", () => {
      service.signup("test@example.com", "password123");

      const config = {
        providerId: "openai",
        apiUrl: "https://api.openai.com/v1",
        apiKey: "sk-test123",
        isLocal: false,
      };
      service.setLLMConfig(config);

      service.logout();
      expect(service.llmConfig()).toBeNull();
    });
  });

  describe("Providers", () => {
    it("should provide list of available providers", () => {
      const providers = service.providers();
      expect(providers.length).toBe(5);
      expect(providers.find((p) => p.id === "openai")).toBeDefined();
      expect(providers.find((p) => p.id === "localhost:11434")).toBeDefined();
    });

    it("should be able to find provider by ID", () => {
      const provider = service.getProviderById("openai");
      expect(provider).toBeDefined();
      expect(provider?.name).toBe("OpenAI");
    });

    it("should return undefined for unknown provider", () => {
      const provider = service.getProviderById("unknown");
      expect(provider).toBeUndefined();
    });

    it("should return current provider based on LLM config", () => {
      const config = {
        providerId: "openai",
        apiUrl: "https://api.openai.com/v1",
        apiKey: "sk-test123",
        isLocal: false,
      };
      service.setLLMConfig(config);

      const provider = service.getProvider();
      expect(provider).toBeDefined();
      expect(provider?.name).toBe("OpenAI");
    });
  });
});
