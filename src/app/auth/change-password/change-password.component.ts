import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { environment } from '@environments/environment';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import { IApiResponse } from '@shared/models/api-response';

@Component({
  selector: 'llion-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['../login/login.component.scss', './change-password.component.scss'],
  standalone: false,
})
export class ChangePasswordComponent implements OnInit {
  step: 'email' | 'passwords' = 'email';
  email = '';
  error = '';
  emailForm!: FormGroup;
  passwordForm!: FormGroup;
  showOld = false;
  showNew = false;
  showConfirm = false;
  readonly faEye = faEye;
  readonly faEyeSlash = faEyeSlash;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    });

    const email = String(this.route.snapshot.queryParamMap.get('email') ?? '').trim();
    if (this.route.snapshot.routeConfig?.path === 'change-password/confirm') {
      if (!email) {
        this.router.navigate(['/change-password']);
        return;
      }
      this.email = email;
      this.step = 'passwords';
    }
  }

  continueWithEmail(): void {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      this.error = 'Indique un email válido.';
      this.toast.showMyToast(this.error, toastType.error);
      return;
    }

    const email = String(this.emailForm.get('email')?.value ?? '').trim();
    this.http
      .post<IApiResponse<{ userId: number; email: string }>>(
        `${environment.API_URL}Auth/email`,
        { email }
      )
      .subscribe({
        next: () => {
          this.error = '';
          this.router.navigate(['/change-password/confirm'], {
            queryParams: { email },
          });
        },
        error: (err: HttpErrorResponse) => this.showError(err),
      });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      this.error = 'Indique la contraseña actual y la nueva (mínimo 8 caracteres).';
      this.toast.showMyToast(this.error, toastType.error);
      return;
    }

    const { currentPassword, newPassword, confirmPassword } =
      this.passwordForm.getRawValue();
    if (newPassword !== confirmPassword) {
      this.error = 'La confirmación no coincide con la nueva contraseña.';
      this.toast.showMyToast(this.error, toastType.error);
      return;
    }

    this.http
      .post<IApiResponse<number>>(`${environment.API_URL}Auth/password-by-email`, {
        email: this.email,
        currentPassword,
        newPassword,
      })
      .subscribe({
        next: () => {
          this.toast.showMyToast(
            'Contraseña actualizada. Inicie sesión con la nueva contraseña.',
            toastType.success
          );
          this.router.navigate(['/login']);
        },
        error: (err: HttpErrorResponse) => this.showError(err),
      });
  }

  backToLogin(): void {
    this.router.navigate(['/login']);
  }

  backToEmail(): void {
    this.router.navigate(['/change-password']);
  }

  private showError(err: HttpErrorResponse): void {
    const message =
      err.error?.message ||
      (err.status
        ? `No se pudo conectar a LLIONDairyAPI (${err.status}).`
        : 'No se pudo conectar a LLIONDairyAPI.');
    this.error = message;
    this.toast.showMyToast(message, toastType.error);
  }
}
