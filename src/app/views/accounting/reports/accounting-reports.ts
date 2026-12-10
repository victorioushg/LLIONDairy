import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ClickEventArgs } from '@syncfusion/ej2-angular-navigations';
import {
  ExcelExportService,
  GridComponent,
  PdfExportService,
} from '@syncfusion/ej2-angular-grids';
import { ColumnModel } from '@syncfusion/ej2-grids';
import { Subject, combineLatest, takeUntil } from 'rxjs';
import { withToolbarTitle, GridToolbarItem } from '@shared/utils/grid-toolbar';
import { applyGridHeightAboveFooter } from '@shared/utils/layout';
import { AccountsService } from '@views/accounting/accounts/accounts.service';
import { JournalEntryService } from '@views/accounting/journals/journal-entry.service';
import { IAccount } from '@views/accounting/accounts/account';
import { IJournalEntry } from '@views/accounting/journals/journal-entry';
import {
  ACCOUNTING_REPORTS,
  AccountingReportDefinition,
  ReportFilterKind,
  ReportFilterState,
  buildAnalyticalLedgerRows,
  buildBalanceSheetRows,
  buildDayBookRows,
  buildIncomeStatementRows,
  buildJournalEntryRows,
  buildPostingRuleRows,
  buildTrialBalanceRows,
  emptyReportFilters,
} from './accounting-report';

@Component({
  selector: 'llion-content',
  templateUrl: './accounting-reports.html',
  styleUrls: ['./accounting-reports.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ExcelExportService, PdfExportService],
  standalone: false,
})
export class AccountingReportsComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('grid') grid?: GridComponent;

  readonly stripToolbar = withToolbarTitle([], 'contabilidad - reportes');
  readonly reports = ACCOUNTING_REPORTS;
  readonly reportFields = { text: 'text', value: 'id' };
  readonly optionFields = { text: 'text', value: 'value' };
  readonly levels = [1, 2, 3, 4, 5, 6].map((level) => ({
    text: String(level),
    value: level,
  }));
  readonly resultOptions = [
    { text: 'cuentas de resultado', value: 'result' },
  ];

  toolbar: GridToolbarItem[] = [
    {
      text: 'Excel',
      tooltipText: 'Exportar Excel',
      prefixIcon: 'e-excelexport',
      id: 'excelExport',
    },
    {
      text: 'PDF',
      tooltipText: 'Exportar PDF',
      prefixIcon: 'e-pdfexport',
      id: 'pdfExport',
    },
  ];

  selectedReportId: string | null = null;
  filters: ReportFilterState = emptyReportFilters();
  columns: ColumnModel[] = [];
  rows: Record<string, unknown>[] = [];
  gridToken = 0;
  screenHeight = 320;

  private accounts: IAccount[] = [];
  private journals: IJournalEntry[] = [];
  private readonly destroy$ = new Subject<void>();

  constructor(
    private accountsService: AccountsService,
    private journalEntryService: JournalEntryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    combineLatest([
      this.accountsService.accounts$,
      this.journalEntryService.journalEntries$,
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([accounts, journals]) => {
        this.accounts = accounts ?? [];
        this.journals = journals ?? [];
        if (this.selectedReportId) {
          this.emitReport(false);
        }
        this.cdr.markForCheck();
      });
  }

  ngAfterViewInit(): void {
    this.updateGridHeight();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get selectedReport(): AccountingReportDefinition | null {
    return (
      this.reports.find((report) => report.id === this.selectedReportId) ??
      null
    );
  }

  shows(kind: ReportFilterKind): boolean {
    return !!this.selectedReport?.filters.includes(kind);
  }

  get codeFromPlaceholder(): string {
    if (this.selectedReportId === 'journal-entries') {
      return 'asiento desde';
    }
    if (this.selectedReportId === 'posting-rules') {
      return 'regla desde';
    }
    return 'cuenta desde';
  }

  get codeToPlaceholder(): string {
    if (this.selectedReportId === 'journal-entries') {
      return 'asiento hasta';
    }
    if (this.selectedReportId === 'posting-rules') {
      return 'regla hasta';
    }
    return 'cuenta hasta';
  }

  onReportChange(value: string | null): void {
    this.selectedReportId = value || null;
    this.filters = emptyReportFilters();
    this.emitReport(true);
  }

  onFiltersChanged(): void {
    this.emitReport(false);
  }

  onGridCreated(): void {
    this.updateGridHeight();
  }

  onToolbarClick(args: ClickEventArgs): void {
    const id = String(args.item?.id ?? '');
    if (!this.grid || !this.selectedReport) {
      args.cancel = true;
      return;
    }
    const fileName = this.exportFileName();
    if (id === 'excelExport' || id.endsWith('_excelexport')) {
      args.cancel = true;
      this.grid.excelExport({ fileName: `${fileName}.xlsx` });
      return;
    }
    if (id === 'pdfExport' || id.endsWith('_pdfexport')) {
      args.cancel = true;
      this.grid.pdfExport({
        fileName: `${fileName}.pdf`,
        pageOrientation: 'Landscape',
      });
    }
  }

  private emitReport(recreateGrid: boolean): void {
    const report = this.selectedReport;
    if (!report) {
      this.columns = [];
      this.rows = [];
      this.gridToken = 0;
      this.cdr.markForCheck();
      return;
    }
    this.columns = report.columns.map((column) => ({ ...column }));
    this.rows = this.rowsFor(report.id);
    if (recreateGrid) {
      this.gridToken += 1;
    }
    this.cdr.markForCheck();
    setTimeout(() => this.updateGridHeight());
  }

  private rowsFor(reportId: string): Record<string, unknown>[] {
    if (reportId === 'journal-entries') {
      return buildJournalEntryRows(this.journals, this.filters);
    }
    if (reportId === 'analytical-ledger') {
      return buildAnalyticalLedgerRows(this.journals, this.filters);
    }
    if (reportId === 'trial-balance') {
      return buildTrialBalanceRows(this.accounts, this.journals, this.filters);
    }
    if (reportId === 'day-book') {
      return buildDayBookRows(this.accounts, this.journals, this.filters);
    }
    if (reportId === 'balance-sheet') {
      return buildBalanceSheetRows(this.accounts, this.filters);
    }
    if (reportId === 'income-statement') {
      return buildIncomeStatementRows(this.accounts, this.filters);
    }
    if (reportId === 'posting-rules') {
      return buildPostingRuleRows();
    }
    return [];
  }

  private exportFileName(): string {
    const name = (this.selectedReport?.text ?? 'reporte')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-');
    return name || 'reporte';
  }

  private updateGridHeight(): void {
    this.screenHeight = applyGridHeightAboveFooter(this.grid, 200, 80);
    this.cdr.markForCheck();
  }
}
