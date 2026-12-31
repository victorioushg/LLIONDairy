import {
  AfterViewInit,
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
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import DairyToolbar from '@assets/json/dairy-toolbar.json';
import { withToolbarTitle } from '@shared/utils/grid-toolbar';
import { contentGridHeight } from '@shared/utils/layout';
import { ApplicationService } from '@shared/services/applicattionService';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import {
  ClickEventArgs,
  SelectEventArgs,
  TabComponent,
} from '@syncfusion/ej2-angular-navigations';
import { IAnimal } from './animal.model';
import { AnimalService } from './animal.service';
import { IAnimalDocument } from './animal-document.model';
import { AnimalDocumentService } from './animal-document.service';
import { IBreed } from '../breeds/breed.model';
import { IPasture } from '../pastures/pasture.model';
import { ILot } from '../lots/lot.model';
import { IBreedingService } from '../services/breeding-service.model';
import { BreedingServiceApi } from '../services/breeding-service.service';
import { IPalpation } from '../palpations/palpation.model';
import { PalpationService } from '../palpations/palpation.service';
import { IBirth } from '../births/birth.model';
import { BirthService } from '../births/birth.service';

@Component({
  selector: 'llion-dairy-animals',
  templateUrl: './animals.component.html',
  styleUrls: ['../shared/dairy-crud.scss', './animals.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class AnimalsComponent implements OnInit, AfterViewInit {
  @ViewChild('grid') grid!: GridComponent;
  @ViewChild('docGrid') docGrid!: GridComponent;
  @ViewChild('svcGrid') svcGrid!: GridComponent;
  @ViewChild('palpGrid') palpGrid!: GridComponent;
  @ViewChild('birthGrid') birthGrid!: GridComponent;
  @ViewChild('animalTabs') animalTabs?: TabComponent;

  animals$!: Observable<IAnimal[]>;
  breeds$!: Observable<IBreed[]>;
  pastures$!: Observable<IPasture[]>;
  lots$!: Observable<ILot[]>;
  documents$!: Observable<IAnimalDocument[]>;
  animalServices$!: Observable<IBreedingService[]>;
  animalPalpations$!: Observable<IPalpation[]>;
  animalBirths$!: Observable<IBirth[]>;
  females$!: Observable<IAnimal[]>;
  males$!: Observable<IAnimal[]>;

  form!: FormGroup;
  docForm!: FormGroup;
  svcForm!: FormGroup;
  palpForm!: FormGroup;
  birthForm!: FormGroup;
  commands!: CommandModel[];
  docCommands!: CommandModel[];
  svcCommands!: CommandModel[];
  palpCommands!: CommandModel[];
  birthCommands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Animales');
  docToolbar = withToolbarTitle(DairyToolbar as object[], 'Documentos');
  svcToolbar = withToolbarTitle(DairyToolbar as object[], 'Servicios');
  palpToolbar = withToolbarTitle(DairyToolbar as object[], 'Palpaciones');
  birthToolbar = withToolbarTitle(DairyToolbar as object[], 'Partos');
  screenHeight = Math.max(280, contentGridHeight() - 80);
  docGridHeight = 280;
  svcGridHeight = 280;

  headerText = [
    { text: 'Ficha Animal' },
    { text: 'Servicio' },
    { text: 'Palpaciones' },
    { text: 'Partos' },
    { text: 'Vacunaciones' },
    { text: 'Pesos' },
    { text: 'Leche' },
    { text: 'Reubicaciones' },
    { text: 'Ventas' },
    { text: 'Muertes' },
    { text: 'Documentos' },
  ];
  readonly documentsTabIndex = 10;
  movementGridHeight = 320;

  selected: IAnimal | null = null;
  selectedDoc: IAnimalDocument | null = null;
  selectedSvc: IBreedingService | null = null;
  selectedPalp: IPalpation | null = null;
  selectedBirth: IBirth | null = null;
  formEnabled = false;
  docFormEnabled = false;
  svcFormEnabled = false;
  palpFormEnabled = false;
  birthFormEnabled = false;
  pendingFile: File | null = null;
  private readonly selectedAnimalId$ = new BehaviorSubject<number>(0);

  get isSelectedFemale(): boolean {
    if (!this.selected?.animalId) {
      return false;
    }
    const sex = this.selected.sex as unknown;
    return Number(sex) === 1 || sex === true || sex === '1';
  }

  get svcFemaleFieldEnabled(): boolean {
    return this.svcFormEnabled && Number(this.selected?.sex) !== 1;
  }

  get svcMaleFieldEnabled(): boolean {
    return this.svcFormEnabled && Number(this.selected?.sex) !== 2;
  }

  breedFields = { text: 'name', value: 'breedId' };
  pastureFields = { text: 'name', value: 'pastureId' };
  lotFields = { text: 'name', value: 'lotId' };
  animalFields = { text: 'code', value: 'animalId' };
  optionFields = { text: 'text', value: 'value' };

  sexOptions = [
    { text: 'Hembra', value: 1 },
    { text: 'Macho', value: 2 },
    { text: 'Pajuela', value: 3 },
  ];
  entryOptions = [
    { text: 'Compra', value: 1 },
    { text: 'Nacimiento', value: 2 },
  ];
  fatherServiceOptions = [
    { text: 'Monta', value: 1 },
    { text: 'Inseminación (IA)', value: 2 },
  ];
  healthOptions = [
    { text: 'Sano', value: 1 },
    { text: 'Enfermo', value: 2 },
  ];
  currentStatusOptions = [
    { text: 'Activo', value: 1 },
    { text: 'Vendido', value: 2 },
    { text: 'Muerto', value: 3 },
  ];
  inventoryOptions = [
    { text: 'Sin inventariar', value: 0 },
    { text: 'Inventariado', value: 1 },
  ];
  reproOptions = [
    { text: 'Desconocido', value: 0 },
    { text: 'Vacía / Abierta', value: 1 },
    { text: 'Preñada', value: 2 },
    { text: 'Fresca', value: 3 },
    { text: 'Seca', value: 4 },
    { text: 'Descarte', value: 5 },
  ];
  serviceTypeOptions = [
    { text: 'Natural', value: 1 },
    { text: 'Inseminación', value: 2 },
    { text: 'Transferencia embrión', value: 3 },
  ];
  palpResultOptions = [
    { text: 'Desconocido', value: 0 },
    { text: 'Vacía', value: 1 },
    { text: 'Preñada', value: 2 },
    { text: 'Dudosa', value: 3 },
    { text: 'Reabsorción', value: 4 },
  ];

  private readonly emptyAnimal = {
    animalId: 0,
    code: '',
    name: '',
    electronicId: '',
    sex: 1,
    isBreedingMale: false,
    birthDate: null as Date | null,
    entryType: 1,
    entryDate: new Date(),
    breedId: null as number | null,
    motherId: null as number | null,
    fatherId: null as number | null,
    embryoTransfer: false,
    donorId: null as number | null,
    fatherServiceType: 1,
    pastureId: null as number | null,
    lotId: null as number | null,
    reproductiveStatus: 1,
    isCullSelected: false,
    healthStatus: 1,
    currentStatus: 1,
    color: '',
    brandMark: '',
    purchaseWeight: 0,
    purchasePrice: 0,
    origin: '',
    brandCount: null as number | null,
    racialComposition: '',
    exploitationType: '',
    animalQuality: '',
    inventoryStatus: 0,
    inventoryDate: null as Date | null,
    isTattooed: false,
    isBranded: false,
    isDehorned: false,
    registrationNumber: '',
    livestockAssociation: '',
    registrationDate: null as Date | null,
    classification: '',
    registrationType: '',
    notes: '',
  };

  constructor(
    private fb: FormBuilder,
    private animalService: AnimalService,
    private documentService: AnimalDocumentService,
    private breedingApi: BreedingServiceApi,
    private palpationApi: PalpationService,
    private birthApi: BirthService,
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
    this.docCommands = [
      {
        type: 'Delete',
        buttonOption: { cssClass: 'e-btn', iconCss: 'e-trash e-icons' },
      },
    ];
    this.svcCommands = [
      {
        type: 'Delete',
        buttonOption: { cssClass: 'e-btn', iconCss: 'e-trash e-icons' },
      },
    ];
    this.palpCommands = [
      {
        type: 'Delete',
        buttonOption: { cssClass: 'e-btn', iconCss: 'e-trash e-icons' },
      },
    ];
    this.birthCommands = [
      {
        type: 'Delete',
        buttonOption: { cssClass: 'e-btn', iconCss: 'e-trash e-icons' },
      },
    ];

    this.form = this.fb.group({
      animalId: [0],
      code: [''],
      name: [''],
      electronicId: [''],
      sex: [1, Validators.required],
      isBreedingMale: [false],
      birthDate: [null],
      entryType: [1, Validators.required],
      entryDate: [new Date()],
      breedId: [null],
      motherId: [null],
      fatherId: [null],
      embryoTransfer: [false],
      donorId: [null],
      fatherServiceType: [1],
      pastureId: [null, Validators.required],
      lotId: [null],
      reproductiveStatus: [1],
      isCullSelected: [false],
      healthStatus: [1],
      currentStatus: [1],
      color: [''],
      brandMark: [''],
      purchaseWeight: [0],
      purchasePrice: [0],
      origin: [''],
      brandCount: [null],
      racialComposition: [''],
      exploitationType: [''],
      animalQuality: [''],
      inventoryStatus: [0],
      inventoryDate: [null],
      isTattooed: [false],
      isBranded: [false],
      isDehorned: [false],
      registrationNumber: [''],
      livestockAssociation: [''],
      registrationDate: [null],
      classification: [''],
      registrationType: [''],
      notes: [''],
    });

    this.docForm = this.fb.group({
      documentId: [0],
      documentName: ['', Validators.required],
      commentary: [''],
      fileName: [''],
      contentType: [''],
      fileSize: [null],
    });

    this.svcForm = this.fb.group({
      serviceId: [0],
      femaleAnimalId: [null, Validators.required],
      maleAnimalId: [null],
      serviceDate: [new Date(), Validators.required],
      serviceType: [2, Validators.required],
      technician: [''],
      notes: [''],
    });

    this.palpForm = this.fb.group({
      palpationId: [0],
      animalId: [null, Validators.required],
      palpationDate: [new Date(), Validators.required],
      result: [2, Validators.required],
      daysPregnant: [null],
      expectedCalvingDate: [null],
      technician: [''],
      notes: [''],
    });

    this.birthForm = this.fb.group({
      birthId: [0],
      motherId: [null, Validators.required],
      fatherId: [null],
      calfAnimalId: [null],
      birthDate: [new Date(), Validators.required],
      calvesCount: [1, Validators.required],
      ease: [''],
      notes: [''],
    });

    this.animals$ = this.animalService.list$();
    this.breeds$ = this.animalService.breeds$();
    this.pastures$ = this.animalService.pastures$();
    this.lots$ = this.animalService.lots$();
    this.documents$ = this.documentService.list$();
    this.females$ = this.animals$.pipe(
      map((rows) => rows.filter((a) => Number(a.sex) === 1))
    );
    this.males$ = this.animals$.pipe(
      map((rows) => rows.filter((a) => Number(a.sex) === 2))
    );
    this.animalServices$ = combineLatest([
      this.breedingApi.list$(),
      this.selectedAnimalId$,
    ]).pipe(
      map(([services, animalId]) => {
        if (animalId <= 0) {
          return [];
        }
        return services.filter(
          (s) =>
            s.femaleAnimalId === animalId || s.maleAnimalId === animalId
        );
      })
    );
    this.animalPalpations$ = combineLatest([
      this.palpationApi.list$(),
      this.selectedAnimalId$,
    ]).pipe(
      map(([rows, animalId]) =>
        animalId > 0 ? rows.filter((p) => p.animalId === animalId) : []
      )
    );
    this.animalBirths$ = combineLatest([
      this.birthApi.list$(),
      this.selectedAnimalId$,
    ]).pipe(
      map(([rows, animalId]) =>
        animalId > 0 ? rows.filter((b) => b.motherId === animalId) : []
      )
    );
    this.form.get('entryType')?.valueChanges.subscribe(() => {
      this.updateMotherValidator();
    });
    this.updateMotherValidator();
    this.setFormEnabled(false);
    this.setDocFormEnabled(false);
    this.setSvcFormEnabled(false);
    this.setPalpFormEnabled(false);
    this.setBirthFormEnabled(false);
    this.resetForm(false);
    this.animalService.refresh();
  }

  ngAfterViewInit(): void {
    this.animalTabs?.element?.classList.add('e-fill');
  }

  onAnimalTabSelected(args: SelectEventArgs): void {
    if (!this.selected?.animalId) {
      return;
    }
    if (args.selectedIndex === 1) {
      this.breedingApi.refresh();
      this.resetSvcForm(false);
    } else if (args.selectedIndex === 2) {
      this.palpationApi.refresh();
      this.resetPalpForm(false);
    } else if (args.selectedIndex === 3) {
      this.birthApi.refresh();
      this.resetBirthForm(false);
    } else if (args.selectedIndex === this.documentsTabIndex) {
      this.documentService.refresh();
      this.resetDocForm(false);
    }
    this.cdr.markForCheck();
  }

  /** Reubicaciones, ventas y muertes cambian potrero o estado del animal. */
  onMovementChanged(): void {
    this.animalService.refresh();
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

  onDocToolbarClick(args: ClickEventArgs): void {
    const id = this.toolbarItemId(args);
    if (id === 'add') {
      this.startDocCreate();
      args.cancel = true;
    } else if (id === 'edit') {
      this.startDocEdit();
      args.cancel = true;
    }
  }

  onSvcToolbarClick(args: ClickEventArgs): void {
    const id = this.toolbarItemId(args);
    if (id === 'add') {
      this.startSvcCreate();
      args.cancel = true;
    } else if (id === 'edit') {
      this.startSvcEdit();
      args.cancel = true;
    }
  }

  onPalpToolbarClick(args: ClickEventArgs): void {
    const id = this.toolbarItemId(args);
    if (id === 'add') {
      this.startPalpCreate();
      args.cancel = true;
    } else if (id === 'edit') {
      this.startPalpEdit();
      args.cancel = true;
    }
  }

  onBirthToolbarClick(args: ClickEventArgs): void {
    const id = this.toolbarItemId(args);
    if (id === 'add') {
      this.startBirthCreate();
      args.cancel = true;
    } else if (id === 'edit') {
      this.startBirthEdit();
      args.cancel = true;
    }
  }

  onRowSelected(args: RowSelectEventArgs): void {
    const row = args.data as IAnimal;
    if (!row?.animalId) {
      return;
    }
    this.selectAnimal(row, false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as IAnimal | null;
    if (row?.animalId) {
      this.selectAnimal(row, true);
    }
  }

  onDocRowSelected(args: RowSelectEventArgs): void {
    const row = args.data as IAnimalDocument;
    if (!row?.documentId) {
      return;
    }
    this.selectedDoc = row;
    this.patchDocument(row);
    this.setDocFormEnabled(false);
  }

  onDocRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selectedDoc) as IAnimalDocument | null;
    if (row?.documentId) {
      this.selectedDoc = row;
      this.patchDocument(row);
      this.setDocFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IAnimal;
    if (args.commandColumn?.type === 'Delete' && row?.animalId) {
      this.animalService.delete(row.animalId).subscribe();
      this.resetForm(false);
      this.clearDocuments();
      this.clearServices();
      this.clearPalpations();
      this.clearBirths();
    }
  }

  docCommandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IAnimalDocument;
    if (args.commandColumn?.type === 'Delete' && row?.documentId) {
      this.documentService.delete(row.documentId).subscribe(() => {
        this.resetDocForm(false);
      });
    }
  }

  onSvcRowSelected(args: RowSelectEventArgs): void {
    const row = args.data as IBreedingService;
    if (!row?.serviceId) {
      return;
    }
    this.selectedSvc = row;
    this.patchService(row);
    this.setSvcFormEnabled(false);
  }

  onSvcRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selectedSvc) as IBreedingService | null;
    if (row?.serviceId) {
      this.selectedSvc = row;
      this.patchService(row);
      this.setSvcFormEnabled(true);
    }
  }

  svcCommandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IBreedingService;
    if (args.commandColumn?.type === 'Delete' && row?.serviceId) {
      this.breedingApi.delete(row.serviceId).subscribe(() => {
        this.resetSvcForm(false);
      });
    }
  }

  onPalpRowSelected(args: RowSelectEventArgs): void {
    const row = args.data as IPalpation;
    if (!row?.palpationId) {
      return;
    }
    this.selectedPalp = row;
    this.patchPalpation(row);
    this.setPalpFormEnabled(false);
  }

  onPalpRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selectedPalp) as IPalpation | null;
    if (row?.palpationId) {
      if (!this.ensureFemaleForRepro()) {
        return;
      }
      this.selectedPalp = row;
      this.patchPalpation(row);
      this.setPalpFormEnabled(true);
    }
  }

  palpCommandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IPalpation;
    if (args.commandColumn?.type === 'Delete' && row?.palpationId) {
      if (!this.ensureFemaleForRepro()) {
        return;
      }
      this.palpationApi.delete(row.palpationId).subscribe(() => {
        this.resetPalpForm(false);
      });
    }
  }

  onBirthRowSelected(args: RowSelectEventArgs): void {
    const row = args.data as IBirth;
    if (!row?.birthId) {
      return;
    }
    this.selectedBirth = row;
    this.patchBirth(row);
    this.setBirthFormEnabled(false);
  }

  onBirthRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selectedBirth) as IBirth | null;
    if (row?.birthId) {
      if (!this.ensureFemaleForRepro()) {
        return;
      }
      this.selectedBirth = row;
      this.patchBirth(row);
      this.setBirthFormEnabled(true);
    }
  }

  birthCommandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IBirth;
    if (args.commandColumn?.type === 'Delete' && row?.birthId) {
      if (!this.ensureFemaleForRepro()) {
        return;
      }
      this.birthApi.delete(row.birthId).subscribe(() => {
        this.resetBirthForm(false);
      });
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.pendingFile = file;
    if (file) {
      this.docForm.patchValue({
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        fileSize: file.size,
        documentName:
          this.docForm.value.documentName || file.name.replace(/\.[^.]+$/, ''),
      });
    }
    this.cdr.markForCheck();
  }

  save(): void {
    if (!this.formEnabled) {
      this.toastService.showMyToast(
        'Pulse + para crear un animal o Editar para modificarlo.',
        toastType.error
      );
      return;
    }
    this.updateMotherValidator();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastService.showMyToast(
        `Complete los datos requeridos: ${this.missingRequiredLabels().join(', ')}.`,
        toastType.error
      );
      this.cdr.markForCheck();
      return;
    }
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    if (organizationId <= 0) {
      this.toastService.showMyToast(
        'Seleccione una organización de trabajo.',
        toastType.error
      );
      return;
    }
    const raw = this.form.getRawValue();
    const payload: IAnimal = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      birthDate: this.toDateOnly(raw.birthDate),
      entryDate: this.toDateOnly(raw.entryDate),
      inventoryDate: this.toDateOnly(raw.inventoryDate),
      registrationDate: this.toDateOnly(raw.registrationDate),
    };
    this.animalService.save(payload).subscribe((id) => {
      this.resetForm(false);
      if (id > 0) {
        this.documentService.setAnimal(id);
      }
    });
  }

  fieldError(name: string): string {
    const control = this.form.get(name);
    if (!control || !control.invalid || (!control.touched && !control.dirty)) {
      return '';
    }
    return 'e-error';
  }

  saveDocument(): void {
    if (!this.docFormEnabled) {
      return;
    }
    if (!this.selected?.animalId) {
      this.toastService.showMyToast(
        'Seleccione un animal antes de agregar documentos.',
        toastType.error
      );
      return;
    }
    if (this.docForm.invalid) {
      this.docForm.markAllAsTouched();
      return;
    }
    const isNew = !this.docForm.value.documentId;
    if (isNew && !this.pendingFile) {
      this.toastService.showMyToast(
        'Seleccione un archivo (imagen, PDF, CSV, etc.).',
        toastType.error
      );
      return;
    }

    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    const raw = this.docForm.getRawValue();

    const finish = (blobBase64: string | null) => {
      const payload: IAnimalDocument = {
        documentId: raw.documentId || 0,
        organizationId,
        animalId: this.selected!.animalId,
        documentName: raw.documentName,
        commentary: raw.commentary,
        fileName: raw.fileName,
        contentType: raw.contentType,
        fileSize: raw.fileSize,
        blobBase64,
        createdBy: 'dairy.dev',
      };
      this.documentService.save(payload).subscribe(() => {
        this.resetDocForm(false);
        this.pendingFile = null;
      });
    };

    if (this.pendingFile) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        finish(result);
      };
      reader.readAsDataURL(this.pendingFile);
    } else {
      finish(null);
    }
  }

  downloadSelectedDoc(): void {
    if (!this.selectedDoc?.documentId) {
      return;
    }
    this.documentService
      .download(this.selectedDoc.documentId, this.selectedDoc.fileName)
      .subscribe();
  }

  cancelEdit(): void {
    if (this.selected?.animalId) {
      this.patchAnimal(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  cancelDocEdit(): void {
    if (this.selectedDoc?.documentId) {
      this.patchDocument(this.selectedDoc);
      this.setDocFormEnabled(false);
    } else {
      this.resetDocForm(false);
    }
    this.pendingFile = null;
  }

  saveService(): void {
    if (!this.svcFormEnabled) {
      return;
    }
    if (!this.selected?.animalId) {
      this.toastService.showMyToast(
        'Seleccione un animal antes de registrar servicios.',
        toastType.error
      );
      return;
    }
    if (this.svcForm.invalid) {
      this.svcForm.markAllAsTouched();
      return;
    }
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    const raw = this.svcForm.getRawValue();
    const animalId = this.selected.animalId;
    if (
      Number(raw.femaleAnimalId) !== animalId &&
      Number(raw.maleAnimalId) !== animalId
    ) {
      this.toastService.showMyToast(
        'El servicio debe incluir al animal seleccionado (hembra o macho).',
        toastType.error
      );
      return;
    }
    const payload: IBreedingService = {
      ...raw,
      organizationId,
      createdBy: 'dairy.dev',
      serviceDate: raw.serviceDate
        ? new Date(raw.serviceDate).toISOString().slice(0, 10)
        : null,
    };
    this.breedingApi.save(payload).subscribe(() => this.resetSvcForm(false));
  }

  cancelSvcEdit(): void {
    if (this.selectedSvc?.serviceId) {
      this.patchService(this.selectedSvc);
      this.setSvcFormEnabled(false);
    } else {
      this.resetSvcForm(false);
    }
  }

  savePalpation(): void {
    if (!this.palpFormEnabled) {
      return;
    }
    if (!this.ensureFemaleForRepro()) {
      return;
    }
    if (this.palpForm.invalid) {
      this.palpForm.markAllAsTouched();
      return;
    }
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    const raw = this.palpForm.getRawValue();
    const payload: IPalpation = {
      ...raw,
      animalId: this.selected!.animalId,
      organizationId,
      createdBy: 'dairy.dev',
      palpationDate: this.toDateOnly(raw.palpationDate),
      expectedCalvingDate: this.toDateOnly(raw.expectedCalvingDate),
    };
    this.palpationApi.save(payload).subscribe(() => this.resetPalpForm(false));
  }

  cancelPalpEdit(): void {
    if (this.selectedPalp?.palpationId) {
      this.patchPalpation(this.selectedPalp);
      this.setPalpFormEnabled(false);
    } else {
      this.resetPalpForm(false);
    }
  }

  saveBirth(): void {
    if (!this.birthFormEnabled) {
      return;
    }
    if (!this.ensureFemaleForRepro()) {
      return;
    }
    if (this.birthForm.invalid) {
      this.birthForm.markAllAsTouched();
      return;
    }
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    const raw = this.birthForm.getRawValue();
    const payload: IBirth = {
      ...raw,
      motherId: this.selected!.animalId,
      organizationId,
      createdBy: 'dairy.dev',
      birthDate: this.toDateOnly(raw.birthDate),
    };
    this.birthApi.save(payload).subscribe(() => this.resetBirthForm(false));
  }

  cancelBirthEdit(): void {
    if (this.selectedBirth?.birthId) {
      this.patchBirth(this.selectedBirth);
      this.setBirthFormEnabled(false);
    } else {
      this.resetBirthForm(false);
    }
  }

  private selectAnimal(row: IAnimal, enableForm: boolean): void {
    this.selected = { ...row };
    this.selectedAnimalId$.next(row.animalId);
    this.patchAnimal(row);
    this.setFormEnabled(enableForm);
    this.loadDocuments(row.animalId);
    this.resetSvcForm(false);
    this.resetPalpForm(false);
    this.resetBirthForm(false);
    // Keep ficha visible when picking an animal; avoid forcing tab if already there.
    if ((this.animalTabs?.selectedItem ?? 0) !== 0) {
      this.animalTabs?.select(0);
    }
    this.breedingApi.refresh();
    this.palpationApi.refresh();
    this.birthApi.refresh();
    this.cdr.markForCheck();
  }

  private ensureFemaleForRepro(): boolean {
    if (!this.selected?.animalId) {
      this.toastService.showMyToast(
        'Seleccione un animal hembra primero.',
        toastType.error
      );
      return false;
    }
    if (!this.isSelectedFemale) {
      this.toastService.showMyToast(
        'Palpaciones y partos solo aplican a animales con sexo Hembra.',
        toastType.error
      );
      return false;
    }
    return true;
  }

  private loadDocuments(animalId: number): void {
    this.documentService.setAnimal(animalId);
    this.documentService.refresh();
    this.resetDocForm(false);
  }

  private clearDocuments(): void {
    this.documentService.setAnimal(0);
    this.documentService.refresh();
    this.resetDocForm(false);
  }

  private clearServices(): void {
    this.selectedAnimalId$.next(0);
    this.resetSvcForm(false);
  }

  private clearPalpations(): void {
    this.resetPalpForm(false);
  }

  private clearBirths(): void {
    this.resetBirthForm(false);
  }

  private patchAnimal(row: IAnimal): void {
    this.form.patchValue({
      ...row,
      birthDate: row.birthDate ? new Date(row.birthDate) : null,
      entryDate: row.entryDate ? new Date(row.entryDate) : null,
      inventoryDate: row.inventoryDate ? new Date(row.inventoryDate) : null,
      registrationDate: row.registrationDate
        ? new Date(row.registrationDate)
        : null,
      isBreedingMale: !!row.isBreedingMale,
      embryoTransfer: !!row.embryoTransfer,
      isCullSelected: !!row.isCullSelected,
      isTattooed: !!row.isTattooed,
      isBranded: !!row.isBranded,
      isDehorned: !!row.isDehorned,
    });
  }

  private patchDocument(row: IAnimalDocument): void {
    this.docForm.patchValue({
      documentId: row.documentId,
      documentName: row.documentName,
      commentary: row.commentary ?? '',
      fileName: row.fileName ?? '',
      contentType: row.contentType ?? '',
      fileSize: row.fileSize ?? null,
    });
    this.pendingFile = null;
  }

  private patchService(row: IBreedingService): void {
    this.svcForm.patchValue({
      ...row,
      serviceDate: row.serviceDate ? new Date(row.serviceDate) : null,
    });
  }

  private patchPalpation(row: IPalpation): void {
    this.palpForm.patchValue({
      ...row,
      palpationDate: row.palpationDate ? new Date(row.palpationDate) : null,
      expectedCalvingDate: row.expectedCalvingDate
        ? new Date(row.expectedCalvingDate)
        : null,
    });
  }

  private patchBirth(row: IBirth): void {
    this.birthForm.patchValue({
      ...row,
      birthDate: row.birthDate ? new Date(row.birthDate) : null,
    });
  }

  private startCreate(): void {
    this.selected = null;
    this.selectedAnimalId$.next(0);
    this.form.reset({ ...this.emptyAnimal });
    this.updateMotherValidator();
    this.grid?.clearSelection();
    this.clearDocuments();
    this.resetSvcForm(false);
    this.resetPalpForm(false);
    this.resetBirthForm(false);
    this.animalTabs?.select(0);
    this.setFormEnabled(true);
  }

  private startEdit(): void {
    if (!this.selected?.animalId) {
      this.toastService.showMyToast(
        'Seleccione un registro para editar.',
        toastType.error
      );
      return;
    }
    this.setFormEnabled(true);
  }

  private startDocCreate(): void {
    if (!this.selected?.animalId) {
      this.toastService.showMyToast(
        'Seleccione un animal para agregar documentos.',
        toastType.error
      );
      return;
    }
    this.selectedDoc = null;
    this.docForm.reset({
      documentId: 0,
      documentName: '',
      commentary: '',
      fileName: '',
      contentType: '',
      fileSize: null,
    });
    this.pendingFile = null;
    this.docGrid?.clearSelection();
    this.setDocFormEnabled(true);
  }

  private startDocEdit(): void {
    if (!this.selectedDoc?.documentId) {
      this.toastService.showMyToast(
        'Seleccione un documento para editar.',
        toastType.error
      );
      return;
    }
    this.setDocFormEnabled(true);
  }

  private startSvcCreate(): void {
    if (!this.selected?.animalId) {
      this.toastService.showMyToast(
        'Seleccione un animal para agregar servicios.',
        toastType.error
      );
      return;
    }
    const isFemale = Number(this.selected.sex) === 1;
    const isMale = Number(this.selected.sex) === 2;
    this.selectedSvc = null;
    this.svcForm.reset({
      serviceId: 0,
      femaleAnimalId: isFemale ? this.selected.animalId : null,
      maleAnimalId: isMale ? this.selected.animalId : null,
      serviceDate: new Date(),
      serviceType: 2,
      technician: '',
      notes: '',
    });
    this.svcGrid?.clearSelection();
    this.setSvcFormEnabled(true);
    this.applyServiceAnimalRoleLock();
  }

  private startSvcEdit(): void {
    if (!this.selectedSvc?.serviceId) {
      this.toastService.showMyToast(
        'Seleccione un servicio para editar.',
        toastType.error
      );
      return;
    }
    this.setSvcFormEnabled(true);
  }

  private startPalpCreate(): void {
    if (!this.ensureFemaleForRepro()) {
      return;
    }
    this.selectedPalp = null;
    this.palpForm.reset({
      palpationId: 0,
      animalId: this.selected!.animalId,
      palpationDate: new Date(),
      result: 2,
      daysPregnant: null,
      expectedCalvingDate: null,
      technician: '',
      notes: '',
    });
    this.palpGrid?.clearSelection();
    this.setPalpFormEnabled(true);
  }

  private startPalpEdit(): void {
    if (!this.ensureFemaleForRepro()) {
      return;
    }
    if (!this.selectedPalp?.palpationId) {
      this.toastService.showMyToast(
        'Seleccione una palpación para editar.',
        toastType.error
      );
      return;
    }
    this.setPalpFormEnabled(true);
  }

  private startBirthCreate(): void {
    if (!this.ensureFemaleForRepro()) {
      return;
    }
    this.selectedBirth = null;
    this.birthForm.reset({
      birthId: 0,
      motherId: this.selected!.animalId,
      fatherId: null,
      calfAnimalId: null,
      birthDate: new Date(),
      calvesCount: 1,
      ease: '',
      notes: '',
    });
    this.birthGrid?.clearSelection();
    this.setBirthFormEnabled(true);
  }

  private startBirthEdit(): void {
    if (!this.ensureFemaleForRepro()) {
      return;
    }
    if (!this.selectedBirth?.birthId) {
      this.toastService.showMyToast(
        'Seleccione un parto para editar.',
        toastType.error
      );
      return;
    }
    this.setBirthFormEnabled(true);
  }

  private resetForm(enable: boolean): void {
    this.selected = null;
    this.selectedAnimalId$.next(0);
    this.form.reset({ ...this.emptyAnimal });
    this.grid?.clearSelection();
    this.setFormEnabled(enable);
  }

  private resetDocForm(enable: boolean): void {
    this.selectedDoc = null;
    this.docForm.reset({
      documentId: 0,
      documentName: '',
      commentary: '',
      fileName: '',
      contentType: '',
      fileSize: null,
    });
    this.pendingFile = null;
    this.docGrid?.clearSelection();
    this.setDocFormEnabled(enable);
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

  private setDocFormEnabled(enabled: boolean): void {
    this.docFormEnabled = enabled;
    if (enabled) {
      this.docForm.enable({ emitEvent: false });
    } else {
      this.docForm.disable({ emitEvent: false });
    }
    this.cdr.markForCheck();
  }

  private resetSvcForm(enable: boolean): void {
    this.selectedSvc = null;
    this.svcForm.reset({
      serviceId: 0,
      femaleAnimalId: null,
      maleAnimalId: null,
      serviceDate: new Date(),
      serviceType: 2,
      technician: '',
      notes: '',
    });
    this.svcGrid?.clearSelection();
    this.setSvcFormEnabled(enable);
  }

  private setSvcFormEnabled(enabled: boolean): void {
    this.svcFormEnabled = enabled;
    if (enabled) {
      this.svcForm.enable({ emitEvent: false });
      this.applyServiceAnimalRoleLock();
    } else {
      this.svcForm.disable({ emitEvent: false });
    }
    this.cdr.markForCheck();
  }

  /** El animal de la ficha queda fijo como hembra o macho del servicio. */
  private applyServiceAnimalRoleLock(): void {
    if (!this.svcFormEnabled || !this.selected?.animalId) {
      return;
    }
    const animalId = this.selected.animalId;
    const sex = Number(this.selected.sex);
    const femaleCtrl = this.svcForm.get('femaleAnimalId');
    const maleCtrl = this.svcForm.get('maleAnimalId');
    if (sex === 1) {
      femaleCtrl?.setValue(animalId, { emitEvent: false });
      femaleCtrl?.disable({ emitEvent: false });
      maleCtrl?.enable({ emitEvent: false });
    } else if (sex === 2) {
      maleCtrl?.setValue(animalId, { emitEvent: false });
      maleCtrl?.disable({ emitEvent: false });
      femaleCtrl?.enable({ emitEvent: false });
    } else {
      femaleCtrl?.enable({ emitEvent: false });
      maleCtrl?.enable({ emitEvent: false });
    }
  }

  private resetPalpForm(enable: boolean): void {
    this.selectedPalp = null;
    this.palpForm.reset({
      palpationId: 0,
      animalId: this.isSelectedFemale ? this.selected!.animalId : null,
      palpationDate: new Date(),
      result: 2,
      daysPregnant: null,
      expectedCalvingDate: null,
      technician: '',
      notes: '',
    });
    this.palpGrid?.clearSelection();
    this.setPalpFormEnabled(enable);
  }

  private setPalpFormEnabled(enabled: boolean): void {
    this.palpFormEnabled = enabled;
    if (enabled) {
      this.palpForm.enable({ emitEvent: false });
      this.palpForm
        .get('animalId')
        ?.setValue(this.selected?.animalId ?? null, { emitEvent: false });
      this.palpForm.get('animalId')?.disable({ emitEvent: false });
    } else {
      this.palpForm.disable({ emitEvent: false });
    }
    this.cdr.markForCheck();
  }

  private resetBirthForm(enable: boolean): void {
    this.selectedBirth = null;
    this.birthForm.reset({
      birthId: 0,
      motherId: this.isSelectedFemale ? this.selected!.animalId : null,
      fatherId: null,
      calfAnimalId: null,
      birthDate: new Date(),
      calvesCount: 1,
      ease: '',
      notes: '',
    });
    this.birthGrid?.clearSelection();
    this.setBirthFormEnabled(enable);
  }

  private setBirthFormEnabled(enabled: boolean): void {
    this.birthFormEnabled = enabled;
    if (enabled) {
      this.birthForm.enable({ emitEvent: false });
      this.birthForm
        .get('motherId')
        ?.setValue(this.selected?.animalId ?? null, { emitEvent: false });
      this.birthForm.get('motherId')?.disable({ emitEvent: false });
    } else {
      this.birthForm.disable({ emitEvent: false });
    }
    this.cdr.markForCheck();
  }

  private updateMotherValidator(): void {
    const mother = this.form.get('motherId');
    if (!mother) {
      return;
    }
    const isBirth = Number(this.form.get('entryType')?.value) === 2;
    mother.setValidators(isBirth ? [Validators.required] : []);
    mother.updateValueAndValidity({ emitEvent: false });
  }

  private missingRequiredLabels(): string[] {
    const labels: Array<{ name: string; label: string }> = [
      { name: 'pastureId', label: 'potrero' },
      { name: 'sex', label: 'sexo' },
      { name: 'entryType', label: 'ingreso' },
    ];
    if (Number(this.form.get('entryType')?.value) === 2) {
      labels.push({ name: 'motherId', label: 'código madre (nacimiento)' });
    }
    return labels
      .filter((item) => this.form.get(item.name)?.invalid)
      .map((item) => item.label);
  }

  private toDateOnly(value: unknown): string | null {
    if (!value) {
      return null;
    }
    return new Date(value as string | Date).toISOString().slice(0, 10);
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
