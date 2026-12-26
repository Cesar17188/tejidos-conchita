import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { KnitwearStoreService } from '../../core/services/knitwear-store.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './auth-page.component.html',
})
export class AuthPageComponent {
  readonly auth = inject(AuthService);
  private readonly store = inject(KnitwearStoreService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly mode = signal<'login' | 'register'>('login');
  readonly email = signal<string>('');
  readonly password = signal<string>('');
  readonly fullName = signal<string>('');
  readonly phone = signal<string>('');
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  switchMode(newMode: 'login' | 'register'): void {
    this.mode.set(newMode);
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }

  async onSubmit(): Promise<void> {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (!this.email().trim() || !this.password().trim()) {
      this.errorMessage.set('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    if (this.mode() === 'login') {
      const { error } = await this.auth.signIn(this.email(), this.password());
      if (error) {
        this.errorMessage.set(error);
        return;
      }

      const requestedUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      const returnUrl = this.auth.isAdmin()
        ? '/admin'
        : requestedUrl || '/perfil';
      this.store.showToast('¡Bienvenido(a) nuevamente al taller de Tejidos Conchita!');
      await this.router.navigateByUrl(returnUrl);
      return;
    }

    if (!this.fullName().trim()) {
      this.errorMessage.set('Por favor indícanos tu nombre completo.');
      return;
    }

    if (this.password().length < 6) {
      this.errorMessage.set('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    const { error, requiresEmailConfirmation } = await this.auth.signUp(
      this.email(),
      this.password(),
      this.fullName(),
      this.phone(),
    );

    if (error) {
      this.errorMessage.set(error);
      return;
    }

    if (requiresEmailConfirmation) {
      this.successMessage.set(
        '¡Cuenta creada! Revisa tu correo electrónico para confirmar tu cuenta y acceder a tu perfil.',
      );
      return;
    }

    this.store.showToast('¡Tu cuenta en Tejidos Conchita está lista!');
    await this.router.navigate(['/perfil']);
  }
}
