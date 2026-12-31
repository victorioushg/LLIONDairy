import {
  MenuItemModel,
  TreeViewComponent,
  NodeSelectEventArgs,
  SidebarComponent,
  MenuEventArgs,
  NodeExpandEventArgs,
} from '@syncfusion/ej2-angular-navigations';
import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { enableRipple } from '@syncfusion/ej2-base';
import { NavigationEnd, Router } from '@angular/router';
import {
  faMinusSquare,
  faPlusSquare,
  faBell,
} from '@fortawesome/free-regular-svg-icons';
import MenuJson from '@assets/json/menu.json';
import { User } from '@shared/models/User';
import { ApplicationService } from '@shared/services/applicattionService';
import { environment } from '@environments/environment';
import { take } from 'rxjs';
import { filter, skip } from 'rxjs/operators';
import { SessionService } from '@shared/services/session.service';
import { IWorkingFarm, IWorkingOrganization } from '@shared/models/farm';
import { ChangeEventArgs } from '@syncfusion/ej2-angular-dropdowns';
import {
  LlionThemeId,
  ThemeService,
} from '@shared/services/theme.service';

@Component({
  selector: 'llion-views',
  templateUrl: './views.component.html',
  styleUrls: ['./views.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: false,
})
export class ViewsComponent implements OnInit {
  @ViewChild('sidebarInstance')
  public sidebarTreeviewInstance!: SidebarComponent;
  @ViewChild('treeviewInstance')
  public tree!: TreeViewComponent;

  pathTitle: string = 'llion dairy';
  title: string = '';
  width: string = '290px';
  systemDate: Date = new Date();
  mediaQuery: string = '(min-width: 600px)';
  target: string = 'router';
  type: string = 'Push';
  faSquare = faMinusSquare;
  faBell = faBell;
  cssClass = 'custom';
  enableDock: boolean = true;
  dockSize: string = '55px';
  copyrightYear = new Date().getFullYear();
  appVersion = environment.version;

  user: User = JSON.parse(
    localStorage.getItem('currentLlionUser') as string
  ) as User;
  workingOrganizationName = '';
  machineName = '';
  fiscalPrinterLabel = '';
  menuItems: MenuItemModel[] = [];
  theme: LlionThemeId = 'violet';
  organizations: IWorkingOrganization[] = this.user?.organizations ?? [];
  farms: IWorkingFarm[] = this.user?.farms ?? [];
  workingOrganizationId: number | null = this.user?.workingOrganizationId ?? null;
  workingFarmId: number | null = this.user?.workingFarmId ?? null;
  organizationFields = { text: 'name', value: 'organizationId' };
  farmFields = { text: 'label', value: 'farmId' };
  farmOptions: (IWorkingFarm & { label: string })[] = [];

  public data: any[] = (MenuJson as any[]).filter(
    (node) => !node.adminOnly || this.user?.role === 'SystemAdmin'
  );

  public field: object = {
    dataSource: this.data,
    id: 'nodeId',
    text: 'nodeText',
    child: 'nodeChild',
    iconCss: 'iconCss',
    imageUrl: 'nodeImage',
    path: 'path',
  };

  constructor(
    private router: Router,
    private applicationService: ApplicationService,
    private sessionService: SessionService,
    private themeService: ThemeService
  ) {
    enableRipple(true);
    this.theme = this.themeService.theme;
    setInterval(() => {
      this.systemDate = new Date();
    }, 1000);
  }

  ngOnInit(): void {
    this.themeService.theme$.subscribe((theme) => {
      this.theme = theme;
    });
    this.restoreWorkingContext();
    this.restoreWorkingSession();
    this.buildUserMenu();

    this.applicationService.workingOrganization$.subscribe((org) => {
      this.workingOrganizationName = org?.name ?? '';
    });
    this.applicationService.workingSession$.subscribe((session) => {
      this.machineName = session?.machineName ?? '';
      this.fiscalPrinterLabel = session?.fiscalPrinterLabel ?? '';
    });

    this.syncRootTitle(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.syncRootTitle(event.urlAfterRedirects));
  }

  /** Empresa + finca de trabajo: solo las asignadas al usuario (SystemAdmin: todas). */
  private restoreWorkingContext(): void {
    this.applicationService.setAvailableContext(this.organizations, this.farms);
    this.applyContext(this.workingOrganizationId, this.workingFarmId);

    this.applicationService.availableOrganizations$
      .pipe(skip(1))
      .subscribe((organizations) => {
        this.organizations = organizations;
        this.user.organizations = organizations;
      });
    this.applicationService.availableFarms$.pipe(skip(1)).subscribe((farms) => {
      this.farms = farms;
      this.user.farms = farms;
      this.applyContext(this.workingOrganizationId, this.workingFarmId);
    });
  }

  onOrganizationChange(args: ChangeEventArgs): void {
    const organizationId = Number(args.value ?? 0);
    if (!organizationId || organizationId === this.workingOrganizationId) {
      return;
    }
    const preferredFarm =
      this.user.defaultFarmId &&
      this.farms.find(
        (f) => f.farmId === this.user.defaultFarmId && f.organizationId === organizationId
      );
    this.applyContext(organizationId, preferredFarm ? preferredFarm.farmId : null);
  }

  onFarmChange(args: ChangeEventArgs): void {
    const farmId = Number(args.value ?? 0);
    if (!farmId || farmId === this.applicationService.workingFarm?.farmId) {
      return;
    }
    this.applyContext(this.workingOrganizationId, farmId);
  }

  /** Fija empresa y finca juntas; si la finca no es de la empresa, toma la primera de esa empresa. */
  private applyContext(organizationId: number | null, farmId: number | null): void {
    const organization =
      this.organizations.find((o) => o.organizationId === organizationId) ??
      this.organizations.find((o) => o.organizationId === this.user.defaultOrganizationId) ??
      this.organizations[0] ??
      null;
    const companyFarms = this.farms.filter(
      (f) => f.organizationId === organization?.organizationId
    );
    const farm =
      companyFarms.find((f) => f.farmId === farmId) ?? companyFarms[0] ?? null;

    this.workingOrganizationId = organization?.organizationId ?? null;
    this.workingFarmId = farm?.farmId ?? null;
    this.farmOptions = companyFarms.map((f) => ({ ...f, label: `${f.code} · ${f.name}` }));

    this.user.workingOrganizationId = organization?.organizationId;
    this.user.workingOrganizationName = organization?.name;
    this.user.workingFarmId = farm?.farmId;
    localStorage.setItem('currentLlionUser', JSON.stringify(this.user));

    const current = this.applicationService.workingFarm;
    const currentOrg = this.applicationService.workingOrganization;
    if (
      current?.farmId !== farm?.farmId ||
      currentOrg?.organizationId !== organization?.organizationId
    ) {
      this.applicationService.setWorkingContext(organization, farm);
    }
  }

  private restoreWorkingSession(): void {
    const sessionId = this.user?.sessionId ?? 0;
    const machineName = this.user?.machineName ?? '';
    const fiscalPrinterId = this.user?.fiscalPrinterId ?? 0;
    const fiscalPrinterLabel = this.user?.fiscalPrinterLabel ?? '';

    if (sessionId > 0 && machineName) {
      this.applicationService.setWorkingSession(
        sessionId,
        machineName,
        fiscalPrinterId,
        fiscalPrinterLabel
      );
      this.machineName = machineName;
      this.fiscalPrinterLabel = fiscalPrinterLabel;
    }
  }

  private buildUserMenu(): void {
    this.menuItems = [
      {
        id: 'menuHeadItem',
        text: this.user?.username,
        iconCss: 'll-test-account',
        items: [{ text: 'mi cuenta', iconCss: 'll-edit-account' }],
      },
      { text: 'log out', iconCss: 'll-exit' },
    ];
  }

  public onSelect(args: NodeSelectEventArgs | NodeExpandEventArgs): void {
    const nodeId = String(args.nodeData['id'] ?? '');
    const hasChildren = this.menuNodeHasChildren(nodeId);

    if (args.node.classList.contains('e-level-1')) {
      this.tree.collapseAll(
        this.data.map((e) => e.nodeId).filter((e) => e != args.nodeData['id'])
      );
      this.tree.expandAll([args.node]);
    } else if (hasChildren) {
      this.tree.expandAll([args.node]);
    }

    switch (nodeId) {
      case '01':
      case '01-01':
        this.router.navigate(['/']);
        break;
      case '02-05':
        this.router.navigate(['/dairy/animals']);
        break;
      case '05-01':
        this.router.navigate(['/dairy/vaccines']);
        break;
      case '05-02':
        this.router.navigate(['/dairy/vaccinations']);
        break;
      case '06-01':
        this.router.navigate(['/dairy/weights']);
        break;
      case '06-02':
        this.router.navigate(['/dairy/milk']);
        break;
      case '07-01':
        this.router.navigate(['/dairy/relocations']);
        break;
      case '07-02':
        this.router.navigate(['/dairy/sales']);
        break;
      case '07-03':
        this.router.navigate(['/dairy/deaths']);
        break;
      case '08-01':
        this.router.navigate(['/control/company']);
        break;
      case '08-02':
        this.router.navigate(['/control/users']);
        break;
      default:
        break;
    }

    this.title = this.menuPathLabels(nodeId).join(' | ');
  }

  private syncRootTitle(url: string): void {
    const path = (url ?? '').split('?')[0];
    if (path === '/' || path === '') {
      this.title = 'dashboard';
      return;
    }
    if (path.startsWith('/dairy/')) {
      this.title = path.replace('/dairy/', '').replace('-', ' ');
    } else if (path === '/control/company') {
      this.title = 'control de gestión | empresas';
    } else if (path === '/control/users') {
      this.title = 'control de gestión | usuarios';
    } else if (path === '/account') {
      this.title = 'mi cuenta';
    }
  }

  private menuPathLabels(nodeId: string): string[] {
    const walk = (nodes: any[], trail: string[]): string[] | null => {
      for (const node of nodes) {
        const next = [...trail, String(node.nodeText ?? '').toLowerCase()];
        if (node.nodeId === nodeId) {
          return next;
        }
        if (Array.isArray(node.nodeChild) && node.nodeChild.length) {
          const found = walk(node.nodeChild, next);
          if (found) {
            return found;
          }
        }
      }
      return null;
    };
    return walk(this.data, []) ?? [];
  }

  private menuNodeHasChildren(nodeId: string): boolean {
    const walk = (nodes: any[]): any | null => {
      for (const node of nodes) {
        if (node.nodeId === nodeId) {
          return node;
        }
        if (Array.isArray(node.nodeChild) && node.nodeChild.length) {
          const found = walk(node.nodeChild);
          if (found) {
            return found;
          }
        }
      }
      return null;
    };
    const match = walk(this.data);
    return Array.isArray(match?.nodeChild) && match.nodeChild.length > 0;
  }

  setTheme(theme: LlionThemeId): void {
    this.themeService.setTheme(theme);
  }

  openClick() {
    this.faSquare =
      this.faSquare == faMinusSquare ? faPlusSquare : faMinusSquare;
    this.sidebarTreeviewInstance.toggle();
  }

  public onMouseDown(target: HTMLElement): void {
    target.classList.add('e-input-btn-ripple');
  }

  public onMouseUp(target: HTMLElement): void {
    const ele: HTMLElement = target;
    setTimeout(() => {
      ele.classList.remove('e-input-btn-ripple');
    }, 500);
  }

  public focusIn(target: HTMLElement): void {
    // target.parentElement.classList.add('e-input-focus');
  }

  public focusOut(target: HTMLElement): void {
    if (target.parentElement)
      target.parentElement.classList.remove('e-input-focus');
  }

  public select(args: MenuEventArgs): void {
    const text = (args.item.text ?? '').toLowerCase();
    if (text === 'log out') {
      this.logout();
    } else if (text === 'mi cuenta') {
      this.router.navigate(['/account']);
      this.title = 'mi cuenta';
    }
  }

  private logout(): void {
    const sessionId = this.user?.sessionId ?? 0;
    this.sessionService.closeSession(sessionId).pipe(take(1)).subscribe({
      next: () => this.clearClientSession(),
      error: () => this.clearClientSession(),
    });
  }

  private clearClientSession(): void {
    this.applicationService.clearWorkingSession();
    this.applicationService.setWorkingContext(null, null);
    this.applicationService.setAvailableContext([], []);
    localStorage.removeItem('jwt');
    localStorage.removeItem('currentLlionUser');
    localStorage.removeItem('currentUser');
    sessionStorage.clear();
    this.router.navigateByUrl('/login');
  }
}
