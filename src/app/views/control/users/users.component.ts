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
import {
  ButtonModule,
  ChangeEventArgs as CheckBoxChangeEventArgs,
  CheckBoxModule,
} from '@syncfusion/ej2-angular-buttons';
import {
  ChangeEventArgs as DropDownChangeEventArgs,
  DropDownListModule,
} from '@syncfusion/ej2-angular-dropdowns';
import { TextBoxModule } from '@syncfusion/ej2-angular-inputs';
import {
  ClickEventArgs,
  ToolbarModule,
} from '@syncfusion/ej2-angular-navigations';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import DairyToolbar from '@assets/json/dairy-toolbar.json';
import { withToolbarTitle } from '@shared/utils/grid-toolbar';
import { contentGridHeight } from '@shared/utils/layout';
import { ApplicationService } from '@shared/services/applicattionService';
import { ToastService } from '@shared/services/toastService';
import { toastType } from '@shared/enums/enums';
import { ControlService } from '../control.service';
import { IDairyOrganization, IDairyUser, IFarm } from '../control.models';

type UserRow = IDairyUser & { roleName: string; statusName: string };

interface FarmGroup {
  organization: IDairyOrganization;
  farms: IFarm[];
}

const EMPTY_USER = {
  userId: 0,
  organizationId: null,
  defaultFarmId: null,
  userName: '',
  fullName: '',
  email: '',
  phone: '',
  jobTitle: '',
  role: 2,
  isActive: true,
  notes: '',
  password: '',
};

@Component({
  selector: 'llion-control-users',
  templateUrl: './users.component.html',
  styleUrls: ['../../dairy/shared/dairy-crud.scss', './users.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    GridAllModule,
    ToolbarModule,
    TextBoxModule,
    DropDownListModule,
    CheckBoxModule,
    ButtonModule,
    FontAwesomeModule,
  ],
})
export class UsersComponent implements OnInit {
  @ViewChild('grid') grid!: GridComponent;

  users: UserRow[] = [];
  organizations: IDairyOrganization[] = [];
  farms: IFarm[] = [];
  farmGroups: FarmGroup[] = [];
  defaultFarmOptions: { farmId: number; label: string }[] = [];
  assignedFarmIds = new Set<number>();

  form!: FormGroup;
  commands!: CommandModel[];
  toolbar = withToolbarTitle(DairyToolbar as object[], 'Usuarios');
  screenHeight = contentGridHeight();
  selected: IDairyUser | null = null;
  formEnabled = false;
  showPassword = false;
  readonly faEye = faEye;
  readonly faEyeSlash = faEyeSlash;

  roles = [
    { id: 1, name: 'SystemAdmin' },
    { id: 2, name: 'Usuario' },
  ];
  roleFields = { text: 'name', value: 'id' };
  organizationFields = { text: 'name', value: 'organizationId' };
  farmFields = { text: 'label', value: 'farmId' };

