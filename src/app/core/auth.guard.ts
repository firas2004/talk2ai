import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { AuthService } from './auth.service';
import { isPlatformBrowser } from '@angular/common';

export const AuthGuard: CanActivateFn = () => {

  const auth = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // ❗ IMPORTANT : en SSR, toujours autoriser la navigation,
  // sinon redirection infinie !
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  // 👉 Ici seulement : on vérifie le token
  const logged = auth.isLoggedIn();
  console.log('AuthGuard: isLoggedIn =', logged);
  
  if (!logged) {
    router.navigate(['/login']);
    return false;
  }

  return true;
};
