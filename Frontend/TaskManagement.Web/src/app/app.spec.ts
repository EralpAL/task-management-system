import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TaskService } from './core/services/task.service';
import { AuthService } from './core/services/auth.service';
import { routes } from './app.routes';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';

describe('Forte', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideNoopAnimations(), provideHttpClient(), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('redirects guests from task routes', async () => {
    await TestBed.inject(Router).navigateByUrl('/tasks');
    expect(TestBed.inject(Router).url).toBe('/login');
  });

  it('renders the login fields', () => {
    const view = TestBed.createComponent(LoginComponent);
    view.detectChanges();
    expect(view.nativeElement.querySelectorAll('input').length).toBe(2);
    expect(view.nativeElement.textContent).toContain('Welcome back');
    expect(view.nativeElement.textContent).toContain('Sign in');
  });

  it('clears mismatch when the first password is corrected', () => {
    const { form } = TestBed.createComponent(RegisterComponent).componentInstance;
    form.patchValue({password:'abcdef', confirmPassword:'abcdefg'});
    expect(form.hasError('passwordMismatch')).toBeTrue();
    form.patchValue({password:'abcdefg'});
    expect(form.hasError('passwordMismatch')).toBeFalse();
    expect(form.controls.confirmPassword.valid).toBeTrue();
  });

  it('loads the entire board across page boundaries', () => {
    let count = 0;
    TestBed.inject(TaskService).all().subscribe(items => count = items.length);
    for (const page of [1, 2]) {
      http.expectOne(r => r.params.get('page') === String(page)).flush({
        data: { tasks: Array(page === 1 ? 100 : 1).fill({}), totalCount: 101, page, pageSize: 100 }
      });
    }
    expect(count).toBe(101);
  });

  it('preserves pending status in the query', () => {
    TestBed.inject(TaskService).list({status: 0}).subscribe();
    const request = http.expectOne('/api/tasks?status=0');
    expect(request.request.method).toBe('GET');
    request.flush({data:{tasks:[]}});
  });

  it('renders server totals and recent tasks', () => {
    const view = TestBed.createComponent(DashboardComponent);
    TestBed.inject(AuthService).isAuthenticated.set(true);
    view.detectChanges();
    http.expectOne('/api/tasks/summary').flush({data:{totalTasks:12, pendingTasks:2, completedTasks:10, inProgressTasks:0}});
    http.expectOne('/api/tasks?page=1&pageSize=5').flush({data:{tasks:[{id:'one', title:'Plan', priority:2, status:0}]}});
    view.detectChanges();
    expect(view.nativeElement.textContent).toContain('Recent tasks');
    expect(view.nativeElement.textContent).toContain('Plan');
    expect(view.nativeElement.querySelector('strong').textContent).toBe('12');
  });
});
