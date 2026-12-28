import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { enableRipple } from '@syncfusion/ej2-base';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import { ApplicationService } from '@shared/services/applicattionService';
import { environment } from '@environments/environment';
import { User } from '@shared/models/User';

interface DevTokenResponse {
  token: string;
  expires: string;
}

@Component({
  selector: 'llion-login',
  templateUrl: 'login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: false,
})
export class LoginComponent implements OnInit {
  invalidLogin = false;
  loginError = '';
  loginForm!: FormGroup;
  readonly requiresPassword = environment.production;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private http: HttpClient,
    private toast: ToastService,
    private applicationService: ApplicationService
  ) {
    enableRipple(true);
  }

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      username: [this.requiresPassword ? '' : 'dairy.dev', Validators.required],
      password: ['', this.requiresPassword ? Validators.required : null],
      organizationId: [environment.dairyOrganizationId, Validators.required],
    });
  }

  onLogin(): void {
    if (this.loginForm.invalid) {
      this.invalidLogin = true;
      this.toast.showMyToast(
        this.requiresPassword
          ? 'Indique usuario, contraseña y organización.'
          : 'Indique usuario y organización.',
        toastType.error
      );
      return;
    }

    const username = String(this.loginForm.get('username')?.value ?? '').trim();
    const organizationId = Number(
      this.loginForm.get('organizationId')?.value ?? 0
    );

    const request = this.requiresPassword
      ? this.http.post<DevTokenResponse>(`${environment.API_URL}Auth/login`, {
          username,
          password: String(this.loginForm.get('password')?.value ?? ''),
          organizationId,
        })
      : this.http.post<DevTokenResponse>(
          `${environment.API_URL}DevToken?userName=${encodeURIComponent(username)}`,
          {}
        );

    request.subscribe({
        next: (response) => {
          const token = response.token;
          localStorage.setItem('jwt', token);

          const currentUser: User = {
            username,
            password: '',
            token,
            userId: 1,
            organizations: [
              {
                organizationId,
                name: environment.dairyOrganizationName,
                defaultOrganization: true,
              },
            ],
            defaultOrganizationId: organizationId,
            defaultOrganizationName: environment.dairyOrganizationName,
            workingOrganizationId: organizationId,
            workingOrganizationName: environment.dairyOrganizationName,
            sessionId: 1,
            machineName: 'dairy-web',
          };

          localStorage.setItem('currentLlionUser', JSON.stringify(currentUser));
          localStorage.setItem('lastOrganizationId', String(organizationId));

          this.applicationService.setWorkingOrganization(
            organizationId,
            environment.dairyOrganizationName
          );
          this.applicationService.setWorkingSession(1, 'dairy-web', 0, '');

          this.invalidLogin = false;
          this.toast.showMyToast('Sesión Dairy iniciada', toastType.success);
          this.router.navigate(['/']);
        },
        error: (err: HttpErrorResponse) => {
          this.invalidLogin = true;
          if (err.status === 401 || err.status === 429) {
            this.toast.showMyToast(
              err.status === 401
                ? 'Usuario, contraseña u organización incorrectos.'
                : 'Demasiados intentos. Espere un minuto e intente de nuevo.',
              toastType.error
            );
            return;
          }
          this.toast.showMyToast(
            `No se pudo conectar a LLIONDairyAPI (${err.status || 'sin respuesta'}). ¿Está corriendo en ${environment.API_URL}?`,
            toastType.error
          );
        },
      });
  }
}
