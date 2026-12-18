import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { environment } from '@environments/environment';
import { IApiResponse } from '@shared/models/api-response';
import { ApplicationService } from '@shared/services/applicattionService';
import { ToastService } from '@shared/services/toastService';
import { ErrorHandlerService } from '@shared/services/errorHandlerService';
import { toastType } from '@shared/enums/enums';
import { IVaccine } from './vaccine.model';

@Injectable({ providedIn: 'root' })
export class VaccineService {
  private readonly url = environment.API_URL + 'Health';
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });
  private readonly refresh$ = new BehaviorSubject<void>(undefined);

  constructor(
    private http: HttpClient,
    private applicationService: ApplicationService,
    private toastService: ToastService,
    private errorHandlerService: ErrorHandlerService
  ) {}

  list$(): Observable<IVaccine[]> {
    return this.refresh$.pipe(
      switchMap(() => this.applicationService.workingOrganization$),
      switchMap((org) => {
        const organizationId = org?.organizationId ?? 0;
        if (organizationId <= 0) {
          return of([] as IVaccine[]);
        }
        return this.http
          .get<IApiResponse<IVaccine[]>>(
            `${this.url}/vaccines/${organizationId}/0`
          )
          .pipe(
            map((data) => data.result ?? []),
            catchError(this.errorHandlerService.handleError)
          );
      })
    );
  }

  refresh(): void {
    this.refresh$.next();
  }

  save(vaccine: IVaccine): Observable<number> {
    return this.http
      .post<IApiResponse<number>>(`${this.url}/vaccines`, vaccine, {
        headers: this.headers,
      })
      .pipe(
        tap(() => {
          this.toastService.showMyToast('Vacuna guardada', toastType.success);
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }

  delete(vaccineId: number): Observable<number> {
    return this.http
      .delete<IApiResponse<number>>(`${this.url}/vaccines/${vaccineId}`, {
        headers: this.headers,
      })
      .pipe(
        tap(() => {
          this.toastService.showMyToast('Vacuna eliminada', toastType.success);
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }
}
