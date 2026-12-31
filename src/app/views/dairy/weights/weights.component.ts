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
import { IWeight } from './weight.model';
import { WeightService } from './weight.service';
import { IAnimal } from '../animals/animal.model';

@Component({
  selector: 'llion-dairy-weights',
  templateUrl: './weights.component.html',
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
export class WeightsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  /** Cuando es > 0 la pantalla muestra y registra solo los pesos de ese animal. */
  @Input() set animalId(value: number | null | undefined) {
    this.animalId$.next(Number(value) || 0);
    if (this.form) {
      this.resetForm(false);
    }
  }
  @Input() gridHeight: number | null = null;

  weights$!: Observable<IWeight[]>;
  animals$!: Observable<IAnimal[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Pesos');
  screenHeight = contentGridHeight();
  selected: IWeight | null = null;
  formEnabled = false;
  animalFields = { text: 'code', value: 'animalId' };
  private readonly animalId$ = new BehaviorSubject<number>(0);

  get fixedAnimalId(): number {
    return this.animalId$.value;
  }

  constructor(
    private fb: FormBuilder,
    private api: WeightService,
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
      weightId: [0],
      animalId: [null, Validators.required],
      weightDate: [new Date(), Validators.required],
      weightKg: [null, [Validators.required, Validators.min(0.01)]],
      notes: [''],
    });
    this.weights$ = combineLatest([this.api.list$(), this.animalId$]).pipe(
      map(([rows, animalId]) =>
        animalId > 0 ? rows.filter((r) => r.animalId === animalId) : rows
      )
    );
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
    const row = args.data as IWeight;
    if (!row?.weightId) {
      return;
    }
    this.selected = row;
    this.patchRow(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as IWeight | null;
    if (row?.weightId) {
      this.selected = row;
      this.patchRow(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IWeight;
    if (args.commandColumn?.type === 'Delete' && row?.weightId) {
      this.api.delete(row.weightId).subscribe();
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
        'Animal, fecha y peso (kg) son obligatorios.',
        toastType.error
      );
      return;
    }
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    const raw = this.form.getRawValue();
    const payload: IWeight = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      weightDate: raw.weightDate
        ? new Date(raw.weightDate).toISOString().slice(0, 10)
        : null,
    };
    this.api.save(payload).subscribe(() => this.resetForm(false));
  }

  cancelEdit(): void {
    if (this.selected?.weightId) {
      this.patchRow(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  private patchRow(row: IWeight): void {
    this.form.patchValue({
      ...row,
      weightDate: row.weightDate ? new Date(row.weightDate) : null,
    });
  }

  private startCreate(): void {
    this.resetForm(true);
  }

  private startEdit(): void {
    if (!this.selected?.weightId) {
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
      weightId: 0,
      animalId: this.fixedAnimalId || null,
      weightDate: new Date(),
      weightKg: null,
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
