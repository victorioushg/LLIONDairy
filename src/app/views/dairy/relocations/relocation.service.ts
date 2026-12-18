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
import { IRelocation } from './relocation.model';
import { IAnimal } from '../animals/animal.model';
import { IPasture } from '../pastures/pasture.model';
import { ILot } from '../lots/lot.model';

@Injectable({ providedIn: 'root' })
export class RelocationService {
  private readonly url = environment.API_URL + 'Movements';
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

  list$(): Observable<IRelocation[]> {
    return this.refresh$.pipe(
      switchMap(() => this.applicationService.workingOrganization$),
      switchMap((org) => {
        const organizationId = org?.organizationId ?? 0;
        if (organizationId <= 0) {
          return of([] as IRelocation[]);
        }
        return this.http
          .get<IApiResponse<IRelocation[]>>(
            `${this.url}/relocations/${organizationId}/0`
          )
          .pipe(
            map((data) => data.result ?? []),
            catchError(this.errorHandlerService.handleError)
          );
      })
    );
  }

  animals$(): Observable<IAnimal[]> {
    return this.applicationService.workingOrganization$.pipe(
      switchMap((org) => {
        const organizationId = org?.organizationId ?? 0;
        if (organizationId <= 0) {
          return of([] as IAnimal[]);
        }
        return this.http
          .get<IApiResponse<IAnimal[]>>(
            `${environment.API_URL}Animals/${organizationId}/0`
          )
          .pipe(
            map((data) => data.result ?? []),
            catchError(this.errorHandlerService.handleError)
          );
      })
    );
  }

  pastures$(): Observable<IPasture[]> {
    return this.applicationService.workingOrganization$.pipe(
      switchMap((org) => {
        const organizationId = org?.organizationId ?? 0;
        if (organizationId <= 0) {
          return of([] as IPasture[]);
        }
        return this.http
          .get<IApiResponse<IPasture[]>>(
            `${environment.API_URL}Pastures/${organizationId}/0`
          )
          .pipe(
            map((data) => data.result ?? []),
            catchError(this.errorHandlerService.handleError)
          );
      })
    );
  }

  lots$(): Observable<ILot[]> {
    return this.applicationService.workingOrganization$.pipe(
      switchMap((org) => {
        const organizationId = org?.organizationId ?? 0;
        if (organizationId <= 0) {
          return of([] as ILot[]);
        }
        return this.http
          .get<IApiResponse<ILot[]>>(
            `${environment.API_URL}Lots/${organizationId}/0`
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

  save(item: IRelocation): Observable<number> {
    return this.http
      .post<IApiResponse<number>>(`${this.url}/relocations`, item, {
        headers: this.headers,
      })
      .pipe(
        tap(() => {
          this.toastService.showMyToast(
            'Reubicación guardada',
            toastType.success
          );
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }

  delete(relocationId: number): Observable<number> {
    return this.http
      .delete<IApiResponse<number>>(
        `${this.url}/relocations/${relocationId}`,
        { headers: this.headers }
      )
      .pipe(
        tap(() => {
          this.toastService.showMyToast(
            'Reubicación eliminada',
            toastType.success
          );
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }
}
