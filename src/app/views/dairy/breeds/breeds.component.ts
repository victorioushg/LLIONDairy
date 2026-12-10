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
import { IBreed } from './breed.model';
import { BreedService } from './breed.service';

@Component({
  selector: 'llion-dairy-breeds',
  templateUrl: './breeds.component.html',
  styleUrls: ['./breeds.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class BreedsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;
  breeds$!: Observable<IBreed[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(MiniToolbar as object[], 'Razas');
  screenHeight = contentGridHeight();
  selected: IBreed | null = null;

  constructor(
    private fb: FormBuilder,
    private breedService: BreedService,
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
      breedId: [0],
      code: ['', Validators.required],
      name: ['', Validators.required],
      species: ['Bovine'],
    });
    this.breeds$ = this.breedService.list$();
    this.resetForm();
  }

  onToolbarClick(args: ClickEventArgs): void {
    if (args.item?.id === 'add') this.resetForm();
  }

  onRowSelected(args: RowSelectEventArgs): void {
    this.selected = args.data as IBreed;
    this.form.patchValue(this.selected);
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IBreed;
    if (args.commandColumn?.type === 'Delete' && row?.breedId) {
      this.breedService.delete(row.breedId).subscribe();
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
    this.breedService
      .save({ ...this.form.getRawValue(), organizationId, createdBy: 'dairy.dev' })
      .subscribe(() => this.resetForm());
  }

  resetForm(): void {
    this.selected = null;
    this.form.reset({ breedId: 0, code: '', name: '', species: 'Bovine' });
    this.grid?.clearSelection();
  }
}
