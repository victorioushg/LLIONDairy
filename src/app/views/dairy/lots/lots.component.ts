import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  CommandClickEventArgs,
  CommandModel,
  GridComponent,
  RowSelectEventArgs,
} from '@syncfusion/ej2-angular-grids';
import { Observable } from 'rxjs';
import MiniToolbar from '@assets/json/minitoolbar.json';
import { withToolbarTitle } from '@shared/utils/grid-toolbar';
import { contentGridHeight } from '@shared/utils/layout';
import { ApplicationService } from '@shared/services/applicattionService';
import { ClickEventArgs } from '@syncfusion/ej2-angular-navigations';
import { ILot } from './lot.model';
import { LotService } from './lot.service';

@Component({
  selector: 'llion-dairy-lots',
  templateUrl: './lots.component.html',
  styleUrls: ['./lots.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class LotsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;
  lots$!: Observable<ILot[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(MiniToolbar as object[], 'Lotes');
  screenHeight = contentGridHeight();
  selected: ILot | null = null;

  constructor(
    private fb: FormBuilder,
    private lotService: LotService,
    private applicationService: ApplicationService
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
    this.resetForm();
  }

  onToolbarClick(args: ClickEventArgs): void {
    if (args.item?.id === 'add') this.resetForm();
  }

  onRowSelected(args: RowSelectEventArgs): void {
    this.selected = args.data as ILot;
    this.form.patchValue(this.selected);
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as ILot;
    if (args.commandColumn?.type === 'Delete' && row?.lotId) {
      this.lotService.delete(row.lotId).subscribe();
      this.resetForm();
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    this.lotService
      .save({ ...this.form.getRawValue(), organizationId, createdBy: 'dairy.dev' })
      .subscribe(() => this.resetForm());
  }

  resetForm(): void {
    this.selected = null;
    this.form.reset({ lotId: 0, code: '', name: '', purpose: '', notes: '' });
    this.grid?.clearSelection();
  }
}
