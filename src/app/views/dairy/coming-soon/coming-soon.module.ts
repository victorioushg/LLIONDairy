import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ComingSoonComponent } from './coming-soon';

const routes: Routes = [{ path: '', component: ComingSoonComponent }];

@NgModule({
  declarations: [ComingSoonComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class ComingSoonModule {}
