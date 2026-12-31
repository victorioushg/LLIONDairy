import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@environments/environment';
import {
  BehaviorSubject,
  catchError,
  distinctUntilChanged,
  EMPTY,
  map,
  Observable,
  shareReplay,
  Subject,
  tap,
} from 'rxjs';
import { IUserContext, IWorkingFarm, IWorkingOrganization } from '../models/farm';
import { IApiResponse } from '../models/api-response';
import { IAppEntity } from '../models/entity';
import '@lib/string';
import { ToastService } from './toastService';
import { ErrorHandlerService } from './errorHandlerService';
import { childgrid } from '../enums/enums';


@Injectable({
  providedIn: 'root',
})
export class ApplicationService {
  private apiUrl = environment.API_URL + 'application/';

  private errorMessageSubject = new Subject<string>();

  entityId!: number;

  entities$!: Observable<IAppEntity[]>;

  errorMessage$ = this.errorMessageSubject.asObservable();

  // Organization Selected
  private organizationIdSelectedSource = new BehaviorSubject<number>(0);
  organizationIdSelectedAction$ = this.organizationIdSelectedSource.asObservable();
  organizationIdSelected(organizationId: number) {
    this.organizationIdSelectedSource.next(organizationId);
  }

  organizationIdSelected$ = this.organizationIdSelectedAction$.pipe(
    tap((data: number) => {
      //  console.log('appser organization - ' + data);
    })
  );

  // Contexto de trabajo: empresa + finca activas. Se cambian juntas para que los listados
  // nunca pidan datos con una finca de otra empresa. Los GET llevan farmId (FarmInterceptor).
  private workingContextSource = new BehaviorSubject<{
    organization: { organizationId: number; name: string } | null;
    farm: IWorkingFarm | null;
  }>({ organization: null, farm: null });

  workingFarm$ = this.workingContextSource.pipe(
    map((context) => context.farm),
    distinctUntilChanged()
  );

  /** Re-emite al cambiar la finca activa para que los listados se recarguen con la nueva finca. */
  workingOrganization$ = this.workingContextSource.pipe(
    map((context) => context.organization)
  );

  setWorkingOrganization(organizationId: number, name: string) {
    this.workingContextSource.next({
      ...this.workingContextSource.value,
      organization: { organizationId, name },
    });
  }

  get workingOrganization() {
    return this.workingContextSource.value.organization;
  }

  setWorkingFarm(farm: IWorkingFarm | null) {
    this.workingContextSource.next({ ...this.workingContextSource.value, farm });
  }

  setWorkingContext(organization: IWorkingOrganization | null, farm: IWorkingFarm | null) {
    this.workingContextSource.next({
      organization: organization
        ? { organizationId: organization.organizationId, name: organization.name }
        : null,
      farm,
    });
  }

  get workingFarm() {
    return this.workingContextSource.value.farm;
  }

  // Empresas y fincas que el usuario puede seleccionar en la barra superior
  private availableOrganizationsSource = new BehaviorSubject<IWorkingOrganization[]>([]);
  availableOrganizations$ = this.availableOrganizationsSource.asObservable();

  private availableFarmsSource = new BehaviorSubject<IWorkingFarm[]>([]);
  availableFarms$ = this.availableFarmsSource.asObservable();

  setAvailableContext(organizations: IWorkingOrganization[], farms: IWorkingFarm[]) {
    this.availableOrganizationsSource.next(organizations);
    this.availableFarmsSource.next(farms);
  }

  get availableOrganizations() {
    return this.availableOrganizationsSource.value;
  }

  get availableFarms() {
    return this.availableFarmsSource.value;
  }

  /** Vuelve a leer empresas y fincas del usuario (tras crear/editar empresas, fincas o asignaciones). */
  refreshAvailableContext(): void {
    this.http
      .get<IUserContext>(`${environment.API_URL}Auth/context`)
      .pipe(catchError(() => EMPTY))
      .subscribe((context) =>
        this.setAvailableContext(context.organizations ?? [], context.farms ?? [])
      );
  }

  // Working session (máquina + impresora fiscal)
  private workingSessionSource = new BehaviorSubject<{
    sessionId: number;
    machineName: string;
    fiscalPrinterId: number;
    fiscalPrinterLabel: string;
  } | null>(null);
  workingSession$ = this.workingSessionSource.asObservable();

  setWorkingSession(
    sessionId: number,
    machineName: string,
    fiscalPrinterId: number,
    fiscalPrinterLabel: string
  ) {
    this.workingSessionSource.next({
      sessionId,
      machineName,
      fiscalPrinterId,
      fiscalPrinterLabel,
    });
  }

  clearWorkingSession() {
    this.workingSessionSource.next(null);
  }

  get workingSession() {
    return this.workingSessionSource.value;
  }

