import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  CommandClickEventArgs,
  CommandModel,
  GridComponent,
  GridAllModule,
  RecordDoubleClickEventArgs,
  RowSelectEventArgs,
} from '@syncfusion/ej2-angular-grids';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import { DropDownListModule } from '@syncfusion/ej2-angular-dropdowns';
import {
  NumericTextBoxModule,
  TextBoxModule,
} from '@syncfusion/ej2-angular-inputs';
import { ToolbarModule } from '@syncfusion/ej2-angular-navigations';
import { BehaviorSubject, Observable } from 'rxjs';
import DairyToolbar from '@assets/json/dairy-toolbar.json';
import { withToolbarTitle } from '@shared/utils/grid-toolbar';
import { contentGridHeight } from '@shared/utils/layout';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import { ClickEventArgs } from '@syncfusion/ej2-angular-navigations';
import { IPasture } from './pasture.model';
import { PastureService } from './pasture.service';
import { ISector } from '../sectors/sector.model';

@Component({
  selector: 'llion-dairy-pastures',
  templateUrl: './pastures.component.html',
  styleUrls: ['../shared/dairy-crud.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    GridAllModule,
    ToolbarModule,
    TextBoxModule,
    NumericTextBoxModule,
    DropDownListModule,
    ButtonModule,
  ],
})
export class PasturesComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  @Input() set organizationId(value: number | null | undefined) {
    this.organizationId$.next(Number(value) || 0);
  }
  @Input() set farmId(value: number | null | undefined) {
    this.farmId$.next(Number(value) || 0);
    if (this.form) {
      this.resetForm(false);
    }
  }
  @Input() gridHeight: number | null = null;

  private readonly organizationId$ = new BehaviorSubject<number>(0);
  private readonly farmId$ = new BehaviorSubject<number>(0);

  pastures$!: Observable<IPasture[]>;
  sectors$!: Observable<ISector[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Potreros');
  screenHeight = contentGridHeight();
  selected: IPasture | null = null;
  formEnabled = false;
  sectorFields = { text: 'name', value: 'sectorId' };

  constructor(
    private fb: FormBuilder,
    private pastureService: PastureService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.commands = [
      {
        type: 'Delete',
        buttonOption: { cssClass: 'e-btn', iconCss: 'e-trash e-icons' },
      },
    ];
    this.form = this.fb.group({
      pastureId: [0],
      sectorId: [null, Validators.required],
      code: [''],
      name: ['', Validators.required],
      areaHa: [null],
      capacity: [null],
      isFictitious: [false],
      notes: [''],
    });
    this.pastures$ = this.pastureService.list$(this.organizationId$, this.farmId$);
    this.sectors$ = this.pastureService.sectors$(this.organizationId$, this.farmId$);
    this.setFormEnabled(false);
    this.resetForm(false);
  }

  onToolbarClick(args: ClickEventArgs): void {
    const id = this.toolbarItemId(args);
    if (id === 'add') {
      this.startCreate();
      args.cancel = true;
    } else if (id === 'edit') {
      this.startEdit();
      args.cancel = true;
    }
  }

  onRowSelected(args: RowSelectEventArgs): void {
    const row = args.data as IPasture;
    if (!row?.pastureId) {
      return;
    }
    this.selected = row;
    this.form.patchValue(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as IPasture | null;
    if (row?.pastureId) {
      this.selected = row;
      this.form.patchValue(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IPasture;
    if (args.commandColumn?.type === 'Delete' && row?.pastureId) {
      this.pastureService.delete(row.pastureId).subscribe();
      this.resetForm(false);
    }
  }

  save(): void {
    if (!this.formEnabled) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const farmId = this.farmId$.value;
    if (farmId <= 0) {
      this.toastService.showMyToast('Seleccione una finca.', toastType.error);
      return;
    }
    const organizationId = this.organizationId$.value;
    const payload: IPasture = {
      ...this.form.getRawValue(),
      organizationId,
      farmId,
    };
    this.pastureService.save(payload).subscribe(() => this.resetForm(false));
  }

  cancelEdit(): void {
    if (this.selected?.pastureId) {
      this.form.patchValue(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  private startCreate(): void {
    if (this.farmId$.value <= 0) {
      this.toastService.showMyToast('Seleccione una finca.', toastType.error);
      return;
    }
    this.selected = null;
    this.form.reset({
      pastureId: 0,
      sectorId: null,
      code: '',
      name: '',
      areaHa: null,
      capacity: null,
      isFictitious: false,
      notes: '',
    });
    this.grid?.clearSelection();
    this.setFormEnabled(true);
  }

  private startEdit(): void {
    if (!this.selected?.pastureId) {
      this.toastService.showMyToast(
        'Seleccione un registro para editar.',
        toastType.error
      );
      return;
    }
    this.setFormEnabled(true);
  }

  private resetForm(enable: boolean): void {
    this.selected = null;
    this.form.reset({
      pastureId: 0,
      sectorId: null,
      code: '',
      name: '',
      areaHa: null,
      capacity: null,
      isFictitious: false,
      notes: '',
    });
    this.grid?.clearSelection();
    this.setFormEnabled(enable);
  }

  private setFormEnabled(enabled: boolean): void {
    this.formEnabled = enabled;
    if (enabled) {
      this.form.enable({ emitEvent: false });
    } else {
      this.form.disable({ emitEvent: false });
    }
    this.cdr.markForCheck();
  }

  private toolbarItemId(args: ClickEventArgs): string {
    if (args.item?.id) {
      return String(args.item.id).split('_').pop() ?? '';
    }
    const target = args.originalEvent?.target as HTMLElement | undefined;
    return (
      target?.closest('button')?.id.split('_').pop() ||
      target?.id.split('_').pop() ||
      ''
    );
  }
}
