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
import { IMilk } from './milk.model';
import { IAnimal } from '../animals/animal.model';

@Injectable({ providedIn: 'root' })
export class MilkService {
  private readonly url = environment.API_URL + 'DairyProduction';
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

  list$(): Observable<IMilk[]> {
    return this.refresh$.pipe(
      switchMap(() => this.applicationService.workingOrganization$),
      switchMap((org) => {
        const organizationId = org?.organizationId ?? 0;
        if (organizationId <= 0) {
          return of([] as IMilk[]);
        }
        return this.http
          .get<IApiResponse<IMilk[]>>(
            `${this.url}/milk/${organizationId}/0`
          )
          .pipe(
            map((data) => data.result ?? []),
            catchError(this.errorHandlerService.handleError)
          );
      })
    );
  }

  females$(): Observable<IAnimal[]> {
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
            map((data) =>
              (data.result ?? []).filter((a) => Number(a.sex) === 1)
            ),
            catchError(this.errorHandlerService.handleError)
          );
      })
    );
  }

  refresh(): void {
    this.refresh$.next();
  }

  save(item: IMilk): Observable<number> {
    return this.http
      .post<IApiResponse<number>>(`${this.url}/milk`, item, {
        headers: this.headers,
      })
      .pipe(
        tap(() => {
          this.toastService.showMyToast(
            'Producción de leche guardada',
            toastType.success
          );
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }

  delete(milkProductionId: number): Observable<number> {
    return this.http
      .delete<IApiResponse<number>>(
        `${this.url}/milk/${milkProductionId}`,
        { headers: this.headers }
      )
      .pipe(
        tap(() => {
          this.toastService.showMyToast(
            'Registro de leche eliminado',
            toastType.success
          );
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }
}
