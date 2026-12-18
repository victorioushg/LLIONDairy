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
import { map, Observable } from 'rxjs';
import DairyToolbar from '@assets/json/dairy-toolbar.json';
import { withToolbarTitle } from '@shared/utils/grid-toolbar';
import { contentGridHeight } from '@shared/utils/layout';
import { ApplicationService } from '@shared/services/applicattionService';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import { ClickEventArgs } from '@syncfusion/ej2-angular-navigations';
import { IBreedingService } from './breeding-service.model';
import { BreedingServiceApi } from './breeding-service.service';
import { IAnimal } from '../animals/animal.model';

@Component({
  selector: 'llion-dairy-services',
  templateUrl: './services.component.html',
  styleUrls: ['../shared/dairy-crud.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ServicesComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  services$!: Observable<IBreedingService[]>;
  females$!: Observable<IAnimal[]>;
  males$!: Observable<IAnimal[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Servicios');
  screenHeight = contentGridHeight();
  selected: IBreedingService | null = null;
  formEnabled = false;

  animalFields = { text: 'code', value: 'animalId' };
  typeOptions = [
    { text: 'Natural', value: 1 },
    { text: 'Inseminación', value: 2 },
    { text: 'Transferencia embrión', value: 3 },
  ];
  optionFields = { text: 'text', value: 'value' };

  constructor(
    private fb: FormBuilder,
    private api: BreedingServiceApi,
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
      serviceId: [0],
      femaleAnimalId: [null, Validators.required],
      maleAnimalId: [null],
      serviceDate: [new Date(), Validators.required],
      serviceType: [2, Validators.required],
      technician: [''],
      notes: [''],
    });
    this.services$ = this.api.list$();
    const animals$ = this.api.animals$();
    this.females$ = animals$.pipe(
      map((rows) => rows.filter((a) => Number(a.sex) === 1))
    );
    this.males$ = animals$.pipe(
      map((rows) => rows.filter((a) => Number(a.sex) === 2))
    );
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
    const row = args.data as IBreedingService;
    if (!row?.serviceId) {
      return;
    }
    this.selected = row;
    this.patchRow(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as IBreedingService | null;
    if (row?.serviceId) {
      this.selected = row;
      this.patchRow(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IBreedingService;
    if (args.commandColumn?.type === 'Delete' && row?.serviceId) {
      this.api.delete(row.serviceId).subscribe();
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
    const payload: IBreedingService = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      serviceDate: raw.serviceDate
        ? new Date(raw.serviceDate).toISOString().slice(0, 10)
        : null,
    };
    this.api.save(payload).subscribe(() => this.resetForm(false));
  }

  cancelEdit(): void {
    if (this.selected?.serviceId) {
      this.patchRow(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  private patchRow(row: IBreedingService): void {
    this.form.patchValue({
      ...row,
      serviceDate: row.serviceDate ? new Date(row.serviceDate) : null,
    });
  }

  private startCreate(): void {
    this.selected = null;
    this.form.reset({
      serviceId: 0,
      femaleAnimalId: null,
      maleAnimalId: null,
      serviceDate: new Date(),
      serviceType: 2,
      technician: '',
      notes: '',
    });
    this.grid?.clearSelection();
    this.setFormEnabled(true);
  }

  private startEdit(): void {
    if (!this.selected?.serviceId) {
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
      serviceId: 0,
      femaleAnimalId: null,
      maleAnimalId: null,
      serviceDate: new Date(),
      serviceType: 2,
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
