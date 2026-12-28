import { Component } from '@angular/core';
import { MatNavList, MatListItem } from '@angular/material/list';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [MatNavList, MatListItem],
  template: `
    <h2>Tasks</h2>
    <mat-nav-list>
      <a mat-list-item href="#">Sample task 1</a>
      <a mat-list-item href="#">Sample task 2</a>
    </mat-nav-list>
  `
})
export class TasksComponent {}
