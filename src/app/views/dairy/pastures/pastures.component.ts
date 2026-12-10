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
import { IPasture } from './pasture.model';
import { PastureService } from './pasture.service';
import { ISector } from '../sectors/sector.model';

@Component({
  selector: 'llion-dairy-pastures',
  templateUrl: './pastures.component.html',
  styleUrls: ['./pastures.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class PasturesComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  pastures$!: Observable<IPasture[]>;
  sectors$!: Observable<ISector[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(MiniToolbar as object[], 'Potreros');
  screenHeight = contentGridHeight();
  selected: IPasture | null = null;
  sectorFields = { text: 'name', value: 'sectorId' };

  constructor(
    private fb: FormBuilder,
    private pastureService: PastureService,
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
      pastureId: [0],
      sectorId: [null, Validators.required],
      code: ['', Validators.required],
      name: ['', Validators.required],
      areaHa: [null],
      capacity: [null],
      isFictitious: [false],
      notes: [''],
    });
    this.pastures$ = this.pastureService.list$();
    this.sectors$ = this.pastureService.sectors$();
    this.resetForm();
  }

  onToolbarClick(args: ClickEventArgs): void {
    if (args.item?.id === 'add') {
      this.resetForm();
    }
  }

  onRowSelected(args: RowSelectEventArgs): void {
    const row = args.data as IPasture;
    this.selected = row;
    this.form.patchValue(row);
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IPasture;
    if (args.commandColumn?.type === 'Delete' && row?.pastureId) {
      this.pastureService.delete(row.pastureId).subscribe();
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
    const payload: IPasture = {
      ...this.form.getRawValue(),
      organizationId,
    };
    this.pastureService.save(payload).subscribe(() => this.resetForm());
  }

  resetForm(): void {
    this.selected = null;
    this.form.reset({
      pastureId: 0,
      sectorId: null,
      code: '',
      name: '',
      areaHa: null,
      capacity: null,
      isFictitious: false,
      notes: '',
    });
    this.grid?.clearSelection();
  }
}
