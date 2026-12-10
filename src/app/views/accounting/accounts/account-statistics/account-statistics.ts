import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  ACCOUNTING_COLORS,
  AccountYearStats,
  accountYearStats,
  fiscalYears,
} from '@views/accounting/accounting-stats';
import { ChartSeries } from '@views/accounting/charts/bar-chart';
import { IAccountMonthlyBalance } from '../account';
import { AccountsService } from '../accounts.service';

@Component({
  selector: 'llion-account-statistics',
  templateUrl: './account-statistics.html',
  styleUrls: ['./account-statistics.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class AccountStatisticsComponent implements OnInit, OnDestroy {
  readonly colors = ACCOUNTING_COLORS;

  years: number[] = [];
  selectedYear = 0;
  stats: AccountYearStats | null = null;
  accountLabel = '';
  gridEnabled = false;

  private rows: IAccountMonthlyBalance[] = [];
  private readonly destroy$ = new Subject<void>();

  constructor(
    private accountsService: AccountsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.accountsService.accountContextIdAction$
      .pipe(takeUntil(this.destroy$))
      .subscribe((accountId) => {
        this.gridEnabled = (accountId ?? 0) > 0;
        if (!this.gridEnabled) {
          this.accountLabel = '';
        }
        this.cdr.markForCheck();
      });

    this.accountsService.accountSelected$
      .pipe(takeUntil(this.destroy$))
      .subscribe((account) => {
        if (!account?.accountId) {
          this.accountLabel = '';
        } else {
          this.accountLabel = [account.code, account.name]
            .filter((part) => !!part?.trim())
            .join(' ');
        }
        this.cdr.markForCheck();
      });

    this.accountsService.accountMonthlyBalances$
      .pipe(takeUntil(this.destroy$))
      .subscribe((rows) => {
        this.rows = rows ?? [];
        this.years = fiscalYears(this.rows);
        if (!this.years.includes(this.selectedYear)) {
          this.selectedYear = this.years[0] ?? 0;
        }
        this.refreshStats();
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  selectYear(year: number): void {
    this.selectedYear = year;
    this.refreshStats();
    this.cdr.markForCheck();
  }

  series(): ChartSeries[] {
    return [
      {
        name: 'débitos',
        color: this.colors.debit,
        values: this.stats?.debitValues ?? [],
      },
      {
        name: 'créditos',
        color: this.colors.credit,
        values: this.stats?.creditValues ?? [],
      },
    ];
  }

  balanceLine(): ChartSeries {
    return {
      name: 'saldo',
      color: this.colors.balance,
      values: this.stats?.balanceValues ?? [],
    };
  }

  private refreshStats(): void {
    if (!this.selectedYear) {
      this.stats = null;
      return;
    }
    const stats = accountYearStats(this.rows, this.selectedYear);
    this.stats = stats.labels.length ? stats : null;
  }
}
