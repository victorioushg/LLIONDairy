import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { ButtonModule, CheckBoxModule } from '@syncfusion/ej2-angular-buttons';
import { DatePickerModule } from '@syncfusion/ej2-angular-calendars';
import { DropDownListModule } from '@syncfusion/ej2-angular-dropdowns';
import { GridAllModule } from '@syncfusion/ej2-angular-grids';
import {
  NumericTextBoxModule,
  TextBoxModule,
} from '@syncfusion/ej2-angular-inputs';
import { TabModule, ToolbarModule } from '@syncfusion/ej2-angular-navigations';
import { AnimalsComponent } from './animals.component';
import { VaccinationsComponent } from '../vaccinations/vaccinations.component';
import { WeightsComponent } from '../weights/weights.component';
import { MilkComponent } from '../milk/milk.component';
import { RelocationsComponent } from '../relocations/relocations.component';
import { SalesComponent } from '../sales/sales.component';
import { DeathsComponent } from '../deaths/deaths.component';

const routes: Routes = [{ path: '', component: AnimalsComponent }];

@NgModule({
  declarations: [AnimalsComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    GridAllModule,
    ToolbarModule,
    TabModule,
    TextBoxModule,
    NumericTextBoxModule,
    DropDownListModule,
    DatePickerModule,
    ButtonModule,
    CheckBoxModule,
    VaccinationsComponent,
    WeightsComponent,
    MilkComponent,
    RelocationsComponent,
    SalesComponent,
    DeathsComponent,
  ],
})
export class AnimalsModule {}
