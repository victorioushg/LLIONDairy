import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import { DatePickerModule } from '@syncfusion/ej2-angular-calendars';
import { DropDownListModule } from '@syncfusion/ej2-angular-dropdowns';
import { GridAllModule } from '@syncfusion/ej2-angular-grids';
import {
  NumericTextBoxModule,
  TextBoxModule,
} from '@syncfusion/ej2-angular-inputs';
import { ToolbarModule } from '@syncfusion/ej2-angular-navigations';
import { PalpationsComponent } from './palpations.component';

const routes: Routes = [{ path: '', component: PalpationsComponent }];

@NgModule({
  declarations: [PalpationsComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    GridAllModule,
    ToolbarModule,
    TextBoxModule,
    NumericTextBoxModule,
    DropDownListModule,
    DatePickerModule,
    ButtonModule,
  ],
})
export class PalpationsModule {}
