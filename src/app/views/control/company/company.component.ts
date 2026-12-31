import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  CommandClickEventArgs,
  CommandModel,
  GridAllModule,
  GridComponent,
  RecordDoubleClickEventArgs,
  RowSelectEventArgs,
} from '@syncfusion/ej2-angular-grids';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import {
  ChangeEventArgs,
  DropDownListModule,
} from '@syncfusion/ej2-angular-dropdowns';
import {
  NumericTextBoxModule,
  TextBoxModule,
} from '@syncfusion/ej2-angular-inputs';
import {
  ClickEventArgs,
  TabModule,
  ToolbarModule,
} from '@syncfusion/ej2-angular-navigations';
import DairyToolbar from '@assets/json/dairy-toolbar.json';
import { withToolbarTitle } from '@shared/utils/grid-toolbar';
import { contentGridHeight } from '@shared/utils/layout';
import { ApplicationService } from '@shared/services/applicattionService';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import { SectorsComponent } from '@views/dairy/sectors/sectors.component';
import { PasturesComponent } from '@views/dairy/pastures/pastures.component';
import { LotsComponent } from '@views/dairy/lots/lots.component';
import { BreedsComponent } from '@views/dairy/breeds/breeds.component';
import { ControlService } from '../control.service';
import { IDairyOrganization, IFarm } from '../control.models';

const EMPTY_COMPANY: IDairyOrganization = {
  organizationId: 0,
  code: '',
  name: '',
  legalName: '',
  taxId: '',
  address: '',
  city: '',
  province: '',
  country: '',
  phone: '',
  email: '',
  website: '',
  legalRepresentative: '',
  notes: '',
};

const EMPTY_FARM = {
  farmId: 0,
  code: '',
  name: '',
  location: '',
  province: '',
  areaHa: null,
  manager: '',
  phone: '',
  email: '',
  notes: '',
};

@Component({
  selector: 'llion-control-company',
  templateUrl: './company.component.html',
  styleUrls: [
    '../../dairy/shared/dairy-crud.scss',
    './company.component.scss',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    GridAllModule,
    ToolbarModule,
    TabModule,
    TextBoxModule,
    NumericTextBoxModule,
    DropDownListModule,
    ButtonModule,
    SectorsComponent,
    PasturesComponent,
    LotsComponent,
    BreedsComponent,
  ],
})
export class CompanyComponent implements OnInit {
  @ViewChild('companyGrid') companyGrid!: GridComponent;
  @ViewChild('farmGrid') farmGrid!: GridComponent;

  headerText = [
    { text: 'Empresas' },
    { text: 'Fincas' },
    { text: 'Sectores' },
    { text: 'Potreros' },
    { text: 'Lotes' },
    { text: 'Razas' },
  ];

  commands!: CommandModel[];

  organizations: IDairyOrganization[] = [];
  selectedOrganizationId = 0;
  organizationFields = { text: 'name', value: 'organizationId' };
  companyForm!: FormGroup;
  companyEditing = false;
  selectedCompany: IDairyOrganization | null = null;
  companyToolbar = withToolbarTitle(DairyToolbar as object[], 'Empresas');

  farms: IFarm[] = [];
  selectedFarmId = 0;
  farmFields = { text: 'label', value: 'farmId' };
  farmOptions: { farmId: number; label: string }[] = [];
  farmForm!: FormGroup;
  farmEditing = false;
  selectedFarm: IFarm | null = null;
  farmToolbar = withToolbarTitle(DairyToolbar as object[], 'Fincas');

  gridHeight = Math.max(240, contentGridHeight() - 110);

