import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCard, MatCardTitle, MatCardContent } from '@angular/material/card';
import { MatFormField, MatLabel, MatHint, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { RegisterDto } from '../../core/models/user.models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule, 
    MatCard, 
    MatCardTitle, 
    MatCardContent,
    MatFormField, 
    MatLabel, 
    MatHint, MatError,
    MatInput, 
    MatButton
  ],
  template: `
    <div class="register-container">
      <mat-card>
        <mat-card-title>Kayıt Ol</mat-card-title>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Kullanıcı Adı</mat-label>
              <input matInput formControlName="username" type="text" required />
              @if (form.get('username')?.hasError('required')) {
                <mat-error>Kullanıcı adı gereklidir</mat-error>
              }
              @if (form.get('username')?.hasError('minlength')) {
                <mat-error>Kullanıcı adı en az 3 karakter olmalıdır</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Ad</mat-label>
              <input matInput formControlName="firstName" type="text" required />
              @if (form.get('firstName')?.hasError('required')) {
                <mat-error>Ad gereklidir</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Soyad</mat-label>
              <input matInput formControlName="lastName" type="text" required />
              @if (form.get('lastName')?.hasError('required')) {
                <mat-error>Soyad gereklidir</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-100">
              <mat-label>E-posta</mat-label>
              <input matInput formControlName="email" type="email" required />
              @if (form.get('email')?.hasError('required')) {
                <mat-error>E-posta gereklidir</mat-error>
              }
              @if (form.get('email')?.hasError('email')) {
                <mat-error>Geçerli bir e-posta adresi giriniz</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Şifre</mat-label>
              <input matInput formControlName="password" type="password" required />
              @if (form.get('password')?.hasError('required')) {
                <mat-error>Şifre gereklidir</mat-error>
              }
              @if (form.get('password')?.hasError('minlength')) {
                <mat-error>Şifre en az 6 karakter olmalıdır</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Şifre Tekrar</mat-label>
              <input matInput formControlName="confirmPassword" type="password" required />
              @if (form.get('confirmPassword')?.hasError('required')) {
                <mat-error>Şifre tekrarı gereklidir</mat-error>
              }
              @if (form.hasError('passwordMismatch') && form.controls.confirmPassword.touched) {
                <mat-hint style="color:#d24452">Şifreler eşleşmiyor</mat-hint>
              }
            </mat-form-field>

            @if (error()) {
              <div class="error-message">{{ error() }}</div>
            }

            <div class="button-group">
              <button 
                mat-raised-button 
                color="primary" 
                type="submit" 
                [disabled]="form.invalid || loading()"
              >
                @if (loading()) {
                  Kayıt Oluşturuluyor...
                } @else {
                  Kayıt Ol
                }
              </button>
              
              <button 
                mat-button 
                type="button" 
                (click)="goToLogin()"
                [disabled]="loading()"
              >
                Zaten hesabım var
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .register-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      padding: 20px;
    }

    mat-card {
      max-width: 400px;
      width: 100%;
    }

    .w-100 {
      width: 100%;
      display: block;
      margin-bottom: 16px;
    }

    .button-group {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 16px;
    }

    .error-message {
      color: #f44336;
      font-size: 14px;
      margin: 16px 0;
      text-align: center;
    }
    .register-container mat-card{padding:24px;width:100%;max-width:500px;box-sizing:border-box}
    mat-card-title{padding:0 16px 20px;font-size:26px}
  `]
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  }, {
    validators: this.passwordMatchValidator
  });

  private passwordMatchValidator(control: any) {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    
    if (password && confirmPassword && password !== confirmPassword) {
      
      return { passwordMismatch: true };
    }
    
    return null;
  }

  submit(): void {
    if (this.loading() || this.form.invalid) return;

    this.loading.set(true);
    this.error.set(null);

    const formValue = this.form.getRawValue();
    const registerDto: RegisterDto = {
      username: formValue.username,
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      email: formValue.email,
      password: formValue.password
    };

    this.authService.register(registerDto).subscribe({
      next: (response) => {
        this.notificationService.showSuccess(
          'Hesabınız başarıyla oluşturuldu! Şimdi giriş yapabilirsiniz.',
          'Tamam',
          4000
        );
        
        // Kayıt başarılı, login sayfasına yönlendir
        this.router.navigateByUrl('/login');
      },
      error: (error) => {
        const errorMessage = error?.error?.message || 'Kayıt işlemi sırasında bir hata oluştu.';
        this.error.set(errorMessage);
        this.loading.set(false);
      },
      complete: () => {
        this.loading.set(false);
      }
    });
  }

  goToLogin(): void {
    this.router.navigateByUrl('/login');
  }
}
