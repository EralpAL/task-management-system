import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-navigation',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header>
      <nav aria-label="Main navigation">
        <a class="brand" routerLink="/"><i class="pi pi-check-square"></i>Forte</a>
        @if (auth.isAuthenticated()) {
          <div class="links">
            <a routerLink="/dashboard" routerLinkActive="active">Overview</a>
            <a routerLink="/tasks" routerLinkActive="active">Tasks</a>
            <a routerLink="/categories" routerLinkActive="active">Categories</a>
          </div>
        }
        <button (click)="theme.toggleTheme()" [attr.aria-label]="theme.isDark() ? 'Light theme' : 'Dark theme'">
          <i [class]="theme.isDark() ? 'pi pi-sun' : 'pi pi-moon'"></i>
        </button>
        @if (auth.isAuthenticated()) {
          <button (click)="auth.logout()"><i class="pi pi-sign-out"></i> Sign out</button>
        } @else {
          <a class="account" routerLink="/register" routerLinkActive="hide">Create account</a>
          <a class="account" routerLink="/login" routerLinkActive="hide">Sign in</a>
        }
      </nav>
    </header>`,
  styles: [`
    header{background:var(--paper);border-bottom:1px solid var(--line)}
    nav,.links,.brand,button{display:flex;align-items:center;gap:8px}
    nav{max-width:1160px;margin:auto;padding:12px 5%;flex-wrap:wrap}
    a,button{font-family:inherit;font-size:14px;font-weight:600;background:none;color:var(--muted);text-decoration:none;border:none;padding:12px;cursor:pointer;border-radius:10px}
    .brand{padding-left:0;font-size:25px;letter-spacing:-1px;color:var(--ink);margin-right:auto}
    .brand i{background:#4947cc;color:white;padding:9px;border-radius:11px;font-size:20px}
    .links{margin-right:auto}
    a:hover,button:hover,.active,.account{background:var(--tint);color:var(--brand)}
    .hide{display:none}
    @media(max-width:720px){.links{order:3;width:100%;justify-content:space-between;gap:0}a,button{padding:10px 8px;font-size:13px}}
  `]
})
export class NavigationComponent {
  protected auth = inject(AuthService);
  protected theme = inject(ThemeService);
}