  constructor(
    private fb: FormBuilder,
    private controlService: ControlService,
    private applicationService: ApplicationService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  get selectedOrganizationName(): string {
    return (
      this.organizations.find((o) => o.organizationId === this.selectedOrganizationId)
        ?.name ?? ''
    );
  }

  ngOnInit(): void {
    this.commands = [
      {
        type: 'Delete',
        buttonOption: { cssClass: 'e-btn', iconCss: 'e-trash e-icons' },
      },
    ];
    this.companyForm = this.fb.group({
      organizationId: [0],
      code: [''],
      name: ['', Validators.required],
      legalName: [''],
      taxId: [''],
      address: [''],
      city: [''],
      province: [''],
      country: [''],
      phone: [''],
      email: [''],
      website: [''],
      legalRepresentative: [''],
      notes: [''],
    });
    this.farmForm = this.fb.group({
      farmId: [0],
      code: [''],
      name: ['', Validators.required],
      location: [''],
      province: [''],
      areaHa: [null],
      manager: [''],
      phone: [''],
      email: [''],
      notes: [''],
    });
    this.companyForm.disable({ emitEvent: false });
    this.farmForm.disable({ emitEvent: false });
    this.selectedOrganizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    this.selectedFarmId = this.applicationService.workingFarm?.farmId ?? 0;
    this.loadOrganizations();
  }

  // ---- Empresa / Finca seleccionadas ----

  onOrganizationChange(args: ChangeEventArgs): void {
    const organizationId = Number(args.value) || 0;
    if (organizationId !== this.selectedOrganizationId) {
      this.selectOrganization(organizationId);
    }
  }

  onFarmChange(args: ChangeEventArgs): void {
    this.selectedFarmId = Number(args.value) || 0;
    this.cdr.markForCheck();
  }

  // ---- Empresas ----

  onCompanyToolbarClick(args: ClickEventArgs): void {
    const id = this.toolbarItemId(args);
    if (id === 'add') {
      this.selectedCompany = null;
      this.companyGrid?.clearSelection();
      this.companyForm.reset(EMPTY_COMPANY);
      this.setCompanyEditing(true);
      args.cancel = true;
    } else if (id === 'edit') {
      if (!this.selectedCompany?.organizationId) {
        this.toastService.showMyToast(
          'Seleccione una empresa para editar.',
          toastType.error
        );
      } else {
        this.setCompanyEditing(true);
      }
      args.cancel = true;
    }
  }

  onCompanySelected(args: RowSelectEventArgs): void {
    const row = args.data as IDairyOrganization;
    if (!row?.organizationId) {
      return;
    }
    this.showCompany(row);
    this.setCompanyEditing(false);
    if (row.organizationId !== this.selectedOrganizationId) {
      this.selectOrganization(row.organizationId);
    }
  }

  onCompanyDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selectedCompany) as IDairyOrganization | null;
    if (row?.organizationId) {
      this.showCompany(row);
      this.setCompanyEditing(true);
    }
  }

  onCompanyCommand(args: CommandClickEventArgs): void {
    const row = args.rowData as IDairyOrganization;
    if (args.commandColumn?.type === 'Delete' && row?.organizationId) {
      this.controlService.deleteOrganization(row.organizationId).subscribe(() => {
        this.selectedCompany = null;
        this.companyForm.reset(EMPTY_COMPANY);
        this.setCompanyEditing(false);
        if (this.selectedOrganizationId === row.organizationId) {
          this.selectedOrganizationId = 0;
        }
        this.loadOrganizations();
        this.applicationService.refreshAvailableContext();
      });
    }
  }

  saveCompany(): void {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }
    const payload: IDairyOrganization = this.companyForm.getRawValue();
    this.controlService.saveOrganization(payload).subscribe((organizationId) => {
      this.setCompanyEditing(false);
      this.selectedOrganizationId = organizationId || this.selectedOrganizationId;
      this.loadOrganizations();
      this.applicationService.refreshAvailableContext();
    });
  }

  cancelCompany(): void {
    this.companyForm.reset(this.selectedCompany ?? EMPTY_COMPANY);
    this.setCompanyEditing(false);
  }

  // ---- Fincas ----

  onFarmToolbarClick(args: ClickEventArgs): void {
    const id = this.toolbarItemId(args);
    if (id === 'add') {
      if (this.selectedOrganizationId <= 0) {
        this.toastService.showMyToast('Seleccione una empresa.', toastType.error);
      } else {
        this.selectedFarm = null;
        this.farmGrid?.clearSelection();
        this.farmForm.reset(EMPTY_FARM);
        this.setFarmEditing(true);
      }
      args.cancel = true;
    } else if (id === 'edit') {
      if (!this.selectedFarm?.farmId) {
        this.toastService.showMyToast(
          'Seleccione una finca para editar.',
          toastType.error
        );
      } else {
        this.setFarmEditing(true);
      }
      args.cancel = true;
    }
  }

  onFarmSelected(args: RowSelectEventArgs): void {
    const row = args.data as IFarm;
    if (!row?.farmId) {
      return;
    }
    this.selectedFarm = row;
    this.farmForm.reset({ ...EMPTY_FARM, ...row });
    this.setFarmEditing(false);
  }

  onFarmDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selectedFarm) as IFarm | null;
    if (row?.farmId) {
      this.selectedFarm = row;
      this.farmForm.reset({ ...EMPTY_FARM, ...row });
      this.setFarmEditing(true);
    }
  }

  onFarmCommand(args: CommandClickEventArgs): void {
    const row = args.rowData as IFarm;
    if (args.commandColumn?.type === 'Delete' && row?.farmId) {
      this.controlService.deleteFarm(row.farmId).subscribe(() => {
        this.selectedFarm = null;
        this.farmForm.reset(EMPTY_FARM);
        this.setFarmEditing(false);
        this.loadFarms();
        this.applicationService.refreshAvailableContext();
      });
    }
  }

  saveFarm(): void {
    if (this.farmForm.invalid) {
      this.farmForm.markAllAsTouched();
      return;
    }
    const payload: IFarm = {
      ...this.farmForm.getRawValue(),
      organizationId: this.selectedOrganizationId,
    };
    this.controlService.saveFarm(payload).subscribe((farmId) => {
      this.selectedFarm = null;
      this.farmForm.reset(EMPTY_FARM);
      this.setFarmEditing(false);
      if (!this.selectedFarmId && farmId) {
        this.selectedFarmId = farmId;
      }
      this.loadFarms();
      this.applicationService.refreshAvailableContext();
    });
  }

  cancelFarm(): void {
    this.farmForm.reset(this.selectedFarm ? { ...EMPTY_FARM, ...this.selectedFarm } : EMPTY_FARM);
    this.setFarmEditing(false);
  }

  // ---- Carga ----

  private loadOrganizations(): void {
    this.controlService.getOrganizations().subscribe((organizations) => {
      this.organizations = organizations;
      const current =
        organizations.find((o) => o.organizationId === this.selectedOrganizationId) ??
        organizations[0] ??
        null;
      this.selectedOrganizationId = current?.organizationId ?? 0;
      this.showCompany(current);
      this.cdr.markForCheck();
      this.loadFarms();
    });
  }

  private selectOrganization(organizationId: number): void {
    this.selectedOrganizationId = organizationId;
    this.selectedFarmId = 0;
    this.selectedFarm = null;
    this.farmForm.reset(EMPTY_FARM);
    this.setFarmEditing(false);
    if (!this.companyEditing) {
      this.showCompany(
        this.organizations.find((o) => o.organizationId === organizationId) ?? null
      );
    }
    this.loadFarms();
  }

  private loadFarms(): void {
    if (this.selectedOrganizationId <= 0) {
      this.setFarms([]);
      return;
    }
    this.controlService
      .getFarms(this.selectedOrganizationId)
      .subscribe((farms) => this.setFarms(farms));
  }

  private setFarms(farms: IFarm[]): void {
    this.farms = farms;
    this.farmOptions = farms.map((f) => ({
      farmId: f.farmId,
      label: `${f.code} · ${f.name}`,
    }));
    if (!farms.some((f) => f.farmId === this.selectedFarmId)) {
      this.selectedFarmId = farms[0]?.farmId ?? 0;
    }
    this.cdr.markForCheck();
  }

  private showCompany(company: IDairyOrganization | null): void {
    this.selectedCompany = company;
    this.companyForm.reset({ ...EMPTY_COMPANY, ...(company ?? {}) });
    this.companyForm.disable({ emitEvent: false });
  }

  private setCompanyEditing(enabled: boolean): void {
    this.companyEditing = enabled;
    if (enabled) {
      this.companyForm.enable({ emitEvent: false });
    } else {
      this.companyForm.disable({ emitEvent: false });
    }
    this.cdr.markForCheck();
  }

  private setFarmEditing(enabled: boolean): void {
    this.farmEditing = enabled;
    if (enabled) {
      this.farmForm.enable({ emitEvent: false });
    } else {
      this.farmForm.disable({ emitEvent: false });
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
