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
import { getModuleProcessesCatalog } from './module-processes.catalog';
import {
  ModuleProcessDefinition,
  ModuleProcessFilterState,
  emptyModuleProcessFilters,
} from './module-process.model';

@Component({
  selector: 'llion-content',
  templateUrl: './module-processes.html',
  styleUrls: ['./module-processes.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ExcelExportService, PdfExportService],
  standalone: false,
})
export class ModuleProcessesComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('grid') grid?: GridComponent;

  stripToolbar = withToolbarTitle([], 'procesos');
  processes: ModuleProcessDefinition[] = [];
  readonly processFields = { text: 'text', value: 'id' };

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

  selectedProcessId: string | null = null;
  filters: ModuleProcessFilterState = emptyModuleProcessFilters();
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
      const catalog = getModuleProcessesCatalog(params.get('module'));
      this.processes = catalog?.processes ?? [];
      this.stripToolbar = withToolbarTitle(
        [],
        catalog?.title ?? 'procesos'
      );
      this.selectedProcessId = null;
      this.filters = emptyModuleProcessFilters();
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

  get selectedProcess(): ModuleProcessDefinition | null {
    return (
      this.processes.find((process) => process.id === this.selectedProcessId) ??
      null
    );
  }

  onProcessChange(value: string | null): void {
    this.selectedProcessId = value || null;
    this.filters = emptyModuleProcessFilters();
    this.emitProcess(true);
  }

  onFiltersChanged(): void {
    this.emitProcess(false);
  }

  onGridCreated(): void {
    this.updateGridHeight();
  }

  onToolbarClick(args: ClickEventArgs): void {
    const id = String(args.item?.id ?? '');
    if (!this.grid || !this.selectedProcess) {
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

  private emitProcess(recreateGrid: boolean): void {
    const process = this.selectedProcess;
    if (!process) {
      this.columns = [];
      this.rows = [];
      this.gridToken = 0;
      this.cdr.markForCheck();
      return;
    }
    this.columns = process.columns.map((column) => ({ ...column }));
    this.rows = [];
    if (recreateGrid) {
      this.gridToken += 1;
    }
    this.cdr.markForCheck();
    setTimeout(() => this.updateGridHeight());
  }

  private exportFileName(): string {
    const name = (this.selectedProcess?.text ?? 'proceso')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-');
    return name || 'proceso';
  }

  private updateGridHeight(): void {
    this.screenHeight = applyGridHeightAboveFooter(this.grid, 200, 80);
    this.cdr.markForCheck();
  }
}
