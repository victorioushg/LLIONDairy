import { Routes } from '@angular/router';
import { HomeComponent } from '@views/home/home';
import { ViewsComponent } from '@views/views.component';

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
        path: 'dairy/sectors',
        loadChildren: () =>
          import('@views/dairy/sectors/sectors.module').then(
            (m) => m.SectorsModule
          ),
      },
      {
        path: 'dairy/pastures',
        loadChildren: () =>
          import('@views/dairy/pastures/pastures.module').then(
            (m) => m.PasturesModule
          ),
      },
      {
        path: 'dairy/lots',
        loadChildren: () =>
          import('@views/dairy/lots/lots.module').then((m) => m.LotsModule),
      },
      {
        path: 'dairy/breeds',
        loadChildren: () =>
          import('@views/dairy/breeds/breeds.module').then(
            (m) => m.BreedsModule
          ),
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
