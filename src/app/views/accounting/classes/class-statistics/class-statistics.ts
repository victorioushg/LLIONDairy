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
  movementsToMonthlyBalances,
} from '@views/accounting/accounting-stats';
import { ChartSeries } from '@views/accounting/charts/bar-chart';
import { IAccountMonthlyBalance } from '@views/accounting/accounts/account';
import { ClassesService } from '../classes.service';

@Component({
  selector: 'llion-class-statistics',
  templateUrl: './class-statistics.html',
  styleUrls: ['./class-statistics.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ClassStatisticsComponent implements OnInit, OnDestroy {
  readonly colors = ACCOUNTING_COLORS;

  years: number[] = [];
  selectedYear = 0;
  stats: AccountYearStats | null = null;
  classLabel = '';
  gridEnabled = false;

  private rows: IAccountMonthlyBalance[] = [];
  private readonly destroy$ = new Subject<void>();

  constructor(
    private classesService: ClassesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.classesService.classContextIdAction$
      .pipe(takeUntil(this.destroy$))
      .subscribe((classId) => {
        this.gridEnabled = (classId ?? 0) > 0;
        if (!this.gridEnabled) {
          this.classLabel = '';
        }
        this.cdr.markForCheck();
      });

    this.classesService.classSelected$
      .pipe(takeUntil(this.destroy$))
      .subscribe((costCenter) => {
        if (!costCenter?.classId) {
          this.classLabel = '';
        } else {
          this.classLabel = (costCenter.fullName || costCenter.name || '').trim();
        }
        this.cdr.markForCheck();
      });

    this.classesService.classMovements$
      .pipe(takeUntil(this.destroy$))
      .subscribe((movements) => {
        this.rows = movementsToMonthlyBalances(movements);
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
