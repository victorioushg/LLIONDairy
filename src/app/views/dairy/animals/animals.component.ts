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
import { IAnimal } from './animal.model';
import { AnimalService } from './animal.service';
import { IBreed } from '../breeds/breed.model';
import { IPasture } from '../pastures/pasture.model';

@Component({
  selector: 'llion-dairy-animals',
  templateUrl: './animals.component.html',
  styleUrls: ['./animals.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class AnimalsComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  animals$!: Observable<IAnimal[]>;
  breeds$!: Observable<IBreed[]>;
  pastures$!: Observable<IPasture[]>;
  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(MiniToolbar as object[], 'Animales');
  screenHeight = contentGridHeight();
  selected: IAnimal | null = null;

  breedFields = { text: 'name', value: 'breedId' };
  pastureFields = { text: 'name', value: 'pastureId' };
  sexOptions = [
    { text: 'Hembra', value: 1 },
    { text: 'Macho', value: 2 },
  ];
  entryOptions = [
    { text: 'Compra', value: 1 },
    { text: 'Nacimiento', value: 2 },
  ];
  optionFields = { text: 'text', value: 'value' };

  constructor(
    private fb: FormBuilder,
    private animalService: AnimalService,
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
      animalId: [0],
      code: ['', Validators.required],
      name: [''],
      sex: [1, Validators.required],
      birthDate: [null],
      entryType: [1, Validators.required],
      entryDate: [new Date()],
      breedId: [null],
      pastureId: [null, Validators.required],
      color: [''],
      notes: [''],
      reproductiveStatus: [1],
    });
    this.animals$ = this.animalService.list$();
    this.breeds$ = this.animalService.breeds$();
    this.pastures$ = this.animalService.pastures$();
    this.resetForm();
  }

  onToolbarClick(args: ClickEventArgs): void {
    if (args.item?.id === 'add') this.resetForm();
  }

  onRowSelected(args: RowSelectEventArgs): void {
    const row = args.data as IAnimal;
    this.selected = row;
    this.form.patchValue({
      ...row,
      birthDate: row.birthDate ? new Date(row.birthDate) : null,
      entryDate: row.entryDate ? new Date(row.entryDate) : null,
    });
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IAnimal;
    if (args.commandColumn?.type === 'Delete' && row?.animalId) {
      this.animalService.delete(row.animalId).subscribe();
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
    const raw = this.form.getRawValue();
    const payload: IAnimal = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      birthDate: raw.birthDate
        ? new Date(raw.birthDate).toISOString().slice(0, 10)
        : null,
      entryDate: raw.entryDate
        ? new Date(raw.entryDate).toISOString().slice(0, 10)
        : null,
    };
    this.animalService.save(payload).subscribe(() => this.resetForm());
  }

  resetForm(): void {
    this.selected = null;
    this.form.reset({
      animalId: 0,
      code: '',
      name: '',
      sex: 1,
      birthDate: null,
      entryType: 1,
      entryDate: new Date(),
      breedId: null,
      pastureId: null,
      color: '',
      notes: '',
      reproductiveStatus: 1,
    });
    this.grid?.clearSelection();
  }
}
