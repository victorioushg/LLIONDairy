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
import { ISector } from './sector.model';
import { SectorService } from './sector.service';

@Component({
  selector: 'llion-dairy-sectors',
  templateUrl: './sectors.component.html',
  styleUrls: ['./sectors.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class SectorsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  sectors$!: Observable<ISector[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(MiniToolbar as object[], 'Sectores');
  screenHeight = contentGridHeight();
  selected: ISector | null = null;

  constructor(
    private fb: FormBuilder,
    private sectorService: SectorService,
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
      sectorId: [0],
      code: ['', Validators.required],
      name: ['', Validators.required],
      notes: [''],
    });
    this.sectors$ = this.sectorService.list$();
    this.resetForm();
  }

  onToolbarClick(args: ClickEventArgs): void {
    if (args.item?.id === 'add') {
      this.resetForm();
    }
  }

  onRowSelected(args: RowSelectEventArgs): void {
    const row = args.data as ISector;
    this.selected = row;
    this.form.patchValue(row);
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as ISector;
    if (args.commandColumn?.type === 'Delete' && row?.sectorId) {
      this.sectorService.delete(row.sectorId).subscribe();
      this.resetForm();
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ??
      0;
    const payload: ISector = {
      ...this.form.getRawValue(),
      organizationId,
      createdBy: 'dairy.dev',
    };
    this.sectorService.save(payload).subscribe(() => this.resetForm());
  }

  resetForm(): void {
    this.selected = null;
    this.form.reset({
      sectorId: 0,
      code: '',
      name: '',
      notes: '',
    });
    this.grid?.clearSelection();
  }
}
