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
import { IVaccination } from './vaccination.model';
import { VaccinationService } from './vaccination.service';
import { IVaccine } from '../vaccines/vaccine.model';
import { IAnimal } from '../animals/animal.model';

@Component({
  selector: 'llion-dairy-vaccinations',
  templateUrl: './vaccinations.component.html',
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
export class VaccinationsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  /** Cuando es > 0 la pantalla muestra y registra solo las vacunaciones de ese animal. */
  @Input() set animalId(value: number | null | undefined) {
    this.animalId$.next(Number(value) || 0);
    if (this.form) {
      this.resetForm(false);
    }
  }
  @Input() gridHeight: number | null = null;

  vaccinations$!: Observable<IVaccination[]>;
  vaccines$!: Observable<IVaccine[]>;
  animals$!: Observable<IAnimal[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Vacunaciones');
  screenHeight = contentGridHeight();
  selected: IVaccination | null = null;
  formEnabled = false;

  animalFields = { text: 'code', value: 'animalId' };
  vaccineFields = { text: 'name', value: 'vaccineId' };
  private readonly animalId$ = new BehaviorSubject<number>(0);

  get fixedAnimalId(): number {
    return this.animalId$.value;
  }

  constructor(
    private fb: FormBuilder,
    private api: VaccinationService,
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
      vaccinationId: [0],
      animalId: [null, Validators.required],
      vaccineId: [null, Validators.required],
      vaccinationDate: [new Date(), Validators.required],
      dose: [''],
      lotNumber: [''],
      technician: [''],
      notes: [''],
    });
    this.vaccinations$ = combineLatest([
      this.api.list$(),
      this.animalId$,
    ]).pipe(
      map(([rows, animalId]) =>
        animalId > 0 ? rows.filter((r) => r.animalId === animalId) : rows
      )
    );
    this.vaccines$ = this.api.vaccines$();
    this.animals$ = this.api.animals$();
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
    const row = args.data as IVaccination;
    if (!row?.vaccinationId) {
      return;
    }
    this.selected = row;
    this.patchRow(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as IVaccination | null;
    if (row?.vaccinationId) {
      this.selected = row;
      this.patchRow(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IVaccination;
    if (args.commandColumn?.type === 'Delete' && row?.vaccinationId) {
      this.api.delete(row.vaccinationId).subscribe();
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
        'Animal, vacuna y fecha son obligatorios.',
        toastType.error
      );
      return;
    }
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    const raw = this.form.getRawValue();
    const payload: IVaccination = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      vaccinationDate: raw.vaccinationDate
        ? new Date(raw.vaccinationDate).toISOString().slice(0, 10)
        : null,
    };
    this.api.save(payload).subscribe(() => this.resetForm(false));
  }

  cancelEdit(): void {
    if (this.selected?.vaccinationId) {
      this.patchRow(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  private patchRow(row: IVaccination): void {
    this.form.patchValue({
      ...row,
      vaccinationDate: row.vaccinationDate
        ? new Date(row.vaccinationDate)
        : null,
    });
  }

  private startCreate(): void {
    this.resetForm(true);
  }

  private startEdit(): void {
    if (!this.selected?.vaccinationId) {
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
      vaccinationId: 0,
      animalId: this.fixedAnimalId || null,
      vaccineId: null,
      vaccinationDate: new Date(),
      dose: '',
      lotNumber: '',
      technician: '',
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
