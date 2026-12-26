import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  BESPOKE_FIBERS,
  BESPOKE_GARMENTS,
  BESPOKE_STITCHES,
  BOTANICAL_SWATCHES,
  KNIT_PRODUCTS,
} from '../../data/knitwear.data';
import {
  BespokeFiberOption,
  BespokeGarmentOption,
  BespokeStitchOption,
  CartItem,
  KnitProduct,
  ProductCategory,
  YarnSwatch,
} from '../../models/knitwear.model';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';
import { WorkshopApiService } from './workshop-api.service';

@Injectable({
  providedIn: 'root',
})
export class KnitwearStoreService {
  private readonly supabase = inject(SupabaseService);
  private readonly auth = inject(AuthService);
  private readonly workshopApi = inject(WorkshopApiService);
  private readonly router = inject(Router);

  readonly products = KNIT_PRODUCTS;
  readonly botanicalSwatches = BOTANICAL_SWATCHES;
  readonly bespokeGarments = BESPOKE_GARMENTS;
  readonly bespokeFibers = BESPOKE_FIBERS;
  readonly bespokeStitches = BESPOKE_STITCHES;

  readonly categories: { id: ProductCategory; label: string; shortLabel: string; count: number }[] =
    [
      {
        id: 'todos',
        label: 'Toda la Colección',
        shortLabel: 'Todos',
        count: KNIT_PRODUCTS.length,
      },
      {
        id: 'monederos',
        label: 'Monederos',
        shortLabel: 'Monederos',
        count: KNIT_PRODUCTS.filter((p) => p.category === 'monederos').length,
      },
      {
        id: 'bufandas',
        label: 'Bufandas',
        shortLabel: 'Bufandas',
        count: KNIT_PRODUCTS.filter((p) => p.category === 'bufandas').length,
      },
      {
        id: 'guantes',
        label: 'Guantes & Mitones',
        shortLabel: 'Guantes',
        count: KNIT_PRODUCTS.filter((p) => p.category === 'guantes').length,
      },
      {
        id: 'gorros',
        label: 'Gorros & Boinas',
        shortLabel: 'Gorros',
        count: KNIT_PRODUCTS.filter((p) => p.category === 'gorros').length,
      },
      {
        id: 'chales',
        label: 'Chales & Abrigos',
        shortLabel: 'Chales',
        count: KNIT_PRODUCTS.filter((p) => p.category === 'chales').length,
      },
    ];

  readonly fiberFilters = [
    { id: 'Merino', label: 'Lana Merino 100%' },
    { id: 'Alpaca', label: 'Baby Alpaca' },
    { id: 'Algodón', label: 'Algodón Pima' },
    { id: 'Seda', label: 'Mezcla con Seda' },
  ];

  // Mobile Menu Drawer state
  readonly mobileMenuOpen = signal<boolean>(false);
  readonly mobileFiltersOpen = signal<boolean>(false);

  // Hero state
  readonly heroActiveSwatch = signal<YarnSwatch>(BOTANICAL_SWATCHES[0]);
  readonly heroShowMacro = signal<boolean>(false);
  readonly heroFullBleedMobile = signal<boolean>(false);

  // Catalog filter state
  readonly activeCategory = signal<ProductCategory>('todos');
  readonly searchQuery = signal<string>('');
  readonly selectedFiberFilters = signal<string[]>([]);
  readonly sortBy = signal<'destacados' | 'precio-asc' | 'precio-desc' | 'horas'>('destacados');

  // Product card interactive states
  readonly selectedSwatchByProduct = signal<Record<string, YarnSwatch>>(
    Object.fromEntries(KNIT_PRODUCTS.map((p) => [p.id, p.swatches[0]])),
  );
  readonly macroHoverByProduct = signal<Record<string, boolean>>({});

  // Quick-view modal state
  readonly quickViewProduct = signal<KnitProduct | null>(null);
  readonly quickViewSwatch = signal<YarnSwatch | null>(null);
  readonly quickViewSize = signal<string>('');
  readonly quickViewMacroActive = signal<boolean>(false);

