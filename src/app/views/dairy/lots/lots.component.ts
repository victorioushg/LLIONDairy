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
import { ILot } from './lot.model';
import { LotService } from './lot.service';

@Component({
  selector: 'llion-dairy-lots',
  templateUrl: './lots.component.html',
  styleUrls: ['../shared/dairy-crud.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class LotsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;
  lots$!: Observable<ILot[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Lotes');
  screenHeight = contentGridHeight();
  selected: ILot | null = null;
  formEnabled = false;

  constructor(
    private fb: FormBuilder,
    private lotService: LotService,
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
      lotId: [0],
      code: ['', Validators.required],
      name: ['', Validators.required],
      purpose: [''],
      notes: [''],
    });
    this.lots$ = this.lotService.list$();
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
    const row = args.data as ILot;
    if (!row?.lotId) {
      return;
    }
    this.selected = row;
    this.form.patchValue(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as ILot | null;
    if (row?.lotId) {
      this.selected = row;
      this.form.patchValue(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as ILot;
    if (args.commandColumn?.type === 'Delete' && row?.lotId) {
      this.lotService.delete(row.lotId).subscribe();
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
    this.lotService
      .save({
        ...this.form.getRawValue(),
        organizationId,
        createdBy: 'dairy.dev',
      })
      .subscribe(() => this.resetForm(false));
  }

  cancelEdit(): void {
    if (this.selected?.lotId) {
      this.form.patchValue(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  private startCreate(): void {
    this.selected = null;
    this.form.reset({ lotId: 0, code: '', name: '', purpose: '', notes: '' });
    this.grid?.clearSelection();
    this.setFormEnabled(true);
  }

  private startEdit(): void {
    if (!this.selected?.lotId) {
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
    this.form.reset({ lotId: 0, code: '', name: '', purpose: '', notes: '' });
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