  constructor(
    private fb: FormBuilder,
    private controlService: ControlService,
    private applicationService: ApplicationService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  get isAdminRole(): boolean {
    return Number(this.form?.get('role')?.value) === 1;
  }

  ngOnInit(): void {
    this.commands = [
      {
        type: 'Delete',
        buttonOption: { cssClass: 'e-btn', iconCss: 'e-trash e-icons' },
      },
    ];
    this.form = this.fb.group({
      userId: [0],
      organizationId: [null, Validators.required],
      defaultFarmId: [null, Validators.required],
      userName: ['', Validators.required],
      fullName: ['', Validators.required],
      email: [''],
      phone: [''],
      jobTitle: [''],
      role: [2, Validators.required],
      isActive: [true],
      notes: [''],
      password: [''],
    });
    this.resetForm(false);
    forkJoin([
      this.controlService.getOrganizations(),
      this.controlService.getFarms(0),
    ]).subscribe(([organizations, farms]) => {
      this.organizations = organizations;
      this.farms = farms;
      this.farmGroups = organizations
        .map((organization) => ({
          organization,
          farms: farms.filter((f) => f.organizationId === organization.organizationId),
        }))
        .filter((group) => group.farms.length > 0);
      this.refreshDefaultFarmOptions();
      this.cdr.markForCheck();
    });
    this.loadUsers();
  }

  onToolbarClick(args: ClickEventArgs): void {
    const id = this.toolbarItemId(args);
    if (id === 'add') {
      this.resetForm(true);
      args.cancel = true;
    } else if (id === 'edit') {
      if (!this.selected?.userId) {
        this.toastService.showMyToast(
          'Seleccione un usuario para editar.',
          toastType.error
        );
      } else {
        this.setFormEnabled(true);
      }
      args.cancel = true;
    }
  }

  onRowSelected(args: RowSelectEventArgs): void {
    const row = args.data as IDairyUser;
    if (!row?.userId) {
      return;
    }
    this.patch(row);
    this.setFormEnabled(false);
  }

  onRecordDoubleClick(args: RecordDoubleClickEventArgs): void {
    const row = (args.rowData ?? this.selected) as IDairyUser | null;
    if (row?.userId) {
      this.patch(row);
      this.setFormEnabled(true);
    }
  }

  commandClick(args: CommandClickEventArgs): void {
    const row = args.rowData as IDairyUser;
    if (args.commandColumn?.type === 'Delete' && row?.userId) {
      this.controlService.deleteUser(row.userId).subscribe(() => {
        this.resetForm(false);
        this.loadUsers();
      });
    }
  }

  onDefaultOrganizationChange(args: DropDownChangeEventArgs): void {
    if (!args.isInteracted) {
      return;
    }
    this.refreshDefaultFarmOptions();
    const current = Number(this.form.get('defaultFarmId')?.value) || 0;
    if (!this.defaultFarmOptions.some((f) => f.farmId === current)) {
      this.form.patchValue({ defaultFarmId: this.defaultFarmOptions[0]?.farmId ?? null });
      this.markDefaultFarmAssigned();
    }
    this.cdr.markForCheck();
  }

  onDefaultFarmChange(args: DropDownChangeEventArgs): void {
    if (args.isInteracted) {
      this.markDefaultFarmAssigned();
      this.cdr.markForCheck();
    }
  }

  isFarmAssigned(farmId: number): boolean {
    return this.isAdminRole || this.assignedFarmIds.has(farmId);
  }

  isDefaultFarm(farmId: number): boolean {
    return Number(this.form.get('defaultFarmId')?.value) === farmId;
  }

  onFarmToggle(farmId: number, args: CheckBoxChangeEventArgs): void {
    if (args.checked) {
      this.assignedFarmIds.add(farmId);
    } else {
      this.assignedFarmIds.delete(farmId);
    }
  }

  save(): void {
    if (!this.formEnabled) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastService.showMyToast(
        'Complete usuario, nombre, empresa y finca por defecto.',
        toastType.error
      );
      return;
    }
    const { password, ...values } = this.form.getRawValue();
    const isNew = !values.userId;
    const newPassword = String(password ?? '').trim();
    if (isNew && !newPassword) {
      this.toastService.showMyToast(
        'Indique una contraseña para el nuevo usuario.',
        toastType.error
      );
      return;
    }
    if (newPassword && newPassword.length < 8) {
      this.toastService.showMyToast(
        'La contraseña debe tener al menos 8 caracteres.',
        toastType.error
      );
      return;
    }
    const defaultFarmId = Number(values.defaultFarmId) || 0;
    const user: IDairyUser = {
      ...values,
      organizationId: Number(values.organizationId) || 0,
      defaultFarmId,
      role: Number(values.role) as 1 | 2,
      isActive: !!values.isActive,
      password: isNew ? newPassword : undefined,
    };
    const farmIds = Array.from(new Set([...this.assignedFarmIds, defaultFarmId]));
    this.controlService
      .saveUser(user)
      .pipe(
        switchMap((userId) => {
          const id = userId || user.userId;
          const password$ =
            !isNew && newPassword
              ? this.controlService.setUserPassword(id, newPassword, false)
              : of(id);
          return password$.pipe(
            switchMap(() => this.controlService.setUserFarms(id, farmIds, false))
          );
        })
      )
      .subscribe(() => {
        this.resetForm(false);
        this.loadUsers();
        this.applicationService.refreshAvailableContext();
      });
  }

  cancelEdit(): void {
    if (this.selected?.userId) {
      this.patch(this.selected);
      this.setFormEnabled(false);
    } else {
      this.resetForm(false);
    }
  }

  private loadUsers(): void {
    this.controlService.getUsers().subscribe((users) => {
      this.users = users.map((u) => ({
        ...u,
        roleName: Number(u.role) === 1 ? 'SystemAdmin' : 'Usuario',
        statusName: u.isActive ? 'Activo' : 'Inactivo',
      }));
      this.cdr.markForCheck();
    });
  }

  private refreshDefaultFarmOptions(
    organizationId = Number(this.form.get('organizationId')?.value) || 0
  ): void {
    this.defaultFarmOptions = this.farms
      .filter((f) => f.organizationId === organizationId)
      .map((f) => ({ farmId: f.farmId, label: `${f.code} · ${f.name}` }));
  }

  private markDefaultFarmAssigned(): void {
    const farmId = Number(this.form.get('defaultFarmId')?.value) || 0;
    if (farmId > 0) {
      this.assignedFarmIds = new Set([...this.assignedFarmIds, farmId]);
    }
  }

  private patch(row: IDairyUser): void {
    this.selected = row;
    this.refreshDefaultFarmOptions(row.organizationId || 0);
    this.form.reset({
      ...EMPTY_USER,
      userId: row.userId,
      organizationId: row.organizationId || null,
      defaultFarmId: row.defaultFarmId || null,
      userName: row.userName,
      fullName: row.fullName,
      email: row.email ?? '',
      phone: row.phone ?? '',
      jobTitle: row.jobTitle ?? '',
      role: Number(row.role) || 2,
      isActive: !!row.isActive,
      notes: row.notes ?? '',
    });
    this.assignedFarmIds = new Set(
      String(row.farmIds ?? '')
        .split(',')
        .map((v) => Number(v))
        .filter((v) => v > 0)
    );
  }

  private resetForm(enable: boolean): void {
    this.selected = null;
    this.form.reset(EMPTY_USER);
    this.assignedFarmIds = new Set();
    this.refreshDefaultFarmOptions();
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
