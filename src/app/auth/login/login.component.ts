import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { enableRipple } from '@syncfusion/ej2-base';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import { ApplicationService } from '@shared/services/applicattionService';
import { environment } from '@environments/environment';
import { User } from '@shared/models/User';
import { DairyRole, IUserContext } from '@shared/models/farm';

interface LoginResponse extends IUserContext {
  token: string;
  expires: string;
  user: {
    userId: number;
    userName: string;
    fullName: string;
    role: DairyRole;
  };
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
  showPassword = false;
  readonly faEye = faEye;
  readonly faEyeSlash = faEyeSlash;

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
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  goToChangePassword(): void {
    this.router.navigate(['/change-password']);
  }

  onLogin(): void {
    if (this.loginForm.invalid) {
      this.invalidLogin = true;
      this.toast.showMyToast('Indique usuario y contraseña.', toastType.error);
      return;
    }

    const username = String(this.loginForm.get('username')?.value ?? '').trim();
    const password = String(this.loginForm.get('password')?.value ?? '');

    this.http
      .post<LoginResponse>(`${environment.API_URL}Auth/login`, {
        userName: username,
        password,
      })
      .subscribe({
        next: (response) => this.startSession(response),
        error: (err: HttpErrorResponse) => {
          this.invalidLogin = true;
          const message =
            err.status === 401
              ? err.error?.message || 'Usuario o contraseña inválidos.'
              : `No se pudo conectar a LLIONDairyAPI (${err.status || 'sin respuesta'}). ¿Está corriendo en ${environment.API_URL}?`;
          this.loginError = message;
          this.toast.showMyToast(message, toastType.error);
        },
      });
  }

  private startSession(response: LoginResponse): void {
    const { user, token } = response;
    const organizations = response.organizations ?? [];
    const farms = response.farms ?? [];
    const workingFarm =
      farms.find((f) => f.farmId === response.defaultFarmId) ?? farms[0] ?? null;
    const workingOrganization =
      organizations.find(
        (o) => o.organizationId === (workingFarm?.organizationId ?? response.defaultOrganizationId)
      ) ?? organizations[0] ?? null;

    localStorage.setItem('jwt', token);

    const currentUser: User = {
      username: user.userName,
      password: '',
      token,
      userId: user.userId,
      fullName: user.fullName,
      role: user.role,
      organizations,
      farms,
      defaultOrganizationId: response.defaultOrganizationId,
      defaultFarmId: response.defaultFarmId,
      workingOrganizationId: workingOrganization?.organizationId,
      workingOrganizationName: workingOrganization?.name,
      workingFarmId: workingFarm?.farmId,
      sessionId: 1,
      machineName: 'dairy-web',
    };

    localStorage.setItem('currentLlionUser', JSON.stringify(currentUser));

    this.applicationService.setAvailableContext(organizations, farms);
    this.applicationService.setWorkingContext(workingOrganization, workingFarm);
    this.applicationService.setWorkingSession(1, 'dairy-web', 0, '');

    this.invalidLogin = false;
    this.loginError = '';
    this.toast.showMyToast(`Bienvenido, ${user.fullName}`, toastType.success);
    this.router.navigate(['/']);
  }
}
