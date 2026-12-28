import { Component } from '@angular/core';
import { MatNavList, MatListItem } from '@angular/material/list';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [MatNavList, MatListItem],
  template: `
    <h2>Görevler</h2>
    <mat-nav-list>
      <a mat-list-item href="#">Örnek Görev 1</a>
      <a mat-list-item href="#">Örnek Görev 2</a>
    </mat-nav-list>
  `
})
export class TasksComponent {}


