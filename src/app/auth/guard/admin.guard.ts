import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { User } from '@shared/models/User';

/** Rutas de Control de Gestión: solo SystemAdmin. */
@Injectable({
  providedIn: 'root',
})
export class AdminGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(): boolean | UrlTree {
    try {
      const user = JSON.parse(
        localStorage.getItem('currentLlionUser') ?? 'null'
      ) as User | null;
      if (user?.role === 'SystemAdmin') {
        return true;
      }
    } catch {
      // sesión corrupta: vuelve al inicio
    }
    return this.router.parseUrl('/');
  }
}
