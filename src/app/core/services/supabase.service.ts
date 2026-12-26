import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  readonly isConfigured: boolean;
  private readonly _client: SupabaseClient | null;

  constructor() {
    const url = environment.supabaseUrl?.trim() ?? '';
    const key = environment.supabaseAnonKey?.trim() ?? '';

    this.isConfigured =
      url.startsWith('https://') &&
      !url.includes('TU-PROYECTO') &&
      key.length > 20 &&
      !key.includes('TU-SUPABASE');

    this._client = this.isConfigured
      ? createClient(url, key, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
          },
        })
      : null;
  }

  get client(): SupabaseClient {
    if (!this._client) {
      throw new Error(
        'Supabase no está configurado. Agrega supabaseUrl y supabaseAnonKey en src/environments/environment.development.ts',
      );
    }
    return this._client;
  }

  get clientOrNull(): SupabaseClient | null {
    return this._client;
  }
}
