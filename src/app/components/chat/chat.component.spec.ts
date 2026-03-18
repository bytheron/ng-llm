import { describe, it, expect, beforeEach, vi } from "vitest";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ChatComponent } from "./chat.component";
import { FormsModule } from "@angular/forms";
import { NgIf } from "@angular/common";
import { AuthService } from "../../services/auth.service";
import { signal, Signal } from "@angular/core";

describe("ChatComponent", () => {
  let component: ChatComponent;
  let fixture: ComponentFixture<ChatComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    const AuthServiceMock = {
      login: (user: any) => {},
      isLoggedIn: () => true,
      currentUser: signal(null),
      signup: (user: any) => {},
      logout: () => {},
    };

    await TestBed.configureTestingModule({
      imports: [ChatComponent, FormsModule],
      providers: [{ provide: AuthService, useValue: AuthServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);

    (component as any).currentUser = signal({
      username: "testuser",
      email: "test@example.com",
    });
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("should have empty messages initially", () => {
    expect(component.messages().length).toBe(0);
  });

  it("should have empty message initially", () => {
    expect(component.message).toBe("");
  });

  it("should add user message to chat history", () => {
    component.message = "Hello";
    component.sendMessage();

    expect(component.messages().length).toBe(1);
    expect(component.messages()[0].text).toBe("Hello");
    expect(component.messages()[0].isUser).toBe(true);
  });

  it("should simulate AI response", () => {
    vi.useFakeTimers();

    component.message = "Hello";
    component.sendMessage();

    vi.advanceTimersByTime(1000);

    expect(component.messages().length).toBe(2);
    expect(component.messages()[1].isUser).toBe(false);
    vi.restoreAllMocks();
  });

  it("should clear input after sending message", () => {
    component.message = "Hello";
    component.sendMessage();

    expect(component.message).toBe("");
  });

  it("should not send empty message", () => {
    component.message = "";
    component.sendMessage();

    expect(component.messages().length).toBe(0);
  });
});
