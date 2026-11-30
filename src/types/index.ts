export type ProductCategory =
  | 'Pisos e revestimentos'
  | 'Gabinetes de cozinha'
  | 'Pias e cubas'
  | 'Argamassas'
  | 'Gabinetes de banheiro'
  | 'Lustres e luminárias'
  | 'Espaçadores e niveladores'
  | 'Acessórios para banheiro'
  | 'Complementos para instalação';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Pisos e revestimentos',
  'Gabinetes de cozinha',
  'Pias e cubas',
  'Argamassas',
  'Gabinetes de banheiro',
  'Lustres e luminárias',
  'Espaçadores e niveladores',
  'Acessórios para banheiro',
  'Complementos para instalação',
];

export type SaleUnit = 'cx' | 'sc' | 'un' | 'pct' | 'm²' | 'kit' | 'm';

export interface ProductDimensions {
  widthCm?: number;
  depthOrLengthCm?: number;
  heightOrThicknessCm?: number;
}

export interface ProductSpecs {
  // Pisos
  materialType?: 'Porcelanato' | 'Cerâmica' | 'Pastilha' | 'Pedra';
  finish?: string;
  minGroutMm?: number;
  // Argamassa
  mortarType?: 'AC-I' | 'AC-II' | 'AC-III' | 'Especial';
  bagWeightKg?: number;
  manufacturerYieldKgPerM2?: number; // kg/m² informado pelo fabricante
  // Espaçadores / Niveladores
  spacerRole?: 'espacador' | 'clipe' | 'cunha';
  jointMm?: number;
  piecesPerPack?: number;
  manufacturerPiecesPerM2Note?: string;
  // Gabinetes / Pias / Cubas
  installationType?: 'Suspenso' | 'Com pés' | 'Embutir' | 'Apoio' | 'Sobrepor';
  basinType?: 'Apoio' | 'Embutir' | 'Sobrepor' | 'Esculpida' | 'Sem cuba' | 'Inox integrada';
  includesBasin?: boolean;
  includesMirror?: boolean;
  doorSwingClearanceCm?: number;
  waterPosition?: 'Parede padrão' | 'Piso' | 'Qualquer';
  faucetHole?: boolean;
  // Iluminação
  lightingStyle?: 'Lustre pendente' | 'Plafon LED' | 'Spot embutir' | 'Luminária tubular' | 'Arandela';
  lumens?: number;
  integratedLed?: boolean;
  socketType?: string;
  bulbCount?: number;
  colorTempK?: number;
  // Acessórios / Complementos
  accessoryGroup?:
    | 'Porta-toalha'
    | 'Papeleira'
    | 'Cabide'
    | 'Saboneteira'
    | 'Prateleira'
    | 'Kit de acessórios'
    | 'Ralo'
    | 'Torneira'
    | 'Válvula'
    | 'Sifão'
    | 'Engate flexível'
    | 'Rejunte'
    | 'Rodapé'
    | 'Lâmpada'
    | 'Instalação elétrica';
  faucetSpout?: 'Bica alta' | 'Bica baixa' | 'Parede' | 'Cozinha';
  groutKgPerBag?: number;
  groutCoverageM2PerKg?: number;
  notes?: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: ProductCategory;
  brand: string;
  dimensions: ProductDimensions;
  dimensionsLabel: string;
  saleUnit: SaleUnit;
  price: number;
  yieldValue?: number; // e.g., m² per box for floors, kg/m² for mortar, lumens for lighting, pieces per pack
  yieldUnit?: string; // e.g., 'm²/cx', 'kg/m²', 'lm', 'un/pct'
  packaging: string; // e.g., 'Caixa 2,40 m²', 'Saco 20 kg', 'Pacote 100 un'
  specs: ProductSpecs;
  compatibleProductIds: string[];
}

export interface QuoteItem {
  id: string;
  productId: string;
  productName: string;
  productCode: string;
  category: ProductCategory;
  quantity: number;
  saleUnit: SaleUnit;
  unitPrice: number;
  discountPercent: number;
  totalPrice: number;
  calculationSummary?: string;
  isCrossSell?: boolean;
}

export type QuoteStatus = 'Orçamento' | 'Venda Concluída' | 'Cancelado';

export interface CustomerInfo {
  name: string;
  phone: string;
  salesperson: string;
  date: string;
  notes: string;
}

export interface QuoteRecord {
  id: string;
  number: string;
  status: QuoteStatus;
  customer: CustomerInfo;
  items: QuoteItem[];
  subtotal: number;
  totalDiscount: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface CrossSellSuggestion {
  id: string;
  product: Product;
  suggestedQuantity: number;
  reason: string;
  calculationNote: string;
  isEstimate: boolean;
  priority: 'essencial' | 'recomendado';
}

export interface CrossSellTriggerContext {
  sourceProduct: Product;
  sourceLabel: string;
  areaM2?: number;
  tileWidthCm?: number;
  tileLengthCm?: number;
  units?: number;
  isPorcelain?: boolean;
}

export interface SharedCalcContext {
  areaM2?: number;
  tileWidthCm?: number;
  tileLengthCm?: number;
  isPorcelain?: boolean;
  floorProductId?: string;
}

export type AppView =
  | 'home'
  | 'floors'
  | 'mortar'
  | 'complements'
  | 'quote'
  | 'products'
  | 'history'
  | 'reports';

export type ComplementTab =
  | 'spacers'
  | 'kitchen'
  | 'bathroom'
  | 'lighting'
  | 'accessories';
