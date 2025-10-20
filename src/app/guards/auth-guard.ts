// src/app/guards/auth.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

import { take, map } from 'rxjs/operators';
import { AuthService } from '../services/auth';
import { Auth } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private auth: Auth,private authService: AuthService, private router: Router) {}

  canActivate() {
      const user = this.auth.currentUser;
    return this.authService.user$.pipe(
      take(1),
      map(user => {
        if (user) {
          return true;
        }
        // si non connecté, on redirige vers login
        this.router.navigate(['/login']);
        return false;
      })
    );
  }
}


