import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { KnitwearStoreService } from '../../core/services/knitwear-store.service';
import { WorkshopApiService } from '../../core/services/workshop-api.service';
import { CustomerProjectTracking, ProductionStage } from '../../models/supabase.model';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile-page.component.html',
})
export class ProfilePageComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly workshopApi = inject(WorkshopApiService);
  private readonly store = inject(KnitwearStoreService);
  private readonly router = inject(Router);

  readonly loading = signal<boolean>(true);
  readonly projects = signal<CustomerProjectTracking[]>([]);
  readonly expandedProjectId = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  // Editable personal details & saved measurements
  readonly fullName = signal<string>('');
  readonly phone = signal<string>('');
  readonly chestCm = signal<number | undefined>(94);
  readonly lengthCm = signal<number | undefined>(60);
  readonly sleeveCm = signal<number | undefined>(58);
  readonly headOrHandCm = signal<number | undefined>(56);
  readonly savingProfile = signal<boolean>(false);

  readonly activeProjects = computed(() =>
    this.projects().filter((p) => p.stage !== 'completed' && p.stage !== 'cancelled'),
  );
  readonly completedProjects = computed(() =>
    this.projects().filter((p) => p.stage === 'completed'),
  );

  readonly stageSteps: { key: ProductionStage; label: string }[] = [
    { key: 'queued', label: 'En cola' },
    { key: 'dyeing_yarn', label: 'Teñido' },
    { key: 'knitting', label: 'Tejiendo' },
    { key: 'blocking_finishing', label: 'Acabados' },
    { key: 'completed', label: 'Terminado' },
  ];

  async ngOnInit(): Promise<void> {
    await this.auth.waitUntilReady();
    if (this.auth.isAuthenticated()) {
      await this.auth.loadProfile();
      if (this.auth.isAdmin()) {
        await this.router.navigate(['/admin']);
        return;
      }
    }
    this.hydrateProfileForm();
    await this.loadProjects();
  }

  private hydrateProfileForm(): void {
    const p = this.auth.profile();
    if (p) {
      this.fullName.set(p.full_name || '');
      this.phone.set(p.phone || '');
      this.chestCm.set(p.saved_measurements?.chest_cm ?? 94);
      this.lengthCm.set(p.saved_measurements?.length_cm ?? 60);
      this.sleeveCm.set(p.saved_measurements?.sleeve_cm ?? 58);
      this.headOrHandCm.set(p.saved_measurements?.head_or_hand_cm ?? 56);
    } else if (!this.auth.isConfigured) {
      this.fullName.set('Valeria Mendoza (Vista Previa)');
      this.phone.set('+51 987 654 321');
    } else {
      this.fullName.set(this.auth.user()?.email ?? '');
      this.phone.set('');
    }
  }

  async loadProjects(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    const { data, error } = await this.workshopApi.getCustomerProjects();
    if (error) {
      this.error.set(error);
    } else {
      this.projects.set(data);
      if (data.length > 0 && !this.expandedProjectId()) {
        this.expandedProjectId.set(data[0].project_id);
      }
    }
    this.loading.set(false);
  }

  toggleTimeline(projectId: string): void {
    this.expandedProjectId.set(this.expandedProjectId() === projectId ? null : projectId);
  }

  stageIndex(stage: ProductionStage): number {
    const map: Record<ProductionStage, number> = {
      queued: 0,
      dyeing_yarn: 1,
      knitting: 2,
      blocking_finishing: 3,
      quality_check: 3,
      completed: 4,
      paused: 2,
      cancelled: 0,
    };
    return map[stage] ?? 0;
  }

  async saveProfile(): Promise<void> {
    if (!this.auth.isConfigured) {
      this.store.showToast('Conecta Supabase para guardar tus medidas de forma permanente.');
      return;
    }

    this.savingProfile.set(true);
    const { error } = await this.auth.updateProfile({
      full_name: this.fullName(),
      phone: this.phone() || null,
      saved_measurements: {
        chest_cm: this.chestCm(),
        length_cm: this.lengthCm(),
        sleeve_cm: this.sleeveCm(),
        head_or_hand_cm: this.headOrHandCm(),
      },
    });
    this.savingProfile.set(false);

    if (error) {
      this.store.showToast(`Error guardando perfil: ${error}`);
    } else {
      this.store.showToast('Tus datos y medidas han sido guardados en tu perfil.');
    }
  }

  async logout(): Promise<void> {
    await this.auth.signOut();
    this.store.showToast('Sesión cerrada correctamente.');
    await this.router.navigate(['/']);
  }
}
