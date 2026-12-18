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
import { IBirth } from './birth.model';
import { BirthService } from './birth.service';
import { IAnimal } from '../animals/animal.model';

@Component({
  selector: 'llion-dairy-births',
  templateUrl: './births.component.html',
  styleUrls: ['../shared/dairy-crud.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class BirthsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  births$!: Observable<IBirth[]>;
  females$!: Observable<IAnimal[]>;
  males$!: Observable<IAnimal[]>;
  calves$!: Observable<IAnimal[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Partos');
  screenHeight = contentGridHeight();
  selected: IBirth | null = null;
  formEnabled = false;

  animalFields = { text: 'code', value: 'animalId' };

  constructor(
    private fb: FormBuilder,
    private api: BirthService,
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
      birthId: [0],
      motherId: [null, Validators.required],
      fatherId: [null],
      calfAnimalId: [null],
      birthDate: [new Date(), Validators.required],
      calvesCount: [1, Validators.required],
      ease: [''],
      notes: [''],
    });
    this.births$ = this.api.list$();
    const animals$ = this.api.animals$();
    this.females$ = animals$.pipe(
      map((rows) => rows.filter((a) => Number(a.sex) === 1))
    );
    this.males$ = animals$.pipe(
      map((rows) => rows.filter((a) => Number(a.sex) === 2))
    );
    this.calves$ = animals$;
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
    const row = args.data as IBirth;
    if (!row?.birthId) {
      return;
    }
    this.selected = row;
    this.patchRow(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as IBirth | null;
    if (row?.birthId) {
      this.selected = row;
      this.patchRow(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IBirth;
    if (args.commandColumn?.type === 'Delete' && row?.birthId) {
      this.api.delete(row.birthId).subscribe();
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
    const payload: IBirth = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      birthDate: raw.birthDate
        ? new Date(raw.birthDate).toISOString().slice(0, 10)
        : null,
    };
    this.api.save(payload).subscribe(() => this.resetForm(false));
  }

  cancelEdit(): void {
    if (this.selected?.birthId) {
      this.patchRow(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  private patchRow(row: IBirth): void {
    this.form.patchValue({
      ...row,
      birthDate: row.birthDate ? new Date(row.birthDate) : null,
    });
  }

  private startCreate(): void {
    this.selected = null;
    this.form.reset({
      birthId: 0,
      motherId: null,
      fatherId: null,
      calfAnimalId: null,
      birthDate: new Date(),
      calvesCount: 1,
      ease: '',
      notes: '',
    });
    this.grid?.clearSelection();
    this.setFormEnabled(true);
  }

  private startEdit(): void {
    if (!this.selected?.birthId) {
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
      birthId: 0,
      motherId: null,
      fatherId: null,
      calfAnimalId: null,
      birthDate: new Date(),
      calvesCount: 1,
      ease: '',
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
