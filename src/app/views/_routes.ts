import { Routes } from '@angular/router';
import { HomeComponent } from '@views/home/home';
import { ViewsComponent } from '@views/views.component';
import { AdminGuard } from '@auth/guard/admin.guard';

export const ROUTES: Routes = [
  {
    path: '',
    component: ViewsComponent,
    children: [
      {
        path: '',
        component: HomeComponent,
      },
      {
        path: 'control/company',
        canActivate: [AdminGuard],
        loadComponent: () =>
          import('@views/control/company/company.component').then(
            (m) => m.CompanyComponent
          ),
      },
      {
        path: 'control/users',
        canActivate: [AdminGuard],
        loadComponent: () =>
          import('@views/control/users/users.component').then(
            (m) => m.UsersComponent
          ),
      },
      {
        path: 'account',
        loadComponent: () =>
          import('@views/account/account.component').then(
            (m) => m.AccountComponent
          ),
      },
      {
        path: 'dairy/sectors',
        redirectTo: 'control/company',
        pathMatch: 'full',
      },
      {
        path: 'dairy/pastures',
        redirectTo: 'control/company',
        pathMatch: 'full',
      },
      {
        path: 'dairy/lots',
        redirectTo: 'control/company',
        pathMatch: 'full',
      },
      {
        path: 'dairy/breeds',
        redirectTo: 'control/company',
        pathMatch: 'full',
      },
      {
        path: 'dairy/animals',
        loadChildren: () =>
          import('@views/dairy/animals/animals.module').then(
            (m) => m.AnimalsModule
          ),
      },
      {
        path: 'dairy/services',
        redirectTo: 'dairy/animals',
        pathMatch: 'full',
      },
      {
        path: 'dairy/palpations',
        redirectTo: 'dairy/animals',
        pathMatch: 'full',
      },
      {
        path: 'dairy/births',
        redirectTo: 'dairy/animals',
        pathMatch: 'full',
      },
      {
        path: 'dairy/vaccines',
        loadChildren: () =>
          import('@views/dairy/vaccines/vaccines.module').then(
            (m) => m.VaccinesModule
          ),
      },
      {
        path: 'dairy/vaccinations',
        loadChildren: () =>
          import('@views/dairy/vaccinations/vaccinations.module').then(
            (m) => m.VaccinationsModule
          ),
      },
      {
        path: 'dairy/weights',
        loadChildren: () =>
          import('@views/dairy/weights/weights.module').then(
            (m) => m.WeightsModule
          ),
      },
      {
        path: 'dairy/milk',
        loadChildren: () =>
          import('@views/dairy/milk/milk.module').then((m) => m.MilkModule),
      },
      {
        path: 'dairy/relocations',
        loadChildren: () =>
          import('@views/dairy/relocations/relocations.module').then(
            (m) => m.RelocationsModule
          ),
      },
      {
        path: 'dairy/sales',
        loadChildren: () =>
          import('@views/dairy/sales/sales.module').then((m) => m.SalesModule),
      },
      {
        path: 'dairy/deaths',
        loadChildren: () =>
          import('@views/dairy/deaths/deaths.module').then(
            (m) => m.DeathsModule
          ),
      },
      {
        path: 'dairy/coming-soon',
        loadChildren: () =>
          import('@views/dairy/coming-soon/coming-soon.module').then(
            (m) => m.ComingSoonModule
          ),
      },
    ],
  },
];
