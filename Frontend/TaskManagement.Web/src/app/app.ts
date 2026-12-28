import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavigationComponent } from './shared/components/navigation/navigation.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavigationComponent],
  template: `
    <app-navigation />
    <main class="main-content">
      <router-outlet />
    </main>
  `,
  styles: ['.main-content {width:90%;max-width:1160px;margin:0 auto;padding:32px 0 56px}']
})
export class App {}