  // Bespoke ("Prendas a Medida") studio state
  readonly bespokeGarment = signal<BespokeGarmentOption>(BESPOKE_GARMENTS[0]);
  readonly bespokeFiber = signal<BespokeFiberOption>(BESPOKE_FIBERS[0]);
  readonly bespokePrimarySwatch = signal<YarnSwatch>(BOTANICAL_SWATCHES[0]);
  readonly bespokeSecondarySwatch = signal<YarnSwatch | null>(BOTANICAL_SWATCHES[2]);
  readonly bespokeStitch = signal<BespokeStitchOption>(BESPOKE_STITCHES[0]);
  readonly bespokeFitType = signal<'talla' | 'medidas'>('medidas');
  readonly bespokeStandardSize = signal<'XS' | 'S' | 'M' | 'L' | 'XL'>('M');

  // Measurements
  readonly customChestCm = signal<number>(94);
  readonly customLengthCm = signal<number>(60);
  readonly customSleeveCm = signal<number>(58);
  readonly customHeadOrHandCm = signal<number>(56);
  readonly customNotes = signal<string>('');

  // Custom bespoke checkboxes
  readonly addonOliveButtons = signal<boolean>(true);
  readonly addonEmbroideredInitials = signal<boolean>(false);
  readonly addonInitialsText = signal<string>('C.M.');
  readonly addonLavenderBag = signal<boolean>(true);

  readonly bespokeAddedFeedback = signal<boolean>(false);

  // Shopping Cart & Toast
  readonly cartOpen = signal<boolean>(false);
  readonly giftWrapOrder = signal<boolean>(true);
  readonly checkoutLoading = signal<boolean>(false);
  readonly checkoutCompleted = signal<boolean>(false);
  readonly lastOrderNumber = signal<string | null>(null);
  readonly checkoutError = signal<string | null>(null);
  readonly toastMessage = signal<string | null>(null);

  readonly cartItems = signal<CartItem[]>([
    {
      id: 'monedero-boquilla-lavanda-init',
      title: 'Monedero Clásico Boquilla de Bronce "Doña Conchita"',
      categoryLabel: 'Monederos',
      swatchName: 'Berenjena Profunda',
      swatchHex: '#3B1D54',
      size: 'Estándar (13×11 cm)',
      price: 68,
      quantity: 1,
      isBespoke: false,
      image: KNIT_PRODUCTS[0].imageMain,
      productId: KNIT_PRODUCTS[0].id,
      primarySwatchId: 'aubergine',
      estimatedHours: KNIT_PRODUCTS[0].knittingHours,
    },
  ]);

