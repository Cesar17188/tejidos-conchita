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
  readonly initialized = signal<boolean>(false);
  readonly loading = signal<boolean>(false);

  readonly isConfigured = this.supabase.isConfigured;
  readonly isAuthenticated = computed(() => !!this.user());
  readonly isAdmin = computed(() => this.profile()?.role === 'admin');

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

      client.auth.onAuthStateChange(async (_event, newSession) => {
        this.session.set(newSession);
        this.user.set(newSession?.user ?? null);
        if (newSession?.user) {
          await this.loadProfile(newSession.user.id);
        } else {
          this.profile.set(null);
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

    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle<UserProfile>();

    if (!error && data) {
      this.profile.set(data);
      return data;
    }
    return null;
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

      if (data.user) {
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
  }
}
