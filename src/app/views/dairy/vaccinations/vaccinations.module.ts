import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import { DatePickerModule } from '@syncfusion/ej2-angular-calendars';
import { DropDownListModule } from '@syncfusion/ej2-angular-dropdowns';
import { GridAllModule } from '@syncfusion/ej2-angular-grids';
import { TextBoxModule } from '@syncfusion/ej2-angular-inputs';
import { ToolbarModule } from '@syncfusion/ej2-angular-navigations';
import { VaccinationsComponent } from './vaccinations.component';

const routes: Routes = [{ path: '', component: VaccinationsComponent }];

@NgModule({
  declarations: [VaccinationsComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    GridAllModule,
    ToolbarModule,
    TextBoxModule,
    DropDownListModule,
    DatePickerModule,
    ButtonModule,
  ],
})
export class VaccinationsModule {}
