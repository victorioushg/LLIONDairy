import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MilkComponent } from './milk.component';

const routes: Routes = [{ path: '', component: MilkComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class MilkModule {}
