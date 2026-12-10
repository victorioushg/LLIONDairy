import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ClickEventArgs } from '@syncfusion/ej2-angular-navigations';
import {
  ExcelExportService,
  GridComponent,
  PdfExportService,
} from '@syncfusion/ej2-angular-grids';
import { ColumnModel } from '@syncfusion/ej2-grids';
import { Subject, takeUntil } from 'rxjs';
import { withToolbarTitle, GridToolbarItem } from '@shared/utils/grid-toolbar';
import { applyGridHeightAboveFooter } from '@shared/utils/layout';
import { getModuleReportsCatalog } from './module-reports.catalog';
import {
  ModuleReportDefinition,
  ModuleReportFilterKind,
  ModuleReportFilterState,
  emptyModuleReportFilters,
} from './module-report.model';

@Component({
  selector: 'llion-content',
  templateUrl: './module-reports.html',
  styleUrls: ['./module-reports.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ExcelExportService, PdfExportService],
  standalone: false,
})
export class ModuleReportsComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('grid') grid?: GridComponent;

  stripToolbar = withToolbarTitle([], 'reportes');
  reports: ModuleReportDefinition[] = [];
  readonly reportFields = { text: 'text', value: 'id' };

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
  filters: ModuleReportFilterState = emptyModuleReportFilters();
  columns: ColumnModel[] = [];
  rows: Record<string, unknown>[] = [];
  gridToken = 0;
  screenHeight = 320;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const catalog = getModuleReportsCatalog(params.get('module'));
      this.reports = catalog?.reports ?? [];
      this.stripToolbar = withToolbarTitle(
        [],
        catalog?.title ?? 'reportes'
      );
      this.selectedReportId = null;
      this.filters = emptyModuleReportFilters();
      this.columns = [];
      this.rows = [];
      this.gridToken = 0;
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

  get selectedReport(): ModuleReportDefinition | null {
    return (
      this.reports.find((report) => report.id === this.selectedReportId) ??
      null
    );
  }

  shows(kind: ModuleReportFilterKind): boolean {
    return !!this.selectedReport?.filters.includes(kind);
  }

  onReportChange(value: string | null): void {
    this.selectedReportId = value || null;
    this.filters = emptyModuleReportFilters();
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
    this.rows = [];
    if (recreateGrid) {
      this.gridToken += 1;
    }
    this.cdr.markForCheck();
    setTimeout(() => this.updateGridHeight());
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
