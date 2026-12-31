import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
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
  GridAllModule,
  GridComponent,
  RecordDoubleClickEventArgs,
  RowSelectEventArgs,
} from '@syncfusion/ej2-angular-grids';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import { DatePickerModule } from '@syncfusion/ej2-angular-calendars';
import { DropDownListModule } from '@syncfusion/ej2-angular-dropdowns';
import {
  NumericTextBoxModule,
  TextBoxModule,
} from '@syncfusion/ej2-angular-inputs';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import DairyToolbar from '@assets/json/dairy-toolbar.json';
import { withToolbarTitle } from '@shared/utils/grid-toolbar';
import { contentGridHeight } from '@shared/utils/layout';
import { ApplicationService } from '@shared/services/applicattionService';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import {
  ClickEventArgs,
  ToolbarModule,
} from '@syncfusion/ej2-angular-navigations';
import { ISale } from './sale.model';
import { SaleService } from './sale.service';
import { IAnimal } from '../animals/animal.model';

@Component({
  selector: 'llion-dairy-sales',
  templateUrl: './sales.component.html',
  styleUrls: ['../shared/dairy-crud.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    GridAllModule,
    ToolbarModule,
    TextBoxModule,
    NumericTextBoxModule,
    DropDownListModule,
    DatePickerModule,
    ButtonModule,
  ],
})
export class SalesComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  /** Cuando es > 0 la pantalla muestra y registra solo las ventas de ese animal. */
  @Input() set animalId(value: number | null | undefined) {
    this.animalId$.next(Number(value) || 0);
    if (this.form) {
      this.resetForm(false);
    }
  }
  @Input() animalCode: string | null | undefined = null;
  @Input() gridHeight: number | null = null;
  @Output() changed = new EventEmitter<void>();

  sales$!: Observable<ISale[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Ventas');
  screenHeight = contentGridHeight();
  selected: ISale | null = null;
  formEnabled = false;
  animalFields = { text: 'code', value: 'animalId' };
  currencyFields = { text: 'text', value: 'value' };
  currencies = [
    { text: 'DOP', value: 'DOP' },
    { text: 'USD', value: 'USD' },
  ];
  animals: IAnimal[] = [];
  private readonly animalId$ = new BehaviorSubject<number>(0);

  get fixedAnimalId(): number {
    return this.animalId$.value;
  }

  constructor(
    private fb: FormBuilder,
    private api: SaleService,
    private applicationService: ApplicationService,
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
      saleId: [0],
      animalId: [null, Validators.required],
      saleDate: [new Date(), Validators.required],
      buyerName: [''],
      weightKg: [null],
      price: [null],
      currency: ['DOP'],
      reason: [''],
      notes: [''],
    });
    this.sales$ = combineLatest([this.api.list$(), this.animalId$]).pipe(
      map(([rows, animalId]) =>
        animalId > 0 ? rows.filter((r) => r.animalId === animalId) : rows
      )
    );
    this.api.animals$().subscribe((rows) => {
      this.animals = rows;
      this.ensureSelectedAnimal();
      this.cdr.markForCheck();
    });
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
    const row = args.data as ISale;
    if (!row?.saleId) {
      return;
    }
    this.selected = row;
    this.patchRow(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as ISale | null;
    if (row?.saleId) {
      this.selected = row;
      this.patchRow(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as ISale;
    if (args.commandColumn?.type === 'Delete' && row?.saleId) {
      this.api.delete(row.saleId).subscribe(() => {
        this.reloadAnimals();
        this.changed.emit();
      });
      this.resetForm(false);
    }
  }

  save(): void {
    if (!this.formEnabled) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastService.showMyToast(
        'Animal y fecha son obligatorios.',
        toastType.error
      );
      return;
    }
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    const raw = this.form.getRawValue();
    const payload: ISale = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      saleDate: this.toDateOnly(raw.saleDate),
    };
    this.api.save(payload).subscribe(() => {
      this.reloadAnimals();
      this.resetForm(false);
      this.changed.emit();
    });
  }

  cancelEdit(): void {
    if (this.selected?.saleId) {
      this.patchRow(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  private reloadAnimals(): void {
    this.api.animals$().subscribe((rows) => {
      this.animals = rows;
      this.ensureSelectedAnimal();
      this.cdr.markForCheck();
    });
  }

  private patchRow(row: ISale): void {
    this.form.patchValue({
      ...row,
      saleDate: row.saleDate ? new Date(row.saleDate) : null,
      currency: row.currency || 'DOP',
    });
    this.ensureSelectedAnimal();
  }

  private ensureSelectedAnimal(): void {
    const animalId = this.form?.get('animalId')?.value ?? this.selected?.animalId;
    if (!animalId) {
      return;
    }
    if (this.animals.some((a) => a.animalId === animalId)) {
      return;
    }
    this.animals = [
      ...this.animals,
      {
        animalId,
        organizationId:
          this.applicationService.workingOrganization?.organizationId ?? 0,
        code:
          this.selected?.animalCode ||
          (animalId === this.fixedAnimalId ? this.animalCode : null) ||
          `Animal ${animalId}`,
        sex: 0,
        entryType: 0,
        pastureId: null,
      },
    ];
    this.cdr.markForCheck();
  }

  private startCreate(): void {
    this.resetForm(true);
  }

  private startEdit(): void {
    if (!this.selected?.saleId) {
      this.toastService.showMyToast(
        'Seleccione un registro para editar.',
        toastType.error
      );
      return;
    }
    this.ensureSelectedAnimal();
    this.setFormEnabled(true);
  }

  private resetForm(enable: boolean): void {
    this.selected = null;
    this.form.reset({
      saleId: 0,
      animalId: this.fixedAnimalId || null,
      saleDate: new Date(),
      buyerName: '',
      weightKg: null,
      price: null,
      currency: 'DOP',
      reason: '',
      notes: '',
    });
    this.ensureSelectedAnimal();
    this.grid?.clearSelection();
    this.setFormEnabled(enable);
  }

  private setFormEnabled(enabled: boolean): void {
    this.formEnabled = enabled;
    if (enabled) {
      this.form.enable({ emitEvent: false });
      if (this.fixedAnimalId) {
        this.form.get('animalId')?.disable({ emitEvent: false });
      }
    } else {
      this.form.disable({ emitEvent: false });
    }
    this.cdr.markForCheck();
  }

  private toDateOnly(value: string | Date | null | undefined): string | null {
    if (!value) {
      return null;
    }
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      return null;
    }
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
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
