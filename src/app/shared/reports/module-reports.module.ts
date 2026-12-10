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
import { ModuleReportsComponent } from './module-reports';

@NgModule({
  declarations: [ModuleReportsComponent],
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
export class ModuleReportsModule {}
