import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RelocationsComponent } from './relocations.component';

const routes: Routes = [{ path: '', component: RelocationsComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class RelocationsModule {}
