import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  CommandClickEventArgs,
  CommandModel,
  GridComponent,
  RecordDoubleClickEventArgs,
  RowSelectEventArgs,
} from '@syncfusion/ej2-angular-grids';
import { Observable } from 'rxjs';
import DairyToolbar from '@assets/json/dairy-toolbar.json';
import { withToolbarTitle } from '@shared/utils/grid-toolbar';
import { contentGridHeight } from '@shared/utils/layout';
import { ApplicationService } from '@shared/services/applicattionService';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import { ClickEventArgs } from '@syncfusion/ej2-angular-navigations';
import { IPalpation } from './palpation.model';
import { PalpationService } from './palpation.service';
import { IAnimal } from '../animals/animal.model';

@Component({
  selector: 'llion-dairy-palpations',
  templateUrl: './palpations.component.html',
  styleUrls: ['../shared/dairy-crud.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class PalpationsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  palpations$!: Observable<IPalpation[]>;
  females$!: Observable<IAnimal[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Palpaciones');
  screenHeight = contentGridHeight();
  selected: IPalpation | null = null;
  formEnabled = false;

  animalFields = { text: 'code', value: 'animalId' };
  resultOptions = [
    { text: 'Desconocido', value: 0 },
    { text: 'Vacía', value: 1 },
    { text: 'Preñada', value: 2 },
    { text: 'Dudosa', value: 3 },
    { text: 'Reabsorción', value: 4 },
  ];
  optionFields = { text: 'text', value: 'value' };

  constructor(
    private fb: FormBuilder,
    private api: PalpationService,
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
      palpationId: [0],
      animalId: [null, Validators.required],
      palpationDate: [new Date(), Validators.required],
      result: [2, Validators.required],
      daysPregnant: [null],
      expectedCalvingDate: [null],
      technician: [''],
      notes: [''],
    });
    this.palpations$ = this.api.list$();
    this.females$ = this.api.females$();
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
    const row = args.data as IPalpation;
    if (!row?.palpationId) {
      return;
    }
    this.selected = row;
    this.patchRow(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as IPalpation | null;
    if (row?.palpationId) {
      this.selected = row;
      this.patchRow(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IPalpation;
    if (args.commandColumn?.type === 'Delete' && row?.palpationId) {
      this.api.delete(row.palpationId).subscribe();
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
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    const raw = this.form.getRawValue();
    const payload: IPalpation = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      palpationDate: raw.palpationDate
        ? new Date(raw.palpationDate).toISOString().slice(0, 10)
        : null,
      expectedCalvingDate: raw.expectedCalvingDate
        ? new Date(raw.expectedCalvingDate).toISOString().slice(0, 10)
        : null,
    };
    this.api.save(payload).subscribe(() => this.resetForm(false));
  }

  cancelEdit(): void {
    if (this.selected?.palpationId) {
      this.patchRow(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  private patchRow(row: IPalpation): void {
    this.form.patchValue({
      ...row,
      palpationDate: row.palpationDate ? new Date(row.palpationDate) : null,
      expectedCalvingDate: row.expectedCalvingDate
        ? new Date(row.expectedCalvingDate)
        : null,
    });
  }

  private startCreate(): void {
    this.selected = null;
    this.form.reset({
      palpationId: 0,
      animalId: null,
      palpationDate: new Date(),
      result: 2,
      daysPregnant: null,
      expectedCalvingDate: null,
      technician: '',
      notes: '',
    });
    this.grid?.clearSelection();
    this.setFormEnabled(true);
  }

  private startEdit(): void {
    if (!this.selected?.palpationId) {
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
      palpationId: 0,
      animalId: null,
      palpationDate: new Date(),
      result: 2,
      daysPregnant: null,
      expectedCalvingDate: null,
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
