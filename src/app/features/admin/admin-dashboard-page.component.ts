import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { KnitwearStoreService } from '../../core/services/knitwear-store.service';
import { WorkshopApiService } from '../../core/services/workshop-api.service';
import {
  AdminCategoryPerformance,
  AdminDashboardKpis,
  AdminMonthlyMetric,
  AdminProductionBoardItem,
  PaymentMethod,
  ProductionStage,
  WorkTimeLog,
} from '../../models/supabase.model';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-dashboard-page.component.html',
})
export class AdminDashboardPageComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly workshopApi = inject(WorkshopApiService);
  private readonly store = inject(KnitwearStoreService);
  private readonly router = inject(Router);

  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);

  readonly kpis = signal<AdminDashboardKpis | null>(null);
  readonly board = signal<AdminProductionBoardItem[]>([]);
  readonly monthly = signal<AdminMonthlyMetric[]>([]);
  readonly categories = signal<AdminCategoryPerformance[]>([]);
  readonly activeWorkLogs = signal<WorkTimeLog[]>([]);

  // Board Filters
  readonly activeColumn = signal<'all' | 'queued' | 'in_progress' | 'completed'>('all');
  readonly searchBoard = signal<string>('');

  // Modal: Avanzar etapa y publicar avance con foto
  readonly editingProject = signal<AdminProductionBoardItem | null>(null);
  readonly modalStage = signal<ProductionStage>('knitting');
  readonly modalProgress = signal<number>(50);
  readonly modalTitle = signal<string>('');
  readonly modalMessage = signal<string>('');
  readonly modalMinutes = signal<number>(60);
  readonly modalVisibleToCustomer = signal<boolean>(true);
  readonly modalPhotoUrl = signal<string | null>(null);
  readonly uploadingPhoto = signal<boolean>(false);
  readonly savingStage = signal<boolean>(false);

  // Modal: Registrar pago ingresado
  readonly paymentProject = signal<AdminProductionBoardItem | null>(null);
  readonly paymentAmount = signal<number>(0);
  readonly paymentMethod = signal<PaymentMethod>('yape');
  readonly paymentReference = signal<string>('');
  readonly savingPayment = signal<boolean>(false);

  readonly filteredBoard = computed(() => {
    const col = this.activeColumn();
    const q = this.searchBoard().trim().toLowerCase();

    return this.board().filter((item) => {
      const matchesCol = col === 'all' || item.board_column === col;
      const matchesQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.customer_name.toLowerCase().includes(q) ||
        item.project_code.toLowerCase().includes(q) ||
        item.order_number.toLowerCase().includes(q);
      return matchesCol && matchesQ;
    });
  });

  readonly maxMonthlyRevenue = computed(() => {
    const vals = this.monthly().map((m) => Number(m.revenue_received) || 0);
    return Math.max(100, ...vals);
  });

  readonly stageOptions: { value: ProductionStage; label: string; suggestedProgress: number }[] = [
    { value: 'queued', label: 'En cola del taller', suggestedProgress: 5 },
    { value: 'dyeing_yarn', label: 'Teñido y preparación de madejas', suggestedProgress: 25 },
    { value: 'knitting', label: 'Tejiendo puntada a puntada', suggestedProgress: 55 },
    { value: 'blocking_finishing', label: 'Bloqueo, botones y acabados', suggestedProgress: 80 },
    { value: 'quality_check', label: 'Control de calidad y empaque', suggestedProgress: 95 },
    { value: 'completed', label: 'Terminado y listo', suggestedProgress: 100 },
    { value: 'paused', label: 'Pausado temporalmente', suggestedProgress: 50 },
  ];

  async ngOnInit(): Promise<void> {
    await this.loadDashboard();
  }

  async loadDashboard(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    const res = await this.workshopApi.getAdminDashboardData();
    if (res.error) {
      this.error.set(res.error);
    } else {
      this.kpis.set(res.kpis);
      this.board.set(res.board);
      this.monthly.set(res.monthly);
      this.categories.set(res.categories);
      this.activeWorkLogs.set(res.activeWorkLogs);
    }
    this.loading.set(false);
  }

  getActiveLogForProject(projectId: string): WorkTimeLog | undefined {
    return this.activeWorkLogs().find((l) => l.project_id === projectId);
  }

  stageLabel(stage: ProductionStage): string {
    return this.stageOptions.find((o) => o.value === stage)?.label ?? stage;
  }

  openStageModal(project: AdminProductionBoardItem): void {
    this.editingProject.set(project);
    this.modalStage.set(project.stage === 'queued' ? 'dyeing_yarn' : project.stage);
    this.modalProgress.set(project.stage === 'queued' ? 25 : Math.min(100, project.progress_percent + 15));
    this.modalTitle.set('');
    this.modalMessage.set('');
    this.modalMinutes.set(60);
    this.modalVisibleToCustomer.set(true);
    this.modalPhotoUrl.set(null);
  }

  onStageChange(stage: ProductionStage): void {
    this.modalStage.set(stage);
    const opt = this.stageOptions.find((s) => s.value === stage);
    if (opt) {
      this.modalProgress.set(opt.suggestedProgress);
    }
  }

  async onPhotoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const project = this.editingProject();
    if (!file || !project) return;

    this.uploadingPhoto.set(true);
    const { url, error } = await this.workshopApi.uploadProgressPhoto(project.project_id, file);
    this.uploadingPhoto.set(false);

    if (error) {
      this.store.showToast(`No se pudo subir la foto: ${error}`);
    } else if (url) {
      this.modalPhotoUrl.set(url);
      this.store.showToast('Fotografía de avance subida al taller.');
    }
  }

  async saveStageUpdate(): Promise<void> {
    const project = this.editingProject();
    if (!project) return;

    const title = this.modalTitle().trim() || this.stageLabel(this.modalStage());
    const message =
      this.modalMessage().trim() || `Actualización de avance en el proyecto ${project.project_code}.`;

    this.savingStage.set(true);
    const { error } = await this.workshopApi.advanceProjectStage({
      projectId: project.project_id,
      newStage: this.modalStage(),
      progressPercent: this.modalProgress(),
      updateTitle: title,
      updateMessage: message,
      photoUrl: this.modalPhotoUrl(),
      isVisibleToCustomer: this.modalVisibleToCustomer(),
      minutesWorked: this.modalMinutes(),
    });
    this.savingStage.set(false);

    if (error) {
      this.store.showToast(error);
      return;
    }

    this.editingProject.set(null);
    this.store.showToast(`Proyecto ${project.project_code} actualizado correctamente.`);
    await this.loadDashboard();
  }

  async toggleWorkTimer(project: AdminProductionBoardItem): Promise<void> {
    const active = this.getActiveLogForProject(project.project_id);
    if (active) {
      const { error } = await this.workshopApi.stopWorkSession(active.id);
      if (error) {
        this.store.showToast(error);
      } else {
        this.store.showToast(`Sesión detenida y tiempo registrado en ${project.project_code}.`);
        await this.loadDashboard();
      }
      return;
    }

    const { error } = await this.workshopApi.startWorkSession(
      project.project_id,
      `Sesión de tejido para ${project.title}`,
    );
    if (error) {
      this.store.showToast(error);
    } else {
      this.store.showToast(`Cronómetro iniciado para ${project.project_code}.`);
      await this.loadDashboard();
    }
  }

  openPaymentModal(project: AdminProductionBoardItem): void {
    this.paymentProject.set(project);
    this.paymentAmount.set(project.item_value);
    this.paymentMethod.set('yape');
    this.paymentReference.set('');
  }

  async savePayment(): Promise<void> {
    const project = this.paymentProject();
    if (!project || this.paymentAmount() <= 0) return;

    this.savingPayment.set(true);
    const { error } = await this.workshopApi.recordPayment({
      orderId: project.order_id,
      customerId: project.customer_id,
      amount: this.paymentAmount(),
      method: this.paymentMethod(),
      referenceCode: this.paymentReference().trim() || undefined,
      notes: `Pago registrado para ${project.order_number}`,
    });
    this.savingPayment.set(false);

    if (error) {
      this.store.showToast(error);
      return;
    }

    this.paymentProject.set(null);
    this.store.showToast(`Pago de S/ ${this.paymentAmount()} registrado en caja.`);
    await this.loadDashboard();
  }

  async logout(): Promise<void> {
    await this.auth.signOut();
    this.store.showToast('Sesión cerrada correctamente.');
    await this.router.navigate(['/']);
  }
}
