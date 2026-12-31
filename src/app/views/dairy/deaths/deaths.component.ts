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
import { IDeath } from './death.model';
import { DeathService } from './death.service';
import { IAnimal } from '../animals/animal.model';

@Component({
  selector: 'llion-dairy-deaths',
  templateUrl: './deaths.component.html',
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
export class DeathsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  /** Cuando es > 0 la pantalla muestra y registra solo la muerte de ese animal. */
  @Input() set animalId(value: number | null | undefined) {
    this.animalId$.next(Number(value) || 0);
    if (this.form) {
      this.resetForm(false);
    }
  }
  @Input() animalCode: string | null | undefined = null;
  @Input() gridHeight: number | null = null;
  @Output() changed = new EventEmitter<void>();

  deaths$!: Observable<IDeath[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Muertes');
  screenHeight = contentGridHeight();
  selected: IDeath | null = null;
  formEnabled = false;
  animalFields = { text: 'code', value: 'animalId' };
  animals: IAnimal[] = [];
  private readonly animalId$ = new BehaviorSubject<number>(0);

  get fixedAnimalId(): number {
    return this.animalId$.value;
  }

  constructor(
    private fb: FormBuilder,
    private api: DeathService,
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
      deathId: [0],
      animalId: [null, Validators.required],
      deathDate: [new Date(), Validators.required],
      reason: [''],
      notes: [''],
    });
    this.deaths$ = combineLatest([this.api.list$(), this.animalId$]).pipe(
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
    const row = args.data as IDeath;
    if (!row?.deathId) {
      return;
    }
    this.selected = row;
    this.patchRow(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as IDeath | null;
    if (row?.deathId) {
      this.selected = row;
      this.patchRow(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IDeath;
    if (args.commandColumn?.type === 'Delete' && row?.deathId) {
      this.api.delete(row.deathId).subscribe(() => {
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
    const payload: IDeath = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      deathDate: this.toDateOnly(raw.deathDate),
    };
    this.api.save(payload).subscribe(() => {
      this.reloadAnimals();
      this.resetForm(false);
      this.changed.emit();
    });
  }

  cancelEdit(): void {
    if (this.selected?.deathId) {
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

  private patchRow(row: IDeath): void {
    this.form.patchValue({
      ...row,
      deathDate: row.deathDate ? new Date(row.deathDate) : null,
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
    if (!this.selected?.deathId) {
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
      deathId: 0,
      animalId: this.fixedAnimalId || null,
      deathDate: new Date(),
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
