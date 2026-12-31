import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { environment } from '@environments/environment';
import { IApiResponse } from '@shared/models/api-response';
import { ApplicationService } from '@shared/services/applicattionService';
import { ToastService } from '@shared/services/toastService';
import { ErrorHandlerService } from '@shared/services/errorHandlerService';
import { toastType } from '@shared/enums/enums';
import { ISector } from './sector.model';

@Injectable({ providedIn: 'root' })
export class SectorService {
  private readonly url = environment.API_URL + 'Sectors';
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

  list$(organizationId$: Observable<number>, farmId$: Observable<number>): Observable<ISector[]> {
    return combineLatest([this.refresh$, organizationId$, farmId$]).pipe(
      switchMap(([, organizationId, farmId]) => {
        if (organizationId <= 0 || farmId <= 0) {
          return of([] as ISector[]);
        }
        return this.http
          .get<IApiResponse<ISector[]>>(`${this.url}/${organizationId}/0`, {
            params: { farmId },
          })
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

  save(sector: ISector): Observable<number> {
    return this.http
      .post<IApiResponse<number>>(this.url, sector, { headers: this.headers })
      .pipe(
        tap(() => {
          this.toastService.showMyToast('Sector guardado', toastType.success);
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }

  delete(sectorId: number): Observable<number> {
    return this.http
      .delete<IApiResponse<number>>(`${this.url}/${sectorId}`, {
        headers: this.headers,
      })
      .pipe(
        tap(() => {
          this.toastService.showMyToast('Sector eliminado', toastType.success);
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }
}
