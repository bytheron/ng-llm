import { describe, it, expect, beforeEach } from "vitest";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { LoginComponent } from "./login.component";
import { NgIf } from "@angular/common";
import { AuthService } from "../../services/auth.service";

describe("LoginComponent", () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    const AuthServiceMock = {
      login: (email: string, password: string) => true,
      signup: (email: string, password: string) => true,
      currentUser: null,
      llmConfig: null,
      providers: [],
      logout: () => {},
      isLoggedIn: () => false,
      hasSelectedProvider: () => false,
      setLLMConfig: () => {},
      clearLLMConfig: () => {},
      getProviderById: () => undefined,
      getProvider: () => undefined,
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent, FormsModule],
      providers: [{ provide: AuthService, useValue: AuthServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("should have correct initial form values", () => {
    expect(component.form.email).toBe("");
    expect(component.form.password).toBe("");
  });
});
