import { CommonModule } from '@angular/common';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RouterModule } from '@angular/router';

// App Components
import { ViewsComponent } from '@views/views.component';
import { AccountingDashboardComponent } from '@views/accounting/dashboard/accounting-dashboard';
import { HomeComponent } from '@views/home/home';
import { AccountingChartsModule } from '@views/accounting/charts/charts.module';
import { ROUTES } from  '@views/_routes';

// Syncfusion
import {
  SidebarModule,
  TreeViewModule,
  MenuModule,
} from '@syncfusion/ej2-angular-navigations';

import { DropDownListModule } from '@syncfusion/ej2-angular-dropdowns';

// Fonts
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@NgModule({
  declarations: [ViewsComponent, HomeComponent, AccountingDashboardComponent],
  imports: [
    CommonModule,
    AccountingChartsModule,
    SidebarModule,
    TreeViewModule,
    RouterModule.forChild(ROUTES),
    // RouterModule.forRoot(ROUTES),
    FontAwesomeModule,
    MenuModule,
    DropDownListModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ViewsModule {}
