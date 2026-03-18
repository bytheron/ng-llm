import { Component, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AuthService } from "../../services/auth.service";
import { Router } from "@angular/router";
import {
  ProviderSelectionComponent,
  ProviderSelectionResult,
} from "../provider-selection.component";
import { ChatDashboardComponent } from "../../chat-dashboard/chat-dashboard.component";

@Component({
  selector: "app-signup",
  standalone: true,
  imports: [FormsModule, ProviderSelectionComponent, ChatDashboardComponent],
  template: `
    <div class="signup-container">
      @if (!showProviderSelection && !showDashboard) {
        <form (ngSubmit)="onSubmit()" #signupForm="ngForm" class="signup-form">
          <h2>Sign Up</h2>

          <div class="form-group">
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              [(ngModel)]="form.email"
              required
              email
              #email="ngModel"
            />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              [(ngModel)]="form.password"
              required
              #password="ngModel"
            />
          </div>

          <button type="submit" [disabled]="signupForm.invalid">Sign Up</button>

          @if (message) {
            <p class="form-message">{{ message }}</p>
          }

          <p class="toggle-link">
            Already have an account? <a (click)="onToggleLogin()">Log in</a>
          </p>
        </form>
      } @else if (showProviderSelection && !showDashboard) {
        <app-provider-selection (onFinish)="onProviderConfigured($event)" />
      } @else if (showDashboard) {
        <app-chat-dashboard />
      }
    </div>
  `,
  styles: [
    `
      .signup-container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
      }

      .signup-form {
        background: #ffffff;
        padding: 2rem;
        border-radius: 8px;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        width: 100%;
        max-width: 400px;
      }

      .signup-form h2 {
        margin-top: 0;
        margin-bottom: 1.5rem;
        text-align: center;
      }

      .form-group {
        margin-bottom: 1rem;
      }

      .form-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
      }

      .form-group input {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 1rem;
      }

      .form-group input:focus {
        outline: none;
        border-color: #007bff;
        box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.75);
      }

      button[type="submit"] {
        width: 100%;
        padding: 0.75rem;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 4px;
        font-size: 1rem;
        cursor: pointer;
        transition: background 0.2s;
      }

      button[type="submit"]:hover:not(:disabled) {
        background: #0056b3;
      }

      button[type="submit"]:disabled {
        background: #ccc;
        cursor: not-allowed;
      }

      .form-message {
        margin-top: 1rem;
        text-align: center;
        color: #28a745;
      }

      .toggle-link {
        display: block;
        text-align: center;
        margin-top: 1rem;
      }

      .toggle-link a {
        color: #007bff;
        text-decoration: none;
        cursor: pointer;
      }

      .toggle-link a:hover {
        text-decoration: underline;
      }
    `,
  ],
})
export class SignupComponent {
  public showProviderSelection = false;
  public showDashboard = false;
  public form = {
    email: "",
    password: "",
  };

  public message = "";
  private _authService = inject(AuthService);
  private _router = inject(Router);

  onSubmit(): void {
    if (this.form.email && this.form.password) {
      const success = this._authService.signup(
        this.form.email,
        this.form.password,
      );

      if (success) {
        if (this._authService.hasSelectedProvider()) {
          this.showDashboard = true;
        } else {
          this.showProviderSelection = true;
        }
      } else {
        this.message =
          "Email already registered. Please try a different email.";
      }
    }
  }

  onToggleLogin(): void {
    const event = new CustomEvent("toggle-login");
    window.dispatchEvent(event);
  }

  onProviderConfigured(result: ProviderSelectionResult): void {
    this._authService.setLLMConfig(result);
    this.showDashboard = true;
  }
}
