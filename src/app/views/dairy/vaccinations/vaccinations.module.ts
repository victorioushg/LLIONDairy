import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VaccinationsComponent } from './vaccinations.component';

const routes: Routes = [{ path: '', component: VaccinationsComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class VaccinationsModule {}
