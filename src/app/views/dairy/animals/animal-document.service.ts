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
import { IAnimalDocument } from './animal-document.model';

@Injectable({ providedIn: 'root' })
export class AnimalDocumentService {
  private readonly url = environment.API_URL + 'AnimalDocuments';
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });
  private readonly animalId$ = new BehaviorSubject<number>(0);
  private readonly refresh$ = new BehaviorSubject<void>(undefined);

  constructor(
    private http: HttpClient,
    private applicationService: ApplicationService,
    private toastService: ToastService,
    private errorHandlerService: ErrorHandlerService
  ) {}

  setAnimal(animalId: number): void {
    this.animalId$.next(animalId || 0);
  }

  list$(): Observable<IAnimalDocument[]> {
    return this.refresh$.pipe(
      switchMap(() => this.animalId$),
      switchMap((animalId) => {
        const organizationId =
          this.applicationService.workingOrganization?.organizationId ?? 0;
        if (organizationId <= 0 || animalId <= 0) {
          return of([] as IAnimalDocument[]);
        }
        return this.http
          .get<IApiResponse<IAnimalDocument[]>>(
            `${this.url}/${organizationId}/${animalId}/0`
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

  save(doc: IAnimalDocument): Observable<number> {
    return this.http
      .post<IApiResponse<number>>(this.url, doc, { headers: this.headers })
      .pipe(
        tap(() => {
          this.toastService.showMyToast(
            'Documento guardado',
            toastType.success
          );
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }

  delete(documentId: number): Observable<number> {
    return this.http
      .delete<IApiResponse<number>>(`${this.url}/${documentId}`, {
        headers: this.headers,
      })
      .pipe(
        tap(() => {
          this.toastService.showMyToast(
            'Documento eliminado',
            toastType.success
          );
          this.refresh();
        }),
        map((data) => Number(data.result) || 0),
        catchError(this.errorHandlerService.handleError)
      );
  }

  download(documentId: number, fileName?: string | null): Observable<void> {
    const organizationId =
      this.applicationService.workingOrganization?.organizationId ?? 0;
    return this.http
      .get(`${this.url}/${organizationId}/${documentId}/file`, {
        responseType: 'blob',
      })
      .pipe(
        tap((blob) => {
          const objectUrl = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = objectUrl;
          anchor.download = fileName || `documento-${documentId}`;
          anchor.click();
          URL.revokeObjectURL(objectUrl);
        }),
        map(() => undefined),
        catchError(this.errorHandlerService.handleError)
      );
  }
}
