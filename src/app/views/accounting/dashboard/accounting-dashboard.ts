import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Observable, combineLatest, map } from 'rxjs';
import { AccountsService } from '@views/accounting/accounts/accounts.service';
import {
  ACCOUNTING_COLORS,
  DashboardView,
  buildDashboard,
  labelsOf,
  valuesOf,
} from '@views/accounting/accounting-stats';
import { ChartSeries } from '@views/accounting/charts/bar-chart';
import { JournalEntryService } from '@views/accounting/journals/journal-entry.service';

@Component({
  selector: 'llion-accounting-dashboard',
  templateUrl: './accounting-dashboard.html',
  styleUrls: ['./accounting-dashboard.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class AccountingDashboardComponent {
  readonly colors = ACCOUNTING_COLORS;
  readonly vm$: Observable<DashboardView>;

  constructor(
    private accountsService: AccountsService,
    private journalEntryService: JournalEntryService
  ) {
    this.vm$ = combineLatest([
      this.accountsService.accounts$,
      this.journalEntryService.journalEntries$,
    ]).pipe(map(([accounts, journals]) => buildDashboard(accounts, journals)));
  }

  labelsOf = labelsOf;
  valuesOf = valuesOf;

  singleSeries(name: string, color: string, values: number[]): ChartSeries[] {
    return [{ name, color, values }];
  }
}
