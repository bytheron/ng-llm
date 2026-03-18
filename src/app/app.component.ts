import { Component, inject } from "@angular/core";
import { AuthService } from "./services/auth.service";
import { ProfileComponent } from "./profile/profile.component";
import { ChatDashboardComponent } from "./chat-dashboard/chat-dashboard.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ProfileComponent, ChatDashboardComponent],
  template: `
    @if (!_authService.hasSelectedProvider()) {
      <app-profile />
    } @else {
      <app-chat-dashboard />
    }
  `,
  styles: [
    `
      .app-container {
        min-height: 100vh;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }
    `,
  ],
})
export class AppComponent {
  protected readonly _authService = inject(AuthService);
}
