import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DropDownListModule } from '@syncfusion/ej2-angular-dropdowns';
import { GridAllModule } from '@syncfusion/ej2-angular-grids';
import { TextBoxModule } from '@syncfusion/ej2-angular-inputs';
import { ToolbarModule } from '@syncfusion/ej2-angular-navigations';
import { routes } from './_routes';
import { ModuleParametersComponent } from './module-parameters';

@NgModule({
  declarations: [ModuleParametersComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    ToolbarModule,
    DropDownListModule,
    TextBoxModule,
    GridAllModule,
  ],
})
export class ModuleParametersModule {}
