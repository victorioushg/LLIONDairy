import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { ApplicationService } from '@shared/services/applicattionService';

/** Agrega farmId (finca activa) a los GET de LLIONDairyAPI que no lo traen explícito. */
@Injectable()
export class FarmInterceptor implements HttpInterceptor {
  constructor(private applicationService: ApplicationService) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    const farmId = this.applicationService.workingFarm?.farmId ?? 0;
    if (
      farmId <= 0 ||
      request.method !== 'GET' ||
      !request.url.startsWith(environment.API_URL) ||
      request.params.has('farmId') ||
      /[?&]farmId=/.test(request.url)
    ) {
      return next.handle(request);
    }

    return next.handle(
      request.clone({ params: request.params.set('farmId', String(farmId)) })
    );
  }
}
