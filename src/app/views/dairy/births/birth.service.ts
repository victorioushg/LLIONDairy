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
import { IBirth } from './birth.model';
import { IAnimal } from '../animals/animal.model';

@Injectable({ providedIn: 'root' })
export class BirthService {
  private readonly url = environment.API_URL + 'Reproduction';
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

  private orgId(): number {
    return this.applicationService.workingOrganization?.organizationId ?? 0;
  }

  list$(): Observable<IBirth[]> {
    return this.refresh$.pipe(
      switchMap(() => this.applicationService.workingOrganization$),
      switchMap((org) => {
        const organizationId = org?.organizationId ?? 0;
        if (organizationId <= 0) {
          return of([] as IBirth[]);
        }
        return this.http
          .get<IApiResponse<IBirth[]>>(
            `${this.url}/births/${organizationId}/0`
          )
          .pipe(
            map((data) => data.result ?? []),
            catchError(this.errorHandlerService.handleError)
          );
      })
    );
  }

  animals$(): Observable<IAnimal[]> {
    const organizationId = this.orgId();
    if (organizationId <= 0) {
      return of([]);
    }
    return this.http
      .get<IApiResponse<IAnimal[]>>(
        `${environment.API_URL}Animals/${organizationId}/0`
      )
      .pipe(
        map((data) => data.result ?? []),
        catchError(this.errorHandlerService.handleError)
      );
  }

  refresh(): void {
    this.refresh$.next();
  }

  save(item: IBirth): Observable<number> {
    return this.http
      .post<IApiResponse<number>>(`${this.url}/births`, item, {
        headers: this.headers,
      })
      .pipe(
        tap(() => {
          this.toastService.showMyToast('Parto guardado', toastType.success);
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }

  delete(birthId: number): Observable<number> {
    return this.http
      .delete<IApiResponse<number>>(`${this.url}/births/${birthId}`, {
        headers: this.headers,
      })
      .pipe(
        tap(() => {
          this.toastService.showMyToast('Parto eliminado', toastType.success);
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }
}
