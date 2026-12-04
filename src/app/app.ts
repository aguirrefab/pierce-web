import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NAV_ITEMS } from './shell/data-access/nav-items';
import { SHELL_COPY } from './shell/shell.copy';

/**
 * Root app shell: toolbar + side nav + router outlet. The auth feature (pierce-foundation
 * W2) makes this session-aware (user menu, hiding the shell on `/login`, admin-only nav
 * links) on top of this scaffold.
 */
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatListModule,
    MatSidenavModule,
    MatToolbarModule,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly copy = SHELL_COPY;
  protected readonly navItems = NAV_ITEMS;
}
