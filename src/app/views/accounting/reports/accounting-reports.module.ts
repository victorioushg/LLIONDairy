import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DatePickerModule } from '@syncfusion/ej2-angular-calendars';
import { DropDownListModule } from '@syncfusion/ej2-angular-dropdowns';
import { GridAllModule } from '@syncfusion/ej2-angular-grids';
import { TextBoxModule } from '@syncfusion/ej2-angular-inputs';
import { ToolbarModule } from '@syncfusion/ej2-angular-navigations';
import { routes } from './_routes';
import { AccountingReportsComponent } from './accounting-reports';

@NgModule({
  declarations: [AccountingReportsComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    ToolbarModule,
    DropDownListModule,
    DatePickerModule,
    TextBoxModule,
    GridAllModule,
  ],
})
export class AccountingReportsModule {}
