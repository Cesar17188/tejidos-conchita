import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.waitUntilReady();

  // Si Supabase aún no está configurado, permitimos entrar para ver el modo vista previa / configuración
  if (!auth.isConfigured) {
    return true;
  }

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/acceso'], {
      queryParams: { returnUrl: state.url },
    });
  }

  // Asegura tener el perfil actualizado desde Supabase antes de evaluar el rol
  await auth.loadProfile();

  // Si es administradora e intenta entrar a /perfil, redirige automáticamente a /admin
  if (auth.isAdmin() && state.url.startsWith('/perfil')) {
    return router.createUrlTree(['/admin']);
  }

  return true;
};

export const adminGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.waitUntilReady();

  // Permite previsualizar la UI del dashboard en modo local antes de colocar credenciales
  if (!auth.isConfigured) {
    return true;
  }

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/acceso'], {
      queryParams: { returnUrl: state.url },
    });
  }

  // Recarga el perfil desde Supabase para reflejar cambios de rol sin necesidad de re-login
  await auth.loadProfile();

  if (auth.isAdmin()) {
    return true;
  }

  return router.createUrlTree(['/perfil']);
};
