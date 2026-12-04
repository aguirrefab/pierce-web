import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AUTH_COPY } from './auth/auth.copy';
import { AuthService } from './auth/data-access/auth.service';
import { roleLabel } from './auth/data-access/user-presentation';
import { NAV_ITEMS } from './shell/data-access/nav-items';
import { SHELL_COPY } from './shell/shell.copy';
import { ToastService } from './shared/notifications/toast.service';
import { UiBadge } from './shared/ui/badge/badge';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatListModule,
    MatMenuModule,
    MatSidenavModule,
    UiBadge,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly copy = AUTH_COPY;
  protected readonly shellCopy = SHELL_COPY;
  protected readonly navItems = NAV_ITEMS;
  protected readonly currentUser = this.authService.currentUser;
  protected readonly isAdmin = this.authService.isAdmin;
  protected readonly isSuperadmin = this.authService.isSuperadmin;
  protected readonly roleLabel = roleLabel;

  goToChangePassword(): void {
    void this.router.navigateByUrl('/change-password');
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.toast.success(this.copy.logoutSuccess);
        // Route guards only run on navigation; without this the protected view stays on screen.
        void this.router.navigateByUrl('/login');
      },
      error: (error: unknown) => this.toast.fromApiError(error),
    });
  }
}