  // Computed filtered catalog
  readonly filteredProducts = computed(() => {
    const category = this.activeCategory();
    const query = this.searchQuery().trim().toLowerCase();
    const fibers = this.selectedFiberFilters();
    const sort = this.sortBy();

    let list = this.products.filter((product) => {
      const matchesCategory = category === 'todos' || product.category === category;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query) ||
        product.fiberComposition.toLowerCase().includes(query) ||
        product.macroStitchName.toLowerCase().includes(query);
      const matchesFiber =
        fibers.length === 0 ||
        fibers.some((f) => product.fiberComposition.toLowerCase().includes(f.toLowerCase()));
      return matchesCategory && matchesQuery && matchesFiber;
    });

    if (sort === 'precio-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === 'precio-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sort === 'horas') {
      list = [...list].sort((a, b) => b.knittingHours - a.knittingHours);
    }
    return list;
  });

  // Computed Bespoke calculations
  readonly bespokeTotalHours = computed(() => {
    return this.bespokeGarment().baseHours + this.bespokeStitch().extraHours;
  });

  readonly bespokeEstimatedWeeks = computed(() => {
    const hours = this.bespokeTotalHours();
    if (hours <= 14) return '1 a 2 semanas';
    if (hours <= 32) return '2 a 3 semanas';
    return '3 a 4 semanas';
  });

  readonly bespokeTotalPrice = computed(() => {
    const base = this.bespokeGarment().basePrice * this.bespokeFiber().priceMultiplier;
    const stitchAddition = this.bespokeStitch().extraHours * 6;
    const buttonsCost = this.addonOliveButtons() ? 18 : 0;
    const initialsCost = this.addonEmbroideredInitials() ? 22 : 0;
    const bagCost = this.addonLavenderBag() ? 12 : 0;
    return Math.round(base + stitchAddition + buttonsCost + initialsCost + bagCost);
  });

  // Computed Cart Totals
  readonly cartCount = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.quantity, 0),
  );

  readonly cartSubtotal = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.price * item.quantity, 0),
  );

  readonly cartTotal = computed(() => {
    const sub = this.cartSubtotal();
    return sub + (this.giftWrapOrder() && sub > 0 ? 8 : 0);
  });

  // Actions
  selectCategory(cat: ProductCategory): void {
    this.activeCategory.set(cat);
    this.mobileMenuOpen.set(false);
  }

  toggleFiberFilter(fiberId: string): void {
    const current = this.selectedFiberFilters();
    if (current.includes(fiberId)) {
      this.selectedFiberFilters.set(current.filter((id) => id !== fiberId));
    } else {
      this.selectedFiberFilters.set([...current, fiberId]);
    }
  }

  clearFilters(): void {
    this.activeCategory.set('todos');
    this.searchQuery.set('');
    this.selectedFiberFilters.set([]);
    this.sortBy.set('destacados');
  }

  getSelectedSwatch(product: KnitProduct): YarnSwatch {
    return this.selectedSwatchByProduct()[product.id] ?? product.swatches[0];
  }

  selectProductSwatch(product: KnitProduct, swatch: YarnSwatch, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.selectedSwatchByProduct.update((prev) => ({
      ...prev,
      [product.id]: swatch,
    }));
  }

  setProductMacroHover(productId: string, isMacro: boolean): void {
    this.macroHoverByProduct.update((prev) => ({
      ...prev,
      [productId]: isMacro,
    }));
  }

  toggleProductMacro(productId: string, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    const current = !!this.macroHoverByProduct()[productId];
    this.setProductMacroHover(productId, !current);
  }

  isMacroActive(productId: string): boolean {
    return !!this.macroHoverByProduct()[productId];
  }

  openQuickView(product: KnitProduct): void {
    this.quickViewProduct.set(product);
    this.quickViewSwatch.set(this.getSelectedSwatch(product));
    this.quickViewSize.set(product.sizes[0]);
    this.quickViewMacroActive.set(false);
  }

  closeQuickView(): void {
    this.quickViewProduct.set(null);
  }

  addProductToCart(product: KnitProduct, customSwatch?: YarnSwatch, customSize?: string): void {
    const swatch = customSwatch ?? this.getSelectedSwatch(product);
    const size = customSize ?? product.sizes[0];
    const itemId = `${product.id}-${swatch.id}-${size}`;

    this.cartItems.update((items) => {
      const existing = items.find((i) => i.id === itemId);
      if (existing) {
        return items.map((i) => (i.id === itemId ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...items,
        {
          id: itemId,
          title: product.name,
          categoryLabel: product.categoryLabel,
          swatchName: swatch.name,
          swatchHex: swatch.hex,
          size,
          price: product.price,
          quantity: 1,
          isBespoke: false,
          image: product.imageMain,
          productId: product.id,
          primarySwatchId: swatch.id,
          estimatedHours: product.knittingHours,
        },
      ];
    });

    this.showToast(`"${product.name}" (${swatch.name}) añadido a tu cesta`);
    if (this.quickViewProduct()) {
      this.closeQuickView();
    }
  }

  addBespokeToCart(): void {
    const garment = this.bespokeGarment();
    const fiber = this.bespokeFiber();
    const primary = this.bespokePrimarySwatch();
    const secondary = this.bespokeSecondarySwatch();
    const stitch = this.bespokeStitch();
    const price = this.bespokeTotalPrice();

    const fitSummary =
      this.bespokeFitType() === 'medidas'
        ? `A Medida (${this.customChestCm()}cm pecho · ${this.customLengthCm()}cm largo · ${this.customSleeveCm()}cm manga)`
        : `Talla Base ${this.bespokeStandardSize()}`;

    const extras: string[] = [];
    if (this.addonOliveButtons()) extras.push('Botones de olivo');
    if (this.addonEmbroideredInitials())
      extras.push(`Iniciales "${this.addonInitialsText() || 'C'}"`);
    if (this.addonLavenderBag()) extras.push('Bolsa de lienzo & lavanda');

    const details = `${fiber.name} · ${stitch.name}${secondary ? ` · Combinado con ${secondary.name}` : ''}${extras.length ? ' · ' + extras.join(', ') : ''}`;

    const newItem: CartItem = {
      id: `bespoke-${Date.now()}`,
      title: `${garment.name} — encargo a medida`,
      categoryLabel: 'Taller a Medida',
      swatchName: primary.name,
      swatchHex: primary.hex,
      size: fitSummary,
      price,
      quantity: 1,
      isBespoke: true,
      bespokeDetails: details,
      image:
        'https://images.unsplash.com/photo-1584992236310-6edddc08a227?auto=format&fit=crop&w=900&q=85',
      bespokeGarmentId: garment.id,
      bespokeFiberId: fiber.id,
      bespokeStitchId: stitch.id,
      primarySwatchId: primary.id,
      secondarySwatchId: secondary?.id,
      secondarySwatchName: secondary?.name,
      fitType: this.bespokeFitType(),
      measurements:
        this.bespokeFitType() === 'medidas'
          ? {
              chest_cm: this.customChestCm(),
              length_cm: this.customLengthCm(),
              sleeve_cm: this.customSleeveCm(),
              head_or_hand_cm: this.customHeadOrHandCm(),
            }
          : {},
      addons: {
        olive_buttons: this.addonOliveButtons(),
        embroidered_initials: this.addonEmbroideredInitials() ? this.addonInitialsText() : false,
        lavender_bag: this.addonLavenderBag(),
      },
      clientNotes: this.customNotes().trim() || undefined,
      estimatedHours: this.bespokeTotalHours(),
    };

    this.cartItems.update((items) => [newItem, ...items]);
    this.bespokeAddedFeedback.set(true);
    setTimeout(() => this.bespokeAddedFeedback.set(false), 4000);
    this.showToast(`Tu encargo a medida (${garment.name}) fue registrado en la cesta`);
    this.cartOpen.set(true);
  }

  updateCartQuantity(itemId: string, delta: number): void {
    this.cartItems.update((items) =>
      items
        .map((item) => (item.id === itemId ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  }

  removeCartItem(itemId: string): void {
    this.cartItems.update((items) => items.filter((i) => i.id !== itemId));
  }

  async completeCheckout(): Promise<void> {
    this.checkoutError.set(null);

    if (this.supabase.isConfigured) {
      if (!this.auth.isAuthenticated()) {
        this.cartOpen.set(false);
        this.showToast('Inicia sesión para confirmar tu pedido y seguir su tejido en tu perfil');
        await this.router.navigate(['/acceso'], { queryParams: { returnUrl: '/perfil' } });
        return;
      }

      this.checkoutLoading.set(true);
      const { orderNumber, error } = await this.workshopApi.createOrderFromCart({
        items: this.cartItems(),
        subtotal: this.cartSubtotal(),
        giftWrapEnabled: this.giftWrapOrder(),
        giftWrapFee: this.giftWrapOrder() ? 8 : 0,
        totalAmount: this.cartTotal(),
      });
      this.checkoutLoading.set(false);

      if (error) {
        this.checkoutError.set(error);
        return;
      }

      this.lastOrderNumber.set(orderNumber);
      this.checkoutCompleted.set(true);
      setTimeout(async () => {
        this.cartItems.set([]);
        this.checkoutCompleted.set(false);
        this.cartOpen.set(false);
        this.showToast(`Pedido ${orderNumber} ingresado a la cola del taller.`);
        await this.router.navigate(['/perfil']);
      }, 2400);
      return;
    }

    // Modo local sin llaves de Supabase configuradas aún
    this.checkoutCompleted.set(true);
    setTimeout(() => {
      this.cartItems.set([]);
      this.checkoutCompleted.set(false);
      this.cartOpen.set(false);
      this.showToast('¡Gracias! Doña Conchita ha recibido tu pedido (modo vista previa).');
    }, 2400);
  }

  showToast(msg: string): void {
    this.toastMessage.set(msg);
    setTimeout(() => {
      if (this.toastMessage() === msg) {
        this.toastMessage.set(null);
      }
    }, 3800);
  }
}
