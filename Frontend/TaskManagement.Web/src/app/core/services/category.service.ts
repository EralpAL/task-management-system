import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category, CreateCategoryDto, UpdateCategoryDto } from '../models/category.models';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/categories';

  getAll() {
    return this.http.get<{data: Category[]}>(this.url).pipe(map(r => r.data));
  }

  getById(id: string) {
    return this.http.get<{data: Category}>(this.path(id)).pipe(map(r => r.data));
  }

  create(dto: CreateCategoryDto) {
    return this.http.post<{data: Category}>(this.url, dto).pipe(map(r => r.data));
  }

  update(id: string, dto: UpdateCategoryDto) {
    return this.http.put<{data: Category}>(this.path(id), dto).pipe(map(r => r.data));
  }

  remove(id: string) {
    return this.http.delete<void>(this.path(id));
  }

  private path(id: string) {
    return this.url + '/' + encodeURIComponent(id);
  }
}
