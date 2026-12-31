import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, combineLatest, of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { environment } from '@environments/environment';
import { IApiResponse } from '@shared/models/api-response';
import { ApplicationService } from '@shared/services/applicattionService';
import { ToastService } from '@shared/services/toastService';
import { ErrorHandlerService } from '@shared/services/errorHandlerService';
import { toastType } from '@shared/enums/enums';
import { IPasture } from './pasture.model';
import { ISector } from '../sectors/sector.model';
import { SectorService } from '../sectors/sector.service';

@Injectable({ providedIn: 'root' })
export class PastureService {
  private readonly url = environment.API_URL + 'Pastures';
  private readonly sectorUrl = environment.API_URL + 'Sectors';
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });
  private readonly refresh$ = new BehaviorSubject<void>(undefined);

  constructor(
    private http: HttpClient,
    private applicationService: ApplicationService,
    private toastService: ToastService,
    private errorHandlerService: ErrorHandlerService,
    private sectorService: SectorService
  ) {}

  list$(organizationId$: Observable<number>, farmId$: Observable<number>): Observable<IPasture[]> {
    return combineLatest([this.refresh$, organizationId$, farmId$]).pipe(
      switchMap(([, organizationId, farmId]) => {
        if (organizationId <= 0 || farmId <= 0) {
          return of([] as IPasture[]);
        }
        return this.http
          .get<IApiResponse<IPasture[]>>(`${this.url}/${organizationId}/0`, { params: { farmId } })
          .pipe(
            map((data) => data.result ?? []),
            catchError(this.errorHandlerService.handleError)
          );
      })
    );
  }

  sectors$(organizationId$: Observable<number>, farmId$: Observable<number>): Observable<ISector[]> {
    return this.sectorService.list$(organizationId$, farmId$);
  }

  refresh(): void {
    this.refresh$.next();
  }

  save(pasture: IPasture): Observable<number> {
    return this.http
      .post<IApiResponse<number>>(this.url, pasture, { headers: this.headers })
      .pipe(
        tap(() => {
          this.toastService.showMyToast('Potrero guardado', toastType.success);
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }

  delete(pastureId: number): Observable<number> {
    return this.http
      .delete<IApiResponse<number>>(`${this.url}/${pastureId}`, {
        headers: this.headers,
      })
      .pipe(
        tap(() => {
          this.toastService.showMyToast('Potrero eliminado', toastType.success);
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }
}
