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
import { ILot } from './lot.model';

@Injectable({ providedIn: 'root' })
export class LotService {
  private readonly url = environment.API_URL + 'Lots';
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

  list$(organizationId$: Observable<number>, farmId$: Observable<number>): Observable<ILot[]> {
    return combineLatest([this.refresh$, organizationId$, farmId$]).pipe(
      switchMap(([, organizationId, farmId]) => {
        if (organizationId <= 0 || farmId <= 0) {
          return of([] as ILot[]);
        }
        return this.http
          .get<IApiResponse<ILot[]>>(`${this.url}/${organizationId}/0`, { params: { farmId } })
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

  save(lot: ILot): Observable<number> {
    return this.http
      .post<IApiResponse<number>>(this.url, lot, { headers: this.headers })
      .pipe(
        tap(() => {
          this.toastService.showMyToast('Lote guardado', toastType.success);
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }

  delete(lotId: number): Observable<number> {
    return this.http
      .delete<IApiResponse<number>>(`${this.url}/${lotId}`, {
        headers: this.headers,
      })
      .pipe(
        tap(() => {
          this.toastService.showMyToast('Lote eliminado', toastType.success);
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }
}
