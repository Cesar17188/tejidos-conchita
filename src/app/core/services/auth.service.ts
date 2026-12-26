import { computed, inject, Injectable, signal } from '@angular/core';
import { Session, User } from '@supabase/supabase-js';
import { SavedMeasurements, ShippingAddress, UserProfile } from '../../models/supabase.model';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly supabase = inject(SupabaseService);

  readonly session = signal<Session | null>(null);
  readonly user = signal<User | null>(null);
  readonly profile = signal<UserProfile | null>(null);
  readonly profileError = signal<string | null>(null);
  readonly initialized = signal<boolean>(false);
  readonly loading = signal<boolean>(false);

  readonly isConfigured = this.supabase.isConfigured;
  readonly isAuthenticated = computed(() => !!this.user());
  readonly isAdmin = computed(() => {
    const role = this.profile()?.role;
    return typeof role === 'string' && role.trim().toLowerCase() === 'admin';
  });

  private initPromise: Promise<void>;

  constructor() {
    this.initPromise = this.bootstrapAuth();
  }

  async waitUntilReady(): Promise<void> {
    return this.initPromise;
  }

  private async bootstrapAuth(): Promise<void> {
    const client = this.supabase.clientOrNull;
    if (!client) {
      this.initialized.set(true);
      return;
    }

    try {
      const {
        data: { session },
      } = await client.auth.getSession();

      this.session.set(session);
      this.user.set(session?.user ?? null);

      if (session?.user) {
        await this.loadProfile(session.user.id);
      }

      // Importante en Supabase JS v2: NO usar await de llamadas a Supabase dentro del
      // callback síncrono de onAuthStateChange para evitar bloqueo de navigator.locks.
      client.auth.onAuthStateChange((event, newSession) => {
        this.session.set(newSession);
        this.user.set(newSession?.user ?? null);

        if (newSession?.user) {
          if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
            setTimeout(() => {
              void this.loadProfile(newSession.user.id);
            }, 0);
          }
        } else {
          this.profile.set(null);
          this.profileError.set(null);
        }
      });
    } finally {
      this.initialized.set(true);
    }
  }

  async loadProfile(userId?: string): Promise<UserProfile | null> {
    const client = this.supabase.clientOrNull;
    const id = userId ?? this.user()?.id;
    if (!client || !id) return null;

    this.profileError.set(null);

    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle<UserProfile>();

    if (error) {
      console.error('[Tejidos Conchita] Error cargando perfil desde Supabase:', error);
      this.profileError.set(error.message);
      return null;
    }

    if (!data) {
      console.warn(
        '[Tejidos Conchita] No existe fila en public.profiles para el usuario:',
        id,
        'Ejecuta el backfill SQL o verifica el trigger on_auth_user_created.',
      );
      this.profileError.set(
        'No se encontró tu registro en la tabla public.profiles. Revisa que el usuario exista en public.profiles con su rol asignado.',
      );
      this.profile.set(null);
      return null;
    }

    this.profile.set(data);
    return data;
  }

  async signIn(email: string, password: string): Promise<{ error: string | null }> {
    const client = this.supabase.clientOrNull;
    if (!client) {
      return {
        error:
          'Configura primero supabaseUrl y supabaseAnonKey en src/environments/environment.development.ts',
      };
    }

    this.loading.set(true);
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { error: error.message };
      }

      if (data.session) {
        this.session.set(data.session);
      }
      if (data.user) {
        this.user.set(data.user);
        await this.loadProfile(data.user.id);
      }
      return { error: null };
    } finally {
      this.loading.set(false);
    }
  }

  async signUp(
    email: string,
    password: string,
    fullName: string,
    phone?: string,
  ): Promise<{ error: string | null; requiresEmailConfirmation: boolean }> {
    const client = this.supabase.clientOrNull;
    if (!client) {
      return {
        error:
          'Configura primero supabaseUrl y supabaseAnonKey en src/environments/environment.development.ts',
        requiresEmailConfirmation: false,
      };
    }

    this.loading.set(true);
    try {
      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        return { error: error.message, requiresEmailConfirmation: false };
      }

      if (data.user && data.session) {
        this.session.set(data.session);
        this.user.set(data.user);
        if (phone?.trim()) {
          await client
            .from('profiles')
            .update({ full_name: fullName.trim(), phone: phone.trim() })
            .eq('id', data.user.id);
        }
        await this.loadProfile(data.user.id);
        return { error: null, requiresEmailConfirmation: false };
      }

      return { error: null, requiresEmailConfirmation: true };
    } finally {
      this.loading.set(false);
    }
  }

  async updateProfile(payload: {
    full_name?: string;
    phone?: string | null;
    shipping_address?: ShippingAddress;
    saved_measurements?: SavedMeasurements;
  }): Promise<{ error: string | null }> {
    const client = this.supabase.clientOrNull;
    const id = this.user()?.id;
    if (!client || !id) {
      return { error: 'Debes iniciar sesión para actualizar tu perfil.' };
    }

    const { data, error } = await client
      .from('profiles')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single<UserProfile>();

    if (error) {
      return { error: error.message };
    }

    this.profile.set(data);
    return { error: null };
  }

  async signOut(): Promise<void> {
    const client = this.supabase.clientOrNull;
    if (client) {
      await client.auth.signOut();
    }
    this.session.set(null);
    this.user.set(null);
    this.profile.set(null);
    this.profileError.set(null);
  }
}
