import { Component, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AuthService } from "../services/auth.service";
import { Router } from "@angular/router";
import {
  ProviderSelectionComponent,
  ProviderSelectionResult,
} from "../components/provider-selection.component";
import { ChatDashboardComponent } from "../chat-dashboard/chat-dashboard.component";

@Component({
  selector: "app-profile",
  standalone: true,
  imports: [FormsModule, ProviderSelectionComponent, ChatDashboardComponent],
  template: `
    <div class="profile-container">
      @if (!showChatDashboard) {
        <app-provider-selection (onFinish)="onProviderConfigured($event)" />
      } @else {
        <app-chat-dashboard />
      }
    </div>
  `,
  styles: [
    `
      .profile-container {
        max-width: 1000px;
        margin: 0 auto;
        padding: 2rem;
      }
    `,
  ],
})
export class ProfileComponent {
  public showChatDashboard = false;
  private _router = inject(Router);
  private _authService = inject(AuthService);

  onProviderConfigured(result: ProviderSelectionResult): void {
    this._authService.setLLMConfig(result);
    this.showChatDashboard = true;
  }
}
