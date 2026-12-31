import { Injectable } from '@angular/core';
import {
  Router,
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private router: Router, private jwtHelper: JwtHelperService) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const token = localStorage.getItem('jwt');

    if (token && !this.jwtHelper.isTokenExpired(token) && this.hasWorkSession()) {
      return true;
    }

    this.router.navigate(['login']);
    return false;
  }

  private hasWorkSession(): boolean {
    const raw = localStorage.getItem('currentLlionUser');
    if (!raw) {
      return false;
    }

    try {
      const user = JSON.parse(raw);
      const sessionId = Number(user?.sessionId ?? 0);
      const organizationId = Number(user?.workingOrganizationId ?? 0);
      const farmId = Number(user?.workingFarmId ?? 0);
      const hasMultiCompanyContext =
        Array.isArray(user?.organizations) &&
        Number(user?.farms?.[0]?.organizationId ?? 0) > 0;
      return sessionId > 0 && organizationId > 0 && farmId > 0 && hasMultiCompanyContext;
    } catch {
      return false;
    }
  }
}
