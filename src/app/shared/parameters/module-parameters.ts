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
import { getModuleParametersCatalog } from './module-parameters.catalog';
import {
  ModuleParameterGroup,
  ModuleParameterItem,
} from './module-parameter.model';

@Component({
  selector: 'llion-content',
  templateUrl: './module-parameters.html',
  styleUrls: ['./module-parameters.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ExcelExportService, PdfExportService],
  standalone: false,
})
export class ModuleParametersComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('grid') grid?: GridComponent;

  stripToolbar = withToolbarTitle([], 'parámetros');
  groups: ModuleParameterGroup[] = [];
  readonly groupFields = { text: 'text', value: 'id' };
  readonly columns: ColumnModel[] = [
    { field: 'code', headerText: 'código', width: 140 },
    { field: 'description', headerText: 'descripción', width: 520 },
    { field: 'value', headerText: 'valor', width: 220 },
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

  selectedGroupId: string | null = null;
  search = '';
  rows: ModuleParameterItem[] = [];
  gridToken = 0;
  screenHeight = 320;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const catalog = getModuleParametersCatalog(params.get('module'));
      this.groups = catalog?.groups ?? [];
      this.stripToolbar = withToolbarTitle(
        [],
        catalog?.title ?? 'parámetros'
      );
      this.selectedGroupId = null;
      this.search = '';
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

  get selectedGroup(): ModuleParameterGroup | null {
    return (
      this.groups.find((group) => group.id === this.selectedGroupId) ?? null
    );
  }

  onGroupChange(value: string | null): void {
    this.selectedGroupId = value || null;
    this.search = '';
    this.emitRows(true);
  }

  onSearchChanged(): void {
    this.emitRows(false);
  }

  onGridCreated(): void {
    this.updateGridHeight();
  }

  onToolbarClick(args: ClickEventArgs): void {
    const id = String(args.item?.id ?? '');
    if (!this.grid || !this.selectedGroup) {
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

  private emitRows(recreateGrid: boolean): void {
    const group = this.selectedGroup;
    if (!group) {
      this.rows = [];
      this.gridToken = 0;
      this.cdr.markForCheck();
      return;
    }
    const query = this.search.trim().toLowerCase();
    this.rows = group.items.filter((item) => {
      if (!query) {
        return true;
      }
      return (
        item.description.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query)
      );
    });
    if (recreateGrid) {
      this.gridToken += 1;
    }
    this.cdr.markForCheck();
    setTimeout(() => this.updateGridHeight());
  }

  private exportFileName(): string {
    const name = (this.selectedGroup?.text ?? 'parametros')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-');
    return name || 'parametros';
  }

  private updateGridHeight(): void {
    this.screenHeight = applyGridHeightAboveFooter(this.grid, 200, 80);
    this.cdr.markForCheck();
  }
}
