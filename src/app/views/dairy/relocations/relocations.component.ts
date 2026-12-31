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
import { TextBoxModule } from '@syncfusion/ej2-angular-inputs';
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
import { IRelocation } from './relocation.model';
import { RelocationService } from './relocation.service';
import { IAnimal } from '../animals/animal.model';
import { IPasture } from '../pastures/pasture.model';
import { ILot } from '../lots/lot.model';

@Component({
  selector: 'llion-dairy-relocations',
  templateUrl: './relocations.component.html',
  styleUrls: ['../shared/dairy-crud.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    GridAllModule,
    ToolbarModule,
    TextBoxModule,
    DropDownListModule,
    DatePickerModule,
    ButtonModule,
  ],
})
export class RelocationsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  /** Cuando es > 0 la pantalla muestra y registra solo las reubicaciones de ese animal. */
  @Input() set animalId(value: number | null | undefined) {
    this.animalId$.next(Number(value) || 0);
    if (this.form) {
      this.resetForm(false);
    }
  }
  @Input() gridHeight: number | null = null;
  @Output() changed = new EventEmitter<void>();

  relocations$!: Observable<IRelocation[]>;
  animals$!: Observable<IAnimal[]>;
  pastures$!: Observable<IPasture[]>;
  lots$!: Observable<ILot[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Reubicaciones');
  screenHeight = contentGridHeight();
  selected: IRelocation | null = null;
  formEnabled = false;
  animalFields = { text: 'code', value: 'animalId' };
  pastureFields = { text: 'name', value: 'pastureId' };
  lotFields = { text: 'name', value: 'lotId' };
  private animals: IAnimal[] = [];
  private readonly animalId$ = new BehaviorSubject<number>(0);

  get fixedAnimalId(): number {
    return this.animalId$.value;
  }

  constructor(
    private fb: FormBuilder,
    private api: RelocationService,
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
      relocationId: [0],
      animalId: [null, Validators.required],
      relocationDate: [new Date(), Validators.required],
      fromPastureId: [null],
      toPastureId: [null, Validators.required],
      fromLotId: [null],
      toLotId: [null],
      reason: [''],
      notes: [''],
    });
    this.form.get('animalId')?.valueChanges.subscribe((animalId) => {
      this.applyAnimalOrigin(animalId);
    });
    this.relocations$ = combineLatest([
      this.api.list$(),
      this.animalId$,
    ]).pipe(
      map(([rows, animalId]) =>
        animalId > 0 ? rows.filter((r) => r.animalId === animalId) : rows
      )
    );
    this.animals$ = this.api.animals$();
    this.pastures$ = this.api.pastures$();
    this.lots$ = this.api.lots$();
    this.animals$.subscribe((rows) => {
      this.animals = rows;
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
    const row = args.data as IRelocation;
    if (!row?.relocationId) {
      return;
    }
    this.selected = row;
    this.patchRow(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as IRelocation | null;
    if (row?.relocationId) {
      this.selected = row;
      this.patchRow(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IRelocation;
    if (args.commandColumn?.type === 'Delete' && row?.relocationId) {
      this.api.delete(row.relocationId).subscribe(() => this.changed.emit());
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
        'Animal, fecha y potrero destino son obligatorios.',
        toastType.error
      );
      return;
    }
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    const raw = this.form.getRawValue();
    const payload: IRelocation = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      relocationDate: this.toDateOnly(raw.relocationDate),
    };
    this.api.save(payload).subscribe(() => {
      this.resetForm(false);
      this.changed.emit();
    });
  }

  cancelEdit(): void {
    if (this.selected?.relocationId) {
      this.patchRow(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  private applyAnimalOrigin(animalId: number | null): void {
    if (!this.formEnabled || this.selected?.relocationId) {
      return;
    }
    const animal = this.animals.find((a) => a.animalId === animalId);
    this.form.patchValue(
      {
        fromPastureId: animal?.pastureId ?? null,
        fromLotId: animal?.lotId ?? null,
      },
      { emitEvent: false }
    );
    this.cdr.markForCheck();
  }

  private patchRow(row: IRelocation): void {
    this.form.patchValue(
      {
        ...row,
        relocationDate: row.relocationDate ? new Date(row.relocationDate) : null,
      },
      { emitEvent: false }
    );
  }

  private startCreate(): void {
    this.resetForm(true);
    if (this.fixedAnimalId) {
      this.applyAnimalOrigin(this.fixedAnimalId);
    }
  }

  private startEdit(): void {
    if (!this.selected?.relocationId) {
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
      relocationId: 0,
      animalId: this.fixedAnimalId || null,
      relocationDate: new Date(),
      fromPastureId: null,
      toPastureId: null,
      fromLotId: null,
      toLotId: null,
      reason: '',
      notes: '',
    });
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
