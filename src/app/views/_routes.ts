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
        path: 'dairy/coming-soon',
        loadChildren: () =>
          import('@views/dairy/coming-soon/coming-soon.module').then(
            (m) => m.ComingSoonModule
          ),
      },
    ],
  },
];
