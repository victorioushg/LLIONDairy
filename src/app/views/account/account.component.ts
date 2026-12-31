import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import { TextBoxModule } from '@syncfusion/ej2-angular-inputs';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import { User } from '@shared/models/User';
import { ControlService } from '../control/control.service';
import { IAccountProfile } from '../control/control.models';

@Component({
  selector: 'llion-account',
  templateUrl: './account.component.html',
  styleUrls: ['../dairy/shared/dairy-crud.scss', './account.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TextBoxModule,
    ButtonModule,
    FontAwesomeModule,
  ],
})
export class AccountComponent implements OnInit {
  profileForm!: FormGroup;
  passwordForm!: FormGroup;
  profile: IAccountProfile | null = null;
  showCurrent = false;
  showNew = false;
  showConfirm = false;
  readonly faEye = faEye;
  readonly faEyeSlash = faEyeSlash;

  constructor(
    private fb: FormBuilder,
    private controlService: ControlService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  get roleName(): string {
    return Number(this.profile?.role) === 1 ? 'SystemAdmin' : 'Usuario';
  }

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      fullName: ['', Validators.required],
      email: [''],
      phone: [''],
      jobTitle: [''],
    });
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    });
    this.controlService.getMyProfile().subscribe((profile) => {
      this.profile = profile;
      this.profileForm.reset({
        fullName: profile.fullName ?? '',
        email: profile.email ?? '',
        phone: profile.phone ?? '',
        jobTitle: profile.jobTitle ?? '',
      });
      this.cdr.markForCheck();
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.toastService.showMyToast('Indique el nombre completo.', toastType.error);
      return;
    }
    const values = this.profileForm.getRawValue();
    this.controlService.updateMyProfile(values).subscribe((profile) => {
      this.profile = profile;
      this.syncSessionName(profile.fullName);
      this.cdr.markForCheck();
    });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      this.toastService.showMyToast(
        'Indique la contraseña actual y la nueva (mínimo 8 caracteres).',
        toastType.error
      );
      return;
    }
    const { currentPassword, newPassword, confirmPassword } =
      this.passwordForm.getRawValue();
    if (newPassword !== confirmPassword) {
      this.toastService.showMyToast(
        'La confirmación no coincide con la nueva contraseña.',
        toastType.error
      );
      return;
    }
    this.controlService
      .changeMyPassword(String(currentPassword), String(newPassword))
      .subscribe(() => {
        this.passwordForm.reset({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        this.showCurrent = false;
        this.showNew = false;
        this.showConfirm = false;
        this.cdr.markForCheck();
      });
  }

  private syncSessionName(fullName: string): void {
    try {
      const user = JSON.parse(
        localStorage.getItem('currentLlionUser') ?? 'null'
      ) as User | null;
      if (!user) {
        return;
      }
      user.fullName = fullName;
      localStorage.setItem('currentLlionUser', JSON.stringify(user));
    } catch {
      // la sesión se refresca en el próximo login
    }
  }
}
