import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCard, MatCardTitle, MatCardContent } from '@angular/material/card';
import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { LoginDto } from '../../core/models/user.models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, MatIconButton, MatSuffix, ReactiveFormsModule, MatCard, MatCardTitle, MatCardContent, MatFormField, MatLabel, MatInput, MatButton, MatIcon, MatProgressSpinner],
  template: `
    <div class="login-wrapper">
      <section>
        <span class="eyebrow">FORTE / GÖREV YÖNETİMİ</span>
        <h1>Bugün neyi<br><em>tamamlayacaksın?</em></h1>
        <p>Görevlerini planla, önceliklerini belirle ve ilerlemeni tek yerde takip et.</p>
        <div class="preview" aria-hidden="true">
          <div><i class="pi pi-check-circle"></i> Haftayı planla <span>✓</span></div>
          <div><i class="pi pi-clock"></i> Sunumu hazırla <b></b></div>
          <div><i class="pi pi-circle"></i> Ekip notlarını paylaş</div>
        </div>
      </section>
      <mat-card class="login-card">
        <mat-card-title class="login-title">Tekrar hoş geldin</mat-card-title>
        <p>Devam etmek için giriş yap.</p>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="login-form">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Kullanıcı Adı veya E-posta</mat-label>
              <input matInput formControlName="usernameOrEmail" type="text" autocomplete="username" required />
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Şifre</mat-label>
              <input matInput [type]="passwordVisible() ? 'text' : 'password'" formControlName="password" autocomplete="current-password" required />
              <button mat-icon-button matSuffix type="button" (click)="togglePassword()" [attr.aria-label]="passwordVisible() ? 'Şifreyi gizle' : 'Şifreyi göster'" [disabled]="loading()">
                <mat-icon>{{ passwordVisible() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </mat-form-field>

            <button class="submit-btn" mat-raised-button color="primary" type="submit" [disabled]="form.invalid || loading()">
              @if (loading()) {
                <mat-progress-spinner diameter="18" mode="indeterminate"></mat-progress-spinner>
              } @else {
                <mat-icon>login</mat-icon>
              }
              <span>{{ loading() ? 'Giriş yapılıyor...' : 'Giriş Yap' }}</span>
            </button>

            @if (error()) {
              <div class="error-message" role="alert">
                <mat-icon>error</mat-icon>
                {{ error() }}
              </div>
            }
          </form>
          <footer>Hesabın yok mu? <a routerLink="/register">Hesap oluştur</a></footer>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-wrapper{display:grid;grid-template-columns:1.15fr 1fr;gap:8%;align-items:center;max-width:1020px;margin:clamp(24px,9vh,110px) auto}
    .eyebrow{font-size:12px;letter-spacing:2px;font-weight:700;color:var(--brand)}
    h1{font-size:clamp(34px,4vw,54px);line-height:1.08;letter-spacing:-.05em;margin:22px 0}
    em,a{color:var(--brand);font-style:normal}
    p,footer{color:var(--muted);line-height:1.6}
    section p{max-width:365px;font-size:18px}
    .preview{max-width:360px;margin-top:30px}
    .preview div{display:flex;align-items:center;gap:14px;border:1px solid var(--line);border-radius:14px;padding:17px;background:var(--paper);margin:9px 0;font-weight:500}
    .preview div:nth-child(2){transform:translateX(26px);box-shadow:0 10px 24px #25308a14;color:var(--brand)}
    .preview div:first-child{color:#159674}
    b,span{margin-left:auto}
    b{height:6px;border-radius:8px;width:25%;background:linear-gradient(to right,#6862e3 65%,var(--tint) 65%)}
    .login-card{padding:clamp(22px,3vw,42px)}
    .login-title{font-size:26px;font-weight:600;letter-spacing:-.6px}
    mat-card-content{padding:12px 0 0!important}
    .login-form{display:grid;gap:5px}
    .submit-btn{min-height:48px}
    footer{text-align:center;margin-top:22px;font-size:14px}
    .error-message{color:#d24452;padding-top:10px}
    @media(max-width:800px){section{display:none}.login-wrapper{display:block;max-width:440px;margin:4vh auto}}
  `]
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly passwordVisible = signal(false);

  form = this.fb.nonNullable.group({
    usernameOrEmail: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  togglePassword(): void {
    this.passwordVisible.update(v => !v);
  }

  submit(): void {
    if (this.loading() || this.form.invalid) return;
    
    this.loading.set(true);
    this.error.set(null);
    
    const formValue = this.form.getRawValue();
    const loginDto: LoginDto = {
      usernameOrEmail: formValue.usernameOrEmail,
      password: formValue.password
    };

    this.authService.login(loginDto).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.notificationService.showSuccess(
          'Başarıyla giriş yaptınız!',
          'Tamam',
          3000
        );
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.loading.set(false);
        const errorMessage = error?.error?.message || 
                           error?.error?.title || 
                           'Giriş yapılırken bir hata oluştu. Lütfen bilgilerinizi kontrol edin.';
        this.error.set(errorMessage);
        console.error('Login error:', error);
      }
    });
  }
}