  // Entity Selected 
  private entitySelectedSource = new BehaviorSubject<number>(0);
  entitySelectedAction$ = this.entitySelectedSource.asObservable();
  entitySelected(entityId: number) {
    this.entitySelectedSource.next(entityId);
  }

  entitySelected$ = this.entitySelectedAction$.pipe(
    tap((data: number) => {
      console.log('Entity - ' + data);
    })
  );

  // Address
  private enabledAddressChildGridSource = new BehaviorSubject<boolean>(false);
  enableAddressChildGridAction$ =
    this.enabledAddressChildGridSource.asObservable();
  enableAddressChildGrid(enabled: boolean) {
    this.enabledAddressChildGridSource.next(enabled);
  }
  private enabledAddressChildFormSource = new BehaviorSubject<boolean>(false);
  enableAddressChildFormAction$ =
    this.enabledAddressChildFormSource.asObservable();
  enableAddressChildForm(enabled: boolean) {
    this.enabledAddressChildFormSource.next(enabled);
  }

  // Email
  private enabledEmailChildGridSource = new BehaviorSubject<boolean>(false);
  enableEmailChildGridAction$ = this.enabledEmailChildGridSource.asObservable();
  enableEmailChildGrid(enabled: boolean) {
    this.enabledEmailChildGridSource.next(enabled);
  }
  private enabledEmailChildFormSource = new BehaviorSubject<boolean>(false);
  enableEmailChildFormAction$ = this.enabledEmailChildFormSource.asObservable();
  enableEmailChildForm(enabled: boolean) {
    this.enabledEmailChildFormSource.next(enabled);
  }

  // Phone
  private enabledPhoneChildGridSource = new BehaviorSubject<boolean>(false);
  enablePhoneChildGridAction$ = this.enabledPhoneChildGridSource.asObservable();
  enablePhoneChildGrid(enabled: boolean) {
    this.enabledPhoneChildGridSource.next(enabled);
  }
  private enabledPhoneChildFormSource = new BehaviorSubject<boolean>(false);
  enablePhoneChildFormAction$ = this.enabledPhoneChildFormSource.asObservable();
  enablePhoneChildForm(enabled: boolean) {
    this.enabledPhoneChildFormSource.next(enabled);
  }

  // // Users
  // private enabledUserGridSource = new BehaviorSubject<boolean>(false);
  // enableUserGridAction$: Observable<boolean> =
  //   this.enabledUserGridSource.asObservable();
  // enableUserGrid(enabled: boolean) {
  //   this.enabledUserGridSource.next(enabled);
  // }
  // private enabledUserFormSource = new BehaviorSubject<boolean>(false);
  // enableUserFormAction$ = this.enabledUserFormSource.asObservable();
  // enableUserForm(enabled: boolean) {
  //   this.enabledUserFormSource.next(enabled);
  // }

  constructor(
    private http: HttpClient, 
    private toastService: ToastService,
    private errorHandler: ErrorHandlerService) {
    this.entities$ = this.getEntities().pipe(shareReplay(1));
  }

  enableDetailForm(grid: childgrid, enable: boolean) {
    this.enablePhoneChildGrid(!enable);
    this.enableAddressChildGrid(!enable);
    this.enableEmailChildGrid(!enable);

    switch (grid) {
      case childgrid.Address:
        this.enableAddressChildForm(enable);
        break;
      case childgrid.Email:
        this.enableEmailChildForm(enable);
        break;
      case childgrid.Phone:
        this.enablePhoneChildForm(enable);
        break;
    }
  }

  getEntityId(entityName: string): Observable<number> {
    return this.http
      .get<IApiResponse<number>>(`${this.apiUrl}entity/${entityName}`)
      .pipe(
        map(response => response.result),
        tap(entityId => this.entitySelectedSource.next(entityId)), // 🔥 push here
        catchError(this.errorHandler.handleError.bind(this.errorHandler))
      );
  }

  getEntities(): Observable<IAppEntity[]> {
    return this.http
      .get<IApiResponse<Record<string, unknown>[]>>(
        `${this.apiUrl}entity/all`,
      )
      .pipe(
        map((data) =>
          (data.result ?? []).map((entity) => ({
            entityId: Number(entity['entityId'] ?? entity['EntityId'] ?? 0),
            entityName: String(
              entity['entityName'] ?? entity['EntityName'] ?? '',
            ),
          })),
        ),
        catchError(this.errorHandler.handleError.bind(this.errorHandler)),
      );
  }

  capitalizeJsonObject(json: any) {
    return Object.assign(
      {},
      ...Object.keys(json).map((key) => ({ [key.capitalize()]: json[key] }))
    );
  }

  WhenReady(test: Function, work: Function) {
    if (test()) work();
    else setTimeout(this.WhenReady.bind(window, test, work));
  }

  
}


