import { SavedMeasurements } from './supabase.model';

export type ProductCategory = 'todos' | 'monederos' | 'bufandas' | 'guantes' | 'gorros' | 'chales';

export interface YarnSwatch {
  id: string;
  name: string;
  hex: string;
  secondaryHex?: string;
  dyeOrigin: string;
}

export interface KnitProduct {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'todos'>;
  categoryLabel: string;
  price: number;
  badges: string[];
  shortDescription: string;
  story: string;
  fiberComposition: string;
  yarnWeight: string;
  needleSize: string;
  knittingHours: number;
  dimensions: string;
  careInstructions: string[];
  imageMain: string;
  imageMacro: string;
  macroStitchName: string;
  macroStitchDescription: string;
  swatches: YarnSwatch[];
  sizes: string[];
  inStock: boolean;
  featured?: boolean;
}

export interface BespokeGarmentOption {
  id: string;
  name: string;
  subtitle: string;
  basePrice: number;
  baseHours: number;
  skeinsRequired: number;
  iconType: 'sweater' | 'cardigan' | 'shawl' | 'set' | 'purse';
}

export interface BespokeFiberOption {
  id: string;
  name: string;
  composition: string;
  origin: string;
  warmthLevel: string;
  priceMultiplier: number;
  badge: string;
}

export interface BespokeStitchOption {
  id: string;
  name: string;
  textureDescription: string;
  density: string;
  extraHours: number;
  patternSvgType: 'cable' | 'rib' | 'moss' | 'bobble' | 'lace';
}

export interface CartItem {
  id: string;
  title: string;
  categoryLabel: string;
  swatchName: string;
  swatchHex: string;
  size: string;
  price: number;
  quantity: number;
  isBespoke: boolean;
  bespokeDetails?: string;
  image: string;
  // Metadata para persistir en Supabase order_items
  productId?: string;
  bespokeGarmentId?: string;
  bespokeFiberId?: string;
  bespokeStitchId?: string;
  primarySwatchId?: string;
  secondarySwatchId?: string;
  secondarySwatchName?: string;
  fitType?: 'talla' | 'medidas';
  measurements?: SavedMeasurements;
  addons?: Record<string, unknown>;
  clientNotes?: string;
  estimatedHours?: number;
}
