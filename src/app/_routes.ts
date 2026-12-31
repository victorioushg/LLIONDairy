import { AuthGuard } from '@auth/guard/auth.guard';
import { ChangePasswordComponent } from '@auth/change-password/change-password.component';
import { LoginComponent } from '@auth/login/login.component';
import { Routes } from '@angular/router';

export const ROUTES: Routes = [
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'change-password',
    component: ChangePasswordComponent,
  },
  {
    path: 'change-password/confirm',
    component: ChangePasswordComponent,
  },
  {
    path: '',
    loadChildren: () =>
      import('@views/views.module').then((m) => m.ViewsModule),
    canActivate: [AuthGuard],
  },
  {
    path: '**',
    component: LoginComponent,
  },
];
