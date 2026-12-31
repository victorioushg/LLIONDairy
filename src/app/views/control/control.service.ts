import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '@environments/environment';
import { IApiResponse } from '@shared/models/api-response';
import { ToastService } from '@shared/services/toastService';
import { ErrorHandlerService } from '@shared/services/errorHandlerService';
import { toastType } from '@shared/enums/enums';
import {
  IAccountProfile,
  IDairyOrganization,
  IDairyUser,
  IFarm,
} from './control.models';

@Injectable({ providedIn: 'root' })
export class ControlService {
  private readonly api = environment.API_URL;
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  constructor(
    private http: HttpClient,
    private toastService: ToastService,
    private errorHandlerService: ErrorHandlerService
  ) {}

  /** Empresas visibles para el usuario (SystemAdmin: todas). */
  getOrganizations(): Observable<IDairyOrganization[]> {
    return this.http
      .get<IApiResponse<IDairyOrganization[]>>(`${this.api}Company`)
      .pipe(
        map((data) => data.result ?? []),
        catchError(this.errorHandlerService.handleError)
      );
  }

  saveOrganization(organization: IDairyOrganization): Observable<number> {
    return this.post(`${this.api}Company`, organization, 'Empresa guardada');
  }

  deleteOrganization(organizationId: number): Observable<number> {
    return this.remove(`${this.api}Company/${organizationId}`, 'Empresa eliminada');
  }

  /** Fincas de una empresa (organizationId = 0: de todas las empresas). */
  getFarms(organizationId: number): Observable<IFarm[]> {
    return this.http
      .get<IApiResponse<IFarm[]>>(`${this.api}Farms/${organizationId}/0`)
      .pipe(
        map((data) => data.result ?? []),
        catchError(this.errorHandlerService.handleError)
      );
  }

  saveFarm(farm: IFarm): Observable<number> {
    return this.post(`${this.api}Farms`, farm, 'Finca guardada');
  }

  deleteFarm(farmId: number): Observable<number> {
    return this.remove(`${this.api}Farms/${farmId}`, 'Finca eliminada');
  }

  /** Todos los usuarios del sistema. */
  getUsers(): Observable<IDairyUser[]> {
    return this.http
      .get<IApiResponse<IDairyUser[]>>(`${this.api}Users/0/0`)
      .pipe(
        map((data) => data.result ?? []),
        catchError(this.errorHandlerService.handleError)
      );
  }

  saveUser(user: IDairyUser): Observable<number> {
    return this.post(`${this.api}Users`, user, 'Usuario guardado');
  }

  setUserPassword(userId: number, password: string, notify = true): Observable<number> {
    return this.post(
      `${this.api}Users/${userId}/password`,
      { password },
      notify ? 'Contraseña actualizada' : null
    );
  }

  setUserFarms(userId: number, farmIds: number[], notify = true): Observable<number> {
    return this.post(
      `${this.api}Users/${userId}/farms`,
      { farmIds },
      notify ? 'Fincas asignadas' : null
    );
  }

  deleteUser(userId: number): Observable<number> {
    return this.remove(`${this.api}Users/${userId}`, 'Usuario eliminado');
  }

  getMyProfile(): Observable<IAccountProfile> {
    return this.http
      .get<IApiResponse<IAccountProfile>>(`${this.api}Auth/me`)
      .pipe(
        map((data) => data.result),
        catchError(this.errorHandlerService.handleError)
      );
  }

  updateMyProfile(profile: {
    fullName: string;
    email?: string | null;
    phone?: string | null;
    jobTitle?: string | null;
  }): Observable<IAccountProfile> {
    return this.http
      .post<IApiResponse<IAccountProfile>>(`${this.api}Auth/profile`, profile, {
        headers: this.headers,
      })
      .pipe(
        tap(() =>
          this.toastService.showMyToast('Datos actualizados', toastType.success)
        ),
        map((data) => data.result),
        catchError(this.errorHandlerService.handleError)
      );
  }

  changeMyPassword(currentPassword: string, newPassword: string): Observable<number> {
    return this.post(
      `${this.api}Auth/password`,
      { currentPassword, newPassword },
      'Contraseña actualizada'
    );
  }

  private post(url: string, body: unknown, message: string | null): Observable<number> {
    return this.http
      .post<IApiResponse<number>>(url, body, { headers: this.headers })
      .pipe(
        tap(() => {
          if (message) {
            this.toastService.showMyToast(message, toastType.success);
          }
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }

  private remove(url: string, message: string): Observable<number> {
    return this.http
      .delete<IApiResponse<number>>(url, { headers: this.headers })
      .pipe(
        tap(() => this.toastService.showMyToast(message, toastType.success)),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }
}
