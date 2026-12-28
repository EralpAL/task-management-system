import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { TaskItem, TaskStatus, Priority } from '../../core/models/task.models';
import { MatDialog } from '@angular/material/dialog';
import { CategoryService } from '../../core/services/category.service';
import { CategoryCreateDialogComponent } from '../../shared/components/category-create-dialog/category-create-dialog.component';
import { CreateCategoryDto } from '../../core/models/category.models';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header>
      <div><small>{{ today }}</small><h1>Genel bakış</h1></div>
      <div class="buttons">
        <button (click)="openCreateCategoryDialog()">+ Kategori</button>
        <button class="primary" (click)="gotoNewTask()">+ Yeni görev</button>
      </div>
    </header>
    @if (loading()) {
      <section role="status">Görevler yükleniyor…</section>
    } @else if (failed()) {
      <section role="alert">Görevler yüklenemedi. <button (click)="loadDashboardData()">Tekrar dene</button></section>
    } @else {
      <div class="stats">
        @for (stat of [
          ['Toplam görev',totalTasks(),'list','#5b55cc'],
          ['Beklemede',pendingTasks(),'clock','#ba700d'],
          ['Devam ediyor',inProgressTasks(),'play-circle','#217bc8'],
          ['Tamamlandı',completedTasks(),'check-circle','#138861']
        ]; track stat[0]) {
          <section>
            <i [class]="'pi pi-' + stat[2]" [style.color]="stat[3]"></i>
            {{stat[0]}}<strong>{{stat[1]}}</strong>
          </section>
        }
      </div>
      <section>
        <div class="heading"><h2>Son eklenen görevler</h2><a routerLink="/tasks">Tümü →</a></div>
        @for (task of recentTasks(); track task.id) {
          <a class="row" [routerLink]="['/tasks', task.id]">
            <div><b>{{task.title}}</b><small>{{task.categoryName || 'Kategorisiz'}} · {{getPriorityText(task.priority)}} öncelik</small></div>
            <span [class.done]="task.status === 2">{{getStatusText(task.status)}}</span>
          </a>
        } @empty {
          <div class="empty"><i class="pi pi-calendar-plus"></i><h2>Henüz görevin yok</h2>
            <a routerLink="/tasks/new">İlk görevini oluştur →</a>
          </div>
        }
      </section>
    }
  `,
  styles: [`
    header,.heading,.row,.buttons{display:flex;align-items:center;justify-content:space-between;gap:12px}
    header{flex-wrap:wrap;margin:8px 0 26px}
    h1{font-size:34px;letter-spacing:-1px;margin:6px 0}
    h2{font-size:19px;margin:0}
    small{display:block;color:var(--muted);font-size:14px;margin-top:5px;font-weight:400}
    section,button{background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:24px}
    button{color:var(--ink);font:inherit;font-weight:600;cursor:pointer;border-radius:11px;padding:12px 18px}
    button:hover{border-color:var(--brand)}
    .primary{color:white;background:#4947cc}
    .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:22px;color:var(--muted)}
    i{float:right;font-size:23px}
    strong{display:block;color:var(--ink);font-size:35px;margin-top:14px}
    .heading{padding-bottom:22px}
    a{color:var(--brand);text-decoration:none;font-weight:600}
    .row{padding:18px 0;border-top:1px solid var(--line);color:var(--ink);overflow-wrap:anywhere}
    .row:hover b{color:var(--brand)}
    span{background:var(--tint);color:var(--brand);padding:7px 12px;border-radius:20px;white-space:nowrap;font-size:13px}
    .done{background:#dff7ed;color:#106749}
    .empty{text-align:center;padding:46px 0}
    .empty i{float:none;font-size:32px;color:var(--brand)}
    .empty h2{margin:18px 0}
    @media(max-width:850px){.stats{grid-template-columns:repeat(2,1fr);gap:10px}section{padding:16px}.stats i{display:none}.stats{font-size:14px}h2{font-size:16px}.row{font-size:14px}}
  `]
})
export class DashboardComponent implements OnInit {
  protected readonly authService = inject(AuthService);
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly categoryService = inject(CategoryService);
  private readonly notificationService = inject(NotificationService);

  protected readonly totalTasks = signal(0);
  protected readonly pendingTasks = signal(0);
  protected readonly inProgressTasks = signal(0);
  protected readonly completedTasks = signal(0);
  protected readonly recentTasks = signal<TaskItem[]>([]);

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.loadDashboardData();
    }
  }

  gotoNewTask(): void {
    this.router.navigate(['/tasks/new']);
  }

  gotoTasks(): void {
    this.router.navigate(['/tasks']);
  }

  gotoCategories(): void {
    this.router.navigate(['/categories']);
  }

  openCreateCategoryDialog(): void {
    const ref = this.dialog.open(CategoryCreateDialogComponent, {
      width: '420px',
      maxWidth: '95vw'
    });

    ref.afterClosed().subscribe((dto?: CreateCategoryDto) => {
      if (!dto) { return; }
      this.categoryService.create(dto).subscribe({
        next: () => {
          this.notificationService.showSuccess('Kategori oluşturuldu.', 'Tamam', 3000);
          this.gotoCategories();
        },
        error: () => {
          this.notificationService.showError('Kategori oluşturulamadı.', 'Kapat', 6000);
        }
      });
    });
  }

  readonly today = new Date().toLocaleDateString('tr-TR', {weekday:'long', day:'numeric', month:'long'});
  readonly loading = signal(true);
  readonly failed = signal(false);

  loadDashboardData(): void {
    this.loading.set(true);
    this.failed.set(false);
    forkJoin({
      recent: this.taskService.list({ page: 1, pageSize: 5 }),
      summary: this.taskService.summary()
    }).subscribe({
      next: ({ recent, summary }) => {
        this.recentTasks.set(recent.items);
        this.totalTasks.set(summary.totalTasks);
        this.pendingTasks.set(summary.pendingTasks);
        this.inProgressTasks.set(summary.inProgressTasks);
        this.completedTasks.set(summary.completedTasks);
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      }
    });
  }

  protected   getStatusText(status: TaskStatus): string {
    const statusMap = {
      [TaskStatus.Pending]: 'Beklemede',
      [TaskStatus.InProgress]: 'Devam Ediyor',
      [TaskStatus.Completed]: 'Tamamlandı',
      [TaskStatus.Canceled]: 'İptal Edildi'
    };
    return statusMap[status] || 'Bilinmeyen';
  }

  getPriorityClass(priority: Priority): string {
    const classes = {
      [Priority.Low]: 'low',
      [Priority.Normal]: 'medium',
      [Priority.High]: 'high',
      [Priority.Urgent]: 'urgent',
      [Priority.Critical]: 'critical'
    };
    return classes[priority] || 'medium';
  }

  getPriorityText(priority: Priority): string {
    const texts = {
      [Priority.Low]: 'Düşük',
      [Priority.Normal]: 'Normal',
      [Priority.High]: 'Yüksek',
      [Priority.Urgent]: 'Acil',
      [Priority.Critical]: 'Kritik'
    };
    return texts[priority] || 'Orta';
  }

  getStatusClass(status: TaskStatus): string {
    const classes = {
      [TaskStatus.Pending]: 'pending',
      [TaskStatus.InProgress]: 'inprogress',
      [TaskStatus.Completed]: 'completed',
      [TaskStatus.Canceled]: 'canceled'
    };
    return classes[status] || 'todo';
  }
}
