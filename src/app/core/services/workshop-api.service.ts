import { inject, Injectable } from '@angular/core';
import { CartItem } from '../../models/knitwear.model';
import {
  AdminCategoryPerformance,
  AdminDashboardKpis,
  AdminMonthlyMetric,
  AdminProductionBoardItem,
  CustomerProjectTracking,
  PaymentMethod,
  ProductionStage,
  ShippingAddress,
  WorkTimeLog,
} from '../../models/supabase.model';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class WorkshopApiService {
  private readonly supabase = inject(SupabaseService);
  private readonly auth = inject(AuthService);

  get isConfigured(): boolean {
    return this.supabase.isConfigured;
  }

  // --------------------------------------------------------------------------
  // PEDIDOS (CHECKOUT CLIENTE -> ORDERS + ORDER_ITEMS -> TRIGGER EN COLA)
  // --------------------------------------------------------------------------
  async createOrderFromCart(params: {
    items: CartItem[];
    subtotal: number;
    giftWrapEnabled: boolean;
    giftWrapFee: number;
    totalAmount: number;
    shippingAddress?: ShippingAddress;
    customerNotes?: string;
  }): Promise<{ orderNumber: string | null; error: string | null }> {
    const client = this.supabase.clientOrNull;
    const userId = this.auth.user()?.id;

    if (!client) {
      return { orderNumber: null, error: 'Supabase aún no está configurado.' };
    }
    if (!userId) {
      return { orderNumber: null, error: 'Inicia sesión para registrar tu pedido en el taller.' };
    }

    const totalEstimatedHours = params.items.reduce(
      (sum, item) => sum + (item.estimatedHours ?? 8) * item.quantity,
      0,
    );
    const estDays = Math.max(5, Math.ceil(totalEstimatedHours / 3));
    const estDate = new Date(Date.now() + estDays * 86400000).toISOString().slice(0, 10);

    const { data: order, error: orderError } = await client
      .from('orders')
      .insert({
        order_number: '',
        customer_id: userId,
        status: 'pending_payment',
        payment_status: 'unpaid',
        subtotal: params.subtotal,
        gift_wrap_enabled: params.giftWrapEnabled,
        gift_wrap_fee: params.giftWrapFee,
        shipping_fee: 0,
        total_amount: params.totalAmount,
        shipping_address: params.shippingAddress ?? this.auth.profile()?.shipping_address ?? {},
        customer_notes: params.customerNotes ?? null,
        estimated_delivery_date: estDate,
      })
      .select('id, order_number')
      .single();

    if (orderError || !order) {
      return { orderNumber: null, error: orderError?.message ?? 'Error creando el pedido.' };
    }

    const orderItemsPayload = params.items.map((item) => ({
      order_id: order.id,
      is_bespoke: item.isBespoke,
      product_id: item.isBespoke ? null : (item.productId ?? null),
      bespoke_garment_id: item.isBespoke ? (item.bespokeGarmentId ?? null) : null,
      bespoke_fiber_id: item.isBespoke ? (item.bespokeFiberId ?? null) : null,
      bespoke_stitch_id: item.isBespoke ? (item.bespokeStitchId ?? null) : null,
      primary_swatch_id: item.primarySwatchId ?? null,
      secondary_swatch_id: item.secondarySwatchId ?? null,
      title_snapshot: item.title,
      category_label: item.categoryLabel,
      primary_swatch_name: item.swatchName,
      primary_swatch_hex: item.swatchHex,
      secondary_swatch_name: item.secondarySwatchName ?? null,
      size_label: item.size,
      fit_type: item.fitType ?? null,
      measurements: item.measurements ?? {},
      addons: item.addons ?? {},
      client_notes: item.clientNotes ?? null,
      image_url: item.image,
      unit_price: item.price,
      quantity: item.quantity,
      estimated_hours: item.estimatedHours ?? (item.isBespoke ? 24 : 8),
    }));

    const { error: itemsError } = await client.from('order_items').insert(orderItemsPayload);

    if (itemsError) {
      return { orderNumber: null, error: itemsError.message };
    }

    return { orderNumber: order.order_number as string, error: null };
  }

  // --------------------------------------------------------------------------
  // PERFIL DEL CLIENTE: SEGUIMIENTO DE SUS PROYECTOS
  // --------------------------------------------------------------------------
  async getCustomerProjects(): Promise<{
    data: CustomerProjectTracking[];
    error: string | null;
  }> {
    const client = this.supabase.clientOrNull;
    if (!client) {
      return { data: this.getDemoCustomerProjects(), error: null };
    }

    const { data, error } = await client
      .from('v_customer_project_tracking')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }
    return { data: (data ?? []) as CustomerProjectTracking[], error: null };
  }

  // --------------------------------------------------------------------------
  // DASHBOARD ADMIN: KPIs, TABLERO, MÉTRICAS Y OPERACIONES DE TALLER
  // --------------------------------------------------------------------------
  async getAdminDashboardData(): Promise<{
    kpis: AdminDashboardKpis | null;
    board: AdminProductionBoardItem[];
    monthly: AdminMonthlyMetric[];
    categories: AdminCategoryPerformance[];
    activeWorkLogs: WorkTimeLog[];
    error: string | null;
  }> {
    const client = this.supabase.clientOrNull;
    if (!client) {
      return this.getDemoAdminDashboardData();
    }

    const [kpiRes, boardRes, monthlyRes, catRes, activeLogsRes] = await Promise.all([
      client.from('v_admin_dashboard_kpis').select('*').maybeSingle(),
      client.from('v_admin_production_board').select('*'),
      client.from('v_admin_monthly_metrics').select('*'),
      client.from('v_admin_category_performance').select('*'),
      client.from('work_time_logs').select('*').is('ended_at', null),
    ]);

    const firstError =
      kpiRes.error ?? boardRes.error ?? monthlyRes.error ?? catRes.error ?? activeLogsRes.error;

    if (firstError) {
      return {
        kpis: null,
        board: [],
        monthly: [],
        categories: [],
        activeWorkLogs: [],
        error: firstError.message,
      };
    }

    return {
      kpis: (kpiRes.data as AdminDashboardKpis | null) ?? null,
      board: (boardRes.data ?? []) as AdminProductionBoardItem[],
      monthly: (monthlyRes.data ?? []) as AdminMonthlyMetric[],
      categories: (catRes.data ?? []) as AdminCategoryPerformance[],
      activeWorkLogs: (activeLogsRes.data ?? []) as WorkTimeLog[],
      error: null,
    };
  }

  async uploadProgressPhoto(projectId: string, file: File): Promise<{ url: string | null; error: string | null }> {
    const client = this.supabase.clientOrNull;
    if (!client) {
      return { url: null, error: 'Supabase no configurado.' };
    }

    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${projectId}/${Date.now()}.${ext}`;

    const { error: uploadError } = await client.storage
      .from('production-updates')
      .upload(path, file, { upsert: true });

    if (uploadError) {
      return { url: null, error: uploadError.message };
    }

    const { data } = client.storage.from('production-updates').getPublicUrl(path);
    return { url: data.publicUrl, error: null };
  }

  async advanceProjectStage(params: {
    projectId: string;
    newStage: ProductionStage;
    progressPercent: number;
    updateTitle: string;
    updateMessage: string;
    photoUrl?: string | null;
    isVisibleToCustomer?: boolean;
    minutesWorked?: number;
  }): Promise<{ error: string | null }> {
    const client = this.supabase.clientOrNull;
    if (!client) {
      return { error: 'Modo vista previa local: conecta Supabase para guardar cambios reales.' };
    }

    const { error } = await client.rpc('admin_advance_project_stage', {
      p_project_id: params.projectId,
      p_new_stage: params.newStage,
      p_progress_percent: params.progressPercent,
      p_update_title: params.updateTitle,
      p_update_message: params.updateMessage,
      p_photo_url: params.photoUrl ?? null,
      p_is_visible_to_customer: params.isVisibleToCustomer ?? true,
      p_minutes_worked: params.minutesWorked ?? 0,
    });

    return { error: error ? error.message : null };
  }

  async startWorkSession(projectId: string, notes?: string): Promise<{ log: WorkTimeLog | null; error: string | null }> {
    const client = this.supabase.clientOrNull;
    if (!client) {
      return { log: null, error: 'Conecta Supabase para usar el cronómetro persistente.' };
    }

    const { data, error } = await client.rpc('admin_start_work_session', {
      p_project_id: projectId,
      p_notes: notes ?? null,
    });

    if (error) return { log: null, error: error.message };
    return { log: data as WorkTimeLog, error: null };
  }

  async stopWorkSession(logId: string, notes?: string): Promise<{ error: string | null }> {
    const client = this.supabase.clientOrNull;
    if (!client) {
      return { error: 'Conecta Supabase para detener sesiones.' };
    }

    const { error } = await client.rpc('admin_stop_work_session', {
      p_log_id: logId,
      p_notes: notes ?? null,
    });

    return { error: error ? error.message : null };
  }

  async recordPayment(params: {
    orderId: string;
    customerId: string;
    amount: number;
    method: PaymentMethod;
    referenceCode?: string;
    notes?: string;
  }): Promise<{ error: string | null }> {
    const client = this.supabase.clientOrNull;
    if (!client) {
      return { error: 'Conecta Supabase para registrar pagos reales.' };
    }

    const { error } = await client.from('payments').insert({
      order_id: params.orderId,
      customer_id: params.customerId,
      amount: params.amount,
      method: params.method,
      status: 'completed',
      reference_code: params.referenceCode || null,
      notes: params.notes || null,
    });

    return { error: error ? error.message : null };
  }

  // --------------------------------------------------------------------------
  // DATOS DE VISTA PREVIA LOCAL (Mientras el usuario coloca sus llaves Supabase)
  // --------------------------------------------------------------------------
  private getDemoCustomerProjects(): CustomerProjectTracking[] {
    return [
      {
        project_id: 'demo-prj-1',
        project_code: 'PRJ-2026-0014',
        order_id: 'demo-ord-1',
        order_number: 'TC-2026-0014',
        order_status: 'in_production',
        payment_status: 'paid',
        customer_id: 'demo-user',
        title: 'Suéter / Chompa Tejida a Medida — encargo a medida',
        category_label: 'Taller a Medida',
        is_bespoke: true,
        stage: 'knitting',
        stage_label: 'Tejiendo puntada a puntada',
        progress_percent: 62,
        estimated_hours: 40,
        cover_photo_url:
          'https://images.unsplash.com/photo-1584992236310-6edddc08a227?auto=format&fit=crop&w=900&q=85',
        current_stage_note:
          'Ya terminamos el canesú superior en trenza celta y estamos avanzando el cuerpo con tus 94 cm exactos.',
        target_completion_date: '2027-01-14',
        started_at: '2026-12-18T15:00:00Z',
        completed_at: null,
        created_at: '2026-12-15T18:20:00Z',
        primary_swatch_name: 'Berenjena Profunda',
        primary_swatch_hex: '#3B1D54',
        secondary_swatch_name: 'Flor de Lila',
        size_label: 'A Medida (94cm pecho · 60cm largo · 58cm manga)',
        measurements: { chest_cm: 94, length_cm: 60, sleeve_cm: 58 },
        addons: { olive_buttons: true, lavender_bag: true },
        unit_price: 386,
        timeline_updates: [
          {
            id: 'upd-3',
            stage: 'knitting',
            title: 'Cuerpo principal al 62% — Trenza Celta',
            message:
              'El relieve de las trenzas quedó sumamente esponjoso. Mañana comenzamos las mangas en circular sin costuras.',
            photo_url:
              'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=900&q=85',
            progress_percent: 62,
            created_at: '2026-12-24T17:30:00Z',
          },
          {
            id: 'upd-2',
            stage: 'dyeing_yarn',
            title: 'Madejas teñidas en maíz morado y fijadas',
            message:
              'Las 6 madejas de lana merino extrafina ya secaron a la sombra en tono Berenjena Profunda.',
            photo_url:
              'https://images.unsplash.com/photo-1584992236310-6edddc08a227?auto=format&fit=crop&w=900&q=85',
            progress_percent: 25,
            created_at: '2026-12-19T14:15:00Z',
          },
          {
            id: 'upd-1',
            stage: 'queued',
            title: 'Pedido recibido en el taller',
            message: 'Separamos tu partida de merino y confirmamos tu muestra de tensión.',
            photo_url: null,
            progress_percent: 5,
            created_at: '2026-12-15T18:25:00Z',
          },
        ],
      },
      {
        project_id: 'demo-prj-2',
        project_code: 'PRJ-2026-0011',
        order_id: 'demo-ord-2',
        order_number: 'TC-2026-0011',
        order_status: 'delivered',
        payment_status: 'paid',
        customer_id: 'demo-user',
        title: 'Monedero Clásico Boquilla de Bronce "Doña Conchita"',
        category_label: 'Monederos',
        is_bespoke: false,
        stage: 'completed',
        stage_label: '¡Listo y terminado!',
        progress_percent: 100,
        estimated_hours: 6,
        cover_photo_url:
          'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
        current_stage_note: 'Boquilla cosida a mano y empacado con saquito de lavanda.',
        target_completion_date: '2026-12-08',
        started_at: '2026-12-04T14:00:00Z',
        completed_at: '2026-12-07T19:10:00Z',
        created_at: '2026-12-03T11:00:00Z',
        primary_swatch_name: 'Lavanda Tejida',
        primary_swatch_hex: '#A855F7',
        secondary_swatch_name: null,
        size_label: 'Estándar (13×11 cm)',
        measurements: {},
        addons: {},
        unit_price: 68,
        timeline_updates: [
          {
            id: 'upd-4',
            stage: 'completed',
            title: 'Terminado y empacado en bolsa de lienzo',
            message: 'Tu monedero está listo con su forro de lino crudo y boquilla de bronce.',
            photo_url:
              'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
            progress_percent: 100,
            created_at: '2026-12-07T19:10:00Z',
          },
        ],
      },
    ];
  }

  private getDemoAdminDashboardData(): {
    kpis: AdminDashboardKpis;
    board: AdminProductionBoardItem[];
    monthly: AdminMonthlyMetric[];
    categories: AdminCategoryPerformance[];
    activeWorkLogs: WorkTimeLog[];
    error: null;
  } {
    return {
      kpis: {
        total_revenue_received: 6420,
        revenue_current_month: 1845,
        pending_revenue: 410,
        projects_queued_count: 3,
        projects_in_progress_count: 2,
        projects_completed_count: 28,
        projects_paused_count: 0,
        total_active_orders: 24,
        total_customers: 19,
        total_hours_worked: 342.5,
        hours_worked_current_month: 86.5,
        backlog_estimated_hours: 96,
        avg_hours_per_completed_project: 11.4,
      },
      board: [
        {
          project_id: 'demo-b-1',
          project_code: 'PRJ-2026-0031',
          order_id: 'ord-31',
          order_number: 'TC-2026-0031',
          payment_status: 'paid',
          order_status: 'in_production',
          customer_id: 'c-1',
          customer_name: 'Valeria Mendoza',
          customer_email: 'valeria@ejemplo.pe',
          customer_phone: '+51 987 654 321',
          title: 'Suéter / Chompa Tejida a Medida',
          category_label: 'Taller a Medida',
          is_bespoke: true,
          stage: 'knitting',
          board_column: 'in_progress',
          priority: 'high',
          queue_position: 10,
          progress_percent: 62,
          estimated_hours: 40,
          actual_hours_worked: 24.5,
          actual_minutes_worked: 1470,
          item_value: 386,
          primary_swatch_name: 'Berenjena Profunda',
          primary_swatch_hex: '#3B1D54',
          secondary_swatch_name: 'Flor de Lila',
          size_label: 'A Medida (94cm pecho · 60cm largo)',
          measurements: { chest_cm: 94, length_cm: 60, sleeve_cm: 58 },
          addons: { olive_buttons: true },
          client_notes: 'Cuello ligeramente holgado para usar sobre blusa.',
          target_completion_date: '2027-01-12',
          started_at: '2026-12-18T14:00:00Z',
          completed_at: null,
          created_at: '2026-12-15T18:00:00Z',
          updated_at: '2026-12-24T17:30:00Z',
        },
        {
          project_id: 'demo-b-2',
          project_code: 'PRJ-2026-0032',
          order_id: 'ord-32',
          order_number: 'TC-2026-0032',
          payment_status: 'partial',
          order_status: 'in_production',
          customer_id: 'c-2',
          customer_name: 'Lucía Paredes',
          customer_email: 'lucia@ejemplo.pe',
          customer_phone: '+51 945 123 789',
          title: 'Bufanda Envolvente "Bruma de Invierno"',
          category_label: 'Bufandas',
          is_bespoke: false,
          stage: 'blocking_finishing',
          board_column: 'in_progress',
          priority: 'normal',
          queue_position: 20,
          progress_percent: 85,
          estimated_hours: 14,
          actual_hours_worked: 12.25,
          actual_minutes_worked: 735,
          item_value: 165,
          primary_swatch_name: 'Flor de Lila',
          primary_swatch_hex: '#D8B4FE',
          secondary_swatch_name: null,
          size_label: 'Clásica (210 × 34 cm)',
          measurements: {},
          addons: {},
          client_notes: null,
          target_completion_date: '2026-12-30',
          started_at: '2026-12-20T10:00:00Z',
          completed_at: null,
          created_at: '2026-12-19T09:30:00Z',
          updated_at: '2026-12-25T16:00:00Z',
        },
        {
          project_id: 'demo-b-3',
          project_code: 'PRJ-2026-0033',
          order_id: 'ord-33',
          order_number: 'TC-2026-0033',
          payment_status: 'paid',
          order_status: 'confirmed',
          customer_id: 'c-3',
          customer_name: 'Sofía Quispe',
          customer_email: 'sofia@ejemplo.pe',
          customer_phone: '+51 912 334 556',
          title: 'Cárdigan Abotonado en Madera de Olivo',
          category_label: 'Taller a Medida',
          is_bespoke: true,
          stage: 'queued',
          board_column: 'queued',
          priority: 'urgent',
          queue_position: 30,
          progress_percent: 5,
          estimated_hours: 42,
          actual_hours_worked: 0,
          actual_minutes_worked: 0,
          item_value: 445,
          primary_swatch_name: 'Musgo del Valle',
          primary_swatch_hex: '#5F6F52',
          secondary_swatch_name: 'Vellón Crudo Natural',
          size_label: 'A Medida (98cm pecho · 64cm largo)',
          measurements: { chest_cm: 98, length_cm: 64, sleeve_cm: 60 },
          addons: { olive_buttons: true, embroidered_initials: 'S.Q.' },
          client_notes: 'Regalo de cumpleaños para el 20 de enero.',
          target_completion_date: '2027-01-18',
          started_at: null,
          completed_at: null,
          created_at: '2026-12-24T12:15:00Z',
          updated_at: '2026-12-24T12:15:00Z',
        },
        {
          project_id: 'demo-b-4',
          project_code: 'PRJ-2026-0029',
          order_id: 'ord-29',
          order_number: 'TC-2026-0029',
          payment_status: 'paid',
          order_status: 'delivered',
          customer_id: 'c-4',
          customer_name: 'Camila Torres',
          customer_email: 'camila@ejemplo.pe',
          customer_phone: '+51 998 221 009',
          title: 'Guantes & Mitones Convertibles "Trenza de Alba"',
          category_label: 'Guantes',
          is_bespoke: false,
          stage: 'completed',
          board_column: 'completed',
          priority: 'normal',
          queue_position: 5,
          progress_percent: 100,
          estimated_hours: 11,
          actual_hours_worked: 10.5,
          actual_minutes_worked: 630,
          item_value: 118,
          primary_swatch_name: 'Rosa Cuarzo Seco',
          primary_swatch_hex: '#C88EA7',
          secondary_swatch_name: null,
          size_label: 'M (Palma 18-20 cm)',
          measurements: {},
          addons: {},
          client_notes: null,
          target_completion_date: '2026-12-16',
          started_at: '2026-12-10T10:00:00Z',
          completed_at: '2026-12-15T18:45:00Z',
          created_at: '2026-12-09T14:20:00Z',
          updated_at: '2026-12-15T18:45:00Z',
        },
      ],
      monthly: [
        { month_key: '2026-07', month_label: 'Jul 2026', revenue_received: 780, orders_created: 5, products_completed: 6, hours_worked: 48 },
        { month_key: '2026-08', month_label: 'Ago 2026', revenue_received: 960, orders_created: 6, products_completed: 7, hours_worked: 58 },
        { month_key: '2026-09', month_label: 'Sep 2026', revenue_received: 1120, orders_created: 7, products_completed: 8, hours_worked: 64 },
        { month_key: '2026-10', month_label: 'Oct 2026', revenue_received: 1045, orders_created: 6, products_completed: 7, hours_worked: 61 },
        { month_key: '2026-11', month_label: 'Nov 2026', revenue_received: 1410, orders_created: 9, products_completed: 10, hours_worked: 79 },
        { month_key: '2026-12', month_label: 'Dic 2026', revenue_received: 1845, orders_created: 11, products_completed: 12, hours_worked: 86.5 },
      ],
      categories: [
        { category_label: 'Taller a Medida', is_bespoke: true, total_projects: 11, completed_projects: 8, total_billed: 3420, total_hours_worked: 188.5 },
        { category_label: 'Bufandas', is_bespoke: false, total_projects: 8, completed_projects: 7, total_billed: 1360, total_hours_worked: 68.0 },
        { category_label: 'Monederos', is_bespoke: false, total_projects: 9, completed_projects: 9, total_billed: 584, total_hours_worked: 42.0 },
        { category_label: 'Guantes', is_bespoke: false, total_projects: 5, completed_projects: 4, total_billed: 590, total_hours_worked: 44.0 },
      ],
      activeWorkLogs: [],
      error: null,
    };
  }
}
