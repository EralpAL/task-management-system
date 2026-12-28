import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from '../interceptors/auth.interceptor';

export const provideHttp = () => provideHttpClient(withInterceptors([authInterceptor]));


