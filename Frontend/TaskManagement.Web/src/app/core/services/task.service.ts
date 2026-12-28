import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { EMPTY, Observable, expand, map, reduce } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateTaskDto, TaskItem, UpdateTaskDto, Priority, TaskStatus } from '../models/task.models';
import { PagedRequest, PagedResponse } from '../models/api.models';

interface Result<T> { data: T }
interface TaskPage { tasks: TaskItem[]; totalCount: number; page: number; pageSize: number }
interface Summary { totalTasks: number; pendingTasks: number; inProgressTasks: number; completedTasks: number }

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/tasks';

  list(request: Partial<PagedRequest> & { status?: TaskStatus; priority?: Priority; categoryId?: string } = {}): Observable<PagedResponse<TaskItem>> {
    const { sort, search, filters, ...rest } = request;
    const [sortBy, sortOrder] = sort?.split(' ') ?? [];
    let params = new HttpParams();
    for (const [key, value] of Object.entries({ ...filters, ...rest, sortBy, sortOrder, searchTerm: search })) {
      if (value != null && value !== '') params = params.set(key, value);
    }
    return this.http.get<Result<TaskPage>>(this.url, { params }).pipe(
      map(({data}) => ({ items: data.tasks, total: data.totalCount, page: data.page, pageSize: data.pageSize }))
    );
  }

  all() {
    const page = (page: number) => this.list({ page, pageSize: 100 });
    return page(1).pipe(
      expand(r => r.items.length && r.page * r.pageSize < r.total ? page(r.page + 1) : EMPTY),
      reduce((items, r) => items.concat(r.items), [] as TaskItem[])
    );
  }

  summary() {
    return this.http.get<Result<Summary>>(this.url + '/summary').pipe(map(r => r.data));
  }

  getById(id: string) {
    return this.http.get<Result<TaskItem>>(this.path(id)).pipe(map(r => r.data));
  }

  create(dto: CreateTaskDto) {
    return this.http.post<Result<TaskItem>>(this.url, dto).pipe(map(r => r.data));
  }

  update(id: string, dto: UpdateTaskDto) {
    return this.http.put<Result<TaskItem>>(this.path(id), dto).pipe(map(r => r.data));
  }

  remove(id: string) {
    return this.http.delete<void>(this.path(id));
  }

  updateProgress(id: string, progress: number) {
    return this.http.patch<Result<TaskItem>>(this.path(id) + '/progress', { progress }).pipe(map(r => r.data));
  }

  updateStatus(id: string, status: TaskStatus) {
    return this.http.patch<Result<TaskItem>>(this.path(id) + '/status', { status }).pipe(map(r => r.data));
  }

  private path(id: string) {
    return this.url + '/' + encodeURIComponent(id);
  }
}
