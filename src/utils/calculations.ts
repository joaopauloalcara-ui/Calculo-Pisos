import { CrossSellSuggestion, CrossSellTriggerContext, Product, QuoteItem } from '../types';

export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatNumber(value: number, decimals = 2): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// ==========================================
// 1. CALCULADORA INTELIGENTE DE PISOS
// ==========================================
export type FloorLayoutType = 'reta' | 'diagonal' | 'especial';

export interface FloorCalcInput {
  lengthM: number;
  widthM: number;
  layoutType: FloorLayoutType;
  lossPercent: number;
  boxYieldM2?: number;
  unitPrice?: number;
}

export interface FloorCalcResult {
  roomAreaM2: number;
  lossPercent: number;
  areaWithLossM2: number;
  boxesRequired: number | null;
  purchasedAreaM2: number | null;
  surplusAreaM2: number | null;
  totalPrice: number | null;
  missingYieldWarning: boolean;
  memorySteps: string[];
}

export function calculateFlooring(input: FloorCalcInput): FloorCalcResult {
  const length = Math.max(0, input.lengthM || 0);
  const width = Math.max(0, input.widthM || 0);
  const loss = Math.max(0, input.lossPercent || 0);
  const roomAreaM2 = length * width;
  const areaWithLossM2 = roomAreaM2 * (1 + loss / 100);

  const memorySteps: string[] = [
    `Área líquida do ambiente: ${formatNumber(length)} m × ${formatNumber(width)} m = ${formatNumber(roomAreaM2)} m²`,
    `Acréscimo de perda (${formatNumber(loss, 0)}% — paginação ${
      input.layoutType === 'reta' ? 'reta' : input.layoutType === 'diagonal' ? 'diagonal' : 'especial'
    }): ${formatNumber(roomAreaM2)} m² × ${(1 + loss / 100).toFixed(2)} = ${formatNumber(areaWithLossM2)} m²`,
  ];

  const boxYield = input.boxYieldM2 && input.boxYieldM2 > 0 ? input.boxYieldM2 : null;
  if (!boxYield) {
    memorySteps.push('Rendimento por caixa não informado: informe o m²/cx ou selecione um produto cadastrado para calcular o número exato de caixas.');
    return {
      roomAreaM2,
      lossPercent: loss,
      areaWithLossM2,
      boxesRequired: null,
      purchasedAreaM2: null,
      surplusAreaM2: null,
      totalPrice: null,
      missingYieldWarning: true,
      memorySteps,
    };
  }

  const rawBoxes = areaWithLossM2 / boxYield;
  const boxesRequired = roomAreaM2 > 0 ? Math.ceil(rawBoxes) : 0;
  const purchasedAreaM2 = boxesRequired * boxYield;
  const surplusAreaM2 = Math.max(0, purchasedAreaM2 - roomAreaM2);
  const totalPrice = input.unitPrice !== undefined ? boxesRequired * input.unitPrice : null;

  memorySteps.push(
    `Divisão pelo rendimento da caixa: ${formatNumber(areaWithLossM2)} m² ÷ ${formatNumber(boxYield)} m²/cx = ${formatNumber(rawBoxes)} caixas → arredondado sempre para cima: ${boxesRequired} caixa(s)`
  );
  memorySteps.push(
    `Cobertura total adquirida: ${boxesRequired} cx × ${formatNumber(boxYield)} m² = ${formatNumber(purchasedAreaM2)} m² (reserva técnica total de ${formatNumber(surplusAreaM2)} m² sobre a área líquida)`
  );

  return {
    roomAreaM2,
    lossPercent: loss,
    areaWithLossM2,
    boxesRequired,
    purchasedAreaM2,
    surplusAreaM2,
    totalPrice,
    missingYieldWarning: false,
    memorySteps,
  };
}

// ==========================================
// 2. CALCULADORA DE ARGAMASSA
// ==========================================
export type ApplicationLocation =
  | 'piso_interno'
  | 'piso_externo'
  | 'parede'
  | 'fachada'
  | 'area_molhada';

export type BaseCondition = 'regular' | 'irregular' | 'sobreposicao';
export type TrowelType = '6mm' | '8mm' | '10mm' | '15mm_meia_lua';

export interface MortarCalcInput {
  areaM2: number;
  tileType: 'Porcelanato' | 'Cerâmica' | 'Pastilha' | 'Pedra';
  tileWidthCm: number;
  tileLengthCm: number;
  location: ApplicationLocation;
  baseCondition: BaseCondition;
  doubleGluing: boolean;
  trowel: TrowelType;
  mortarProduct?: Product;
  customYieldKgPerM2?: number;
  customBagWeightKg?: number;
}

export interface MortarCalcResult {
  effectiveKgPerM2: number;
  totalKg: number;
  bagsRequired: number;
  bagWeightKg: number;
  totalPrice: number | null;
  isManufacturerData: boolean;
  isApproximateEstimate: boolean;
  recommendedTrowel: TrowelType;
  requiresDoubleGluing: boolean;
  warnings: string[];
  memorySteps: string[];
}

export function getRecommendedTrowel(tileWidthCm: number, tileLengthCm: number): TrowelType {
  const maxDim = Math.max(tileWidthCm, tileLengthCm);
  const areaCm2 = tileWidthCm * tileLengthCm;
  if (areaCm2 >= 3600 || maxDim >= 80) return '15mm_meia_lua';
  if (areaCm2 >= 900 || maxDim >= 45) return '10mm';
  if (areaCm2 >= 400) return '8mm';
  return '6mm';
}

export function shouldUseDoubleGluing(
  tileWidthCm: number,
  tileLengthCm: number,
  location: ApplicationLocation
): boolean {
  const areaCm2 = tileWidthCm * tileLengthCm;
  return areaCm2 >= 900 || location === 'fachada';
}

export function calculateMortar(input: MortarCalcInput): MortarCalcResult {
  const areaM2 = Math.max(0, input.areaM2 || 0);
  const recommendedTrowel = getRecommendedTrowel(input.tileWidthCm || 60, input.tileLengthCm || 60);
  const requiresDoubleGluing = shouldUseDoubleGluing(
    input.tileWidthCm || 60,
    input.tileLengthCm || 60,
    input.location
  );

  const warnings: string[] = [];
  const memorySteps: string[] = [];

  // Check mortar technical compatibility
  const selectedMortarType = input.mortarProduct?.specs.mortarType;
  if (selectedMortarType === 'AC-I') {
    if (input.tileType === 'Porcelanato' || input.tileType === 'Pedra') {
      warnings.push('Incompatibilidade técnica: Argamassa AC-I não possui aderência química para Porcelanato ou Pedras. Recomenda-se AC-III.');
    }
    if (input.location === 'piso_externo' || input.location === 'fachada') {
      warnings.push('Incompatibilidade técnica: Argamassa AC-I não pode ser usada em áreas externas ou fachadas. Use AC-II (cerâmica externa) ou AC-III.');
    }
  } else if (selectedMortarType === 'AC-II') {
    if (input.tileType === 'Porcelanato' && Math.max(input.tileWidthCm, input.tileLengthCm) > 60) {
      warnings.push('Atenção técnica: Para porcelanatos acima de 60×60 cm, recomenda-se AC-III de alta aderência.');
    }
    if (input.location === 'fachada') {
      warnings.push('Incompatibilidade técnica: Fachadas exigem argamassa AC-III ou Especial de alta deformabilidade.');
    }
  }

  if (input.baseCondition === 'sobreposicao' && selectedMortarType !== 'Especial' && selectedMortarType !== 'AC-III') {
    warnings.push('Base em sobreposição (piso sobre piso) exige argamassa específica Piso sobre Piso ou AC-III compatível.');
  }

  if (requiresDoubleGluing && !input.doubleGluing) {
    warnings.push(
      `Peças ${input.tileWidthCm}×${input.tileLengthCm} cm (≥ 900 cm²) ou aplicação em fachada exigem dupla colagem (argamassa no contrapiso e no tardoz da peça) para evitar desplacamento.`
    );
  }

  // Base yield resolution: Manufacturer first, else approximate trowel table
  const mfgYield =
    input.customYieldKgPerM2 && input.customYieldKgPerM2 > 0
      ? input.customYieldKgPerM2
      : input.mortarProduct?.specs.manufacturerYieldKgPerM2;

  const isManufacturerData = Boolean(mfgYield && mfgYield > 0);
  const isApproximateEstimate = !isManufacturerData;

  let baseKgPerM2 = 4.5;
  if (isManufacturerData && mfgYield) {
    baseKgPerM2 = mfgYield;
    memorySteps.push(
      `Consumo base do fabricante (${input.mortarProduct?.brand || 'informado'}): ${formatNumber(baseKgPerM2)} kg/m² (camada simples).`
    );
  } else {
    // Approximate fallback table by trowel size
    const trowelMap: Record<TrowelType, number> = {
      '6mm': 3.5,
      '8mm': 4.5,
      '10mm': 5.5,
      '15mm_meia_lua': 6.5,
    };
    baseKgPerM2 = trowelMap[input.trowel];
    memorySteps.push(
      `ESTIMATIVA APROXIMADA (fabricante não informou rendimento): referência média para desempenadeira ${
        input.trowel === '15mm_meia_lua' ? '15 mm / meia-lua' : input.trowel
      } de ~${formatNumber(baseKgPerM2)} kg/m².`
    );
  }

  // Double gluing adjustment (+65% over simple layer when manufacturer specifies single-layer base)
  let effectiveKgPerM2 = baseKgPerM2;
  if (input.doubleGluing) {
    effectiveKgPerM2 = baseKgPerM2 * 1.65;
    memorySteps.push(
      `Fator dupla colagem (+65% para preenchimento do verso da peça): ${formatNumber(baseKgPerM2)} × 1,65 = ${formatNumber(effectiveKgPerM2)} kg/m².`
    );
  }

  // Base irregularity adjustment
  if (input.baseCondition === 'irregular') {
    effectiveKgPerM2 = effectiveKgPerM2 * 1.15;
    memorySteps.push(`Ajuste para base irregular/desnível leve (+15%): ${formatNumber(effectiveKgPerM2)} kg/m².`);
  } else if (input.baseCondition === 'sobreposicao') {
    effectiveKgPerM2 = effectiveKgPerM2 * 1.05;
    memorySteps.push(`Ajuste técnico para sobreposição (+5%): ${formatNumber(effectiveKgPerM2)} kg/m².`);
  }

  const totalKg = areaM2 * effectiveKgPerM2;
  const bagWeightKg = input.customBagWeightKg || input.mortarProduct?.specs.bagWeightKg || 20;
  const rawBags = totalKg / bagWeightKg;
  const bagsRequired = areaM2 > 0 ? Math.ceil(rawBags) : 0;
  const totalPrice = input.mortarProduct ? bagsRequired * input.mortarProduct.price : null;

  memorySteps.push(
    `Consumo total estimado: ${formatNumber(areaM2)} m² × ${formatNumber(effectiveKgPerM2)} kg/m² = ${formatNumber(totalKg, 1)} kg.`
  );
  memorySteps.push(
    `Embalagens de ${bagWeightKg} kg: ${formatNumber(totalKg, 1)} kg ÷ ${bagWeightKg} kg = ${formatNumber(rawBags)} → arredondado para cima: ${bagsRequired} saco(s).`
  );

  return {
    effectiveKgPerM2,
    totalKg,
    bagsRequired,
    bagWeightKg,
    totalPrice,
    isManufacturerData,
    isApproximateEstimate,
    recommendedTrowel,
    requiresDoubleGluing,
    warnings,
    memorySteps,
  };
}

// ==========================================
// 3. CALCULADORA DE ESPAÇADORES E NIVELADORES
// ==========================================
export interface SpacerCalcInput {
  areaM2: number;
  tileWidthCm: number;
  tileLengthCm: number;
  jointMm: number;
  systemType: 'nivelador' | 'espacador_tradicional';
  dailyProductivityM2: number; // Para dimensionar cunhas reutilizáveis sem compra excessiva
  clipPackSize: number;
  wedgePackSize: number;
  spacerPackSize: number;
  manualOverrideClipsPerM2?: number;
}

export interface SpacerCalcResult {
  clipsPerM2: number;
  spacersPerM2: number;
  totalClipsNeeded: number;
  clipPacksRequired: number;
  totalWedgesNeeded: number;
  wedgePacksRequired: number;
  totalSpacersNeeded: number;
  spacerPacksRequired: number;
  memorySteps: string[];
}

export function calculateSpacers(input: SpacerCalcInput): SpacerCalcResult {
  const areaM2 = Math.max(0, input.areaM2 || 0);
  const wM = Math.max(0.1, (input.tileWidthCm || 60) / 100);
  const lM = Math.max(0.1, (input.tileLengthCm || 60) / 100);

  // Geometric formula:
  // Traditional cross spacers sit at intersections: ~ (1 / (wM * lM)) * 1.10 (10% perimeter border allowance)
  const tilesPerM2 = 1 / (wM * lM);
  const spacersPerM2 = Math.ceil(tilesPerM2 * 1.15);

  // Leveling clips sit along the edges of each tile (approx 1 clip every 30-45cm of joint, min 1 per side):
  // Standard manufacturer formula: ((1 / wM) + (1 / lM)) * clipsPerEdgeFactor
  const maxSide = Math.max(wM, lM);
  const clipsAlongSide = maxSide >= 0.8 ? 2 : 1;
  const rawClipsPerM2 = (1 / wM + 1 / lM) * clipsAlongSide * 1.08;
  const clipsPerM2 =
    input.manualOverrideClipsPerM2 && input.manualOverrideClipsPerM2 > 0
      ? input.manualOverrideClipsPerM2
      : Math.max(4, Math.ceil(rawClipsPerM2));

  const totalClipsNeeded = areaM2 > 0 ? Math.ceil(areaM2 * clipsPerM2) : 0;
  const clipPacksRequired = totalClipsNeeded > 0 ? Math.ceil(totalClipsNeeded / (input.clipPackSize || 100)) : 0;

  // Cunhas são reutilizáveis: dimensionar apenas para a frente de serviço diária (evita compra excessiva!)
  const wedgeCoverageArea = Math.min(areaM2, Math.max(10, input.dailyProductivityM2 || 20));
  const totalWedgesNeeded = areaM2 > 0 ? Math.ceil(wedgeCoverageArea * clipsPerM2) : 0;
  const wedgePacksRequired = totalWedgesNeeded > 0 ? Math.ceil(totalWedgesNeeded / (input.wedgePackSize || 50)) : 0;

  const totalSpacersNeeded = areaM2 > 0 ? Math.ceil(areaM2 * spacersPerM2) : 0;
  const spacerPacksRequired = totalSpacersNeeded > 0 ? Math.ceil(totalSpacersNeeded / (input.spacerPackSize || 100)) : 0;

  const memorySteps: string[] = [
    `Formato do revestimento: ${input.tileWidthCm} × ${input.tileLengthCm} cm (${formatNumber(tilesPerM2)} peças/m²) · Junta desejada: ${input.jointMm} mm.`,
  ];

  if (input.systemType === 'nivelador') {
    memorySteps.push(
      `Clipes niveladores (descartáveis): ${clipsPerM2} clipes/m² × ${formatNumber(areaM2)} m² = ${totalClipsNeeded} clipes → ${clipPacksRequired} pacote(s) de ${input.clipPackSize} un.`
    );
    memorySteps.push(
      `Cunhas reutilizáveis (evitando compra excessiva): calculadas para frente diária de ${formatNumber(wedgeCoverageArea, 0)} m² (${totalWedgesNeeded} cunhas) → ${wedgePacksRequired} pacote(s) de ${input.wedgePackSize} un.`
    );
  } else {
    memorySteps.push(
      `Espaçadores tradicionais em cruz: ~${spacersPerM2} peças/m² (incluindo bordas) × ${formatNumber(areaM2)} m² = ${totalSpacersNeeded} peças → ${spacerPacksRequired} pacote(s) de ${input.spacerPackSize} un.`
    );
  }

  return {
    clipsPerM2,
    spacersPerM2,
    totalClipsNeeded,
    clipPacksRequired,
    totalWedgesNeeded,
    wedgePacksRequired,
    totalSpacersNeeded,
    spacerPacksRequired,
    memorySteps,
  };
}

// ==========================================
// 4. GABINETES, PIAS E CUBAS (COMPATIBILIDADE)
// ==========================================
export interface KitchenFilterInput {
  availWidthCm: number;
  availDepthCm: number;
  availHeightCm: number;
  installationType: 'Todos' | 'Com pés' | 'Suspenso';
  units: number;
  frontClearanceCm: number;
  waterOutletPosition: 'Parede padrão' | 'Piso' | 'Lateral';
  drainPosition: 'Parede padrão' | 'Piso';
}

export interface KitchenCompatibilityResult {
  product: Product;
  warnings: string[];
  compatible: boolean;
}

export function evaluateKitchenCompatibility(
  products: Product[],
  filter: KitchenFilterInput
): KitchenCompatibilityResult[] {
  const cabinets = products.filter((p) => p.category === 'Gabinetes de cozinha');

  return cabinets
    .map((product) => {
      const w = product.dimensions.widthCm || 0;
      const d = product.dimensions.depthOrLengthCm || 0;
      const h = product.dimensions.heightOrThicknessCm || 0;

      // Strict dimensional gate: NEVER recommend dimensionally incompatible products
      const fitsDimensions =
        w <= (filter.availWidthCm || 999) &&
        d <= (filter.availDepthCm || 999) &&
        h <= (filter.availHeightCm || 999);

      const matchesInstall =
        filter.installationType === 'Todos' || product.specs.installationType === filter.installationType;

      const compatible = fitsDimensions && matchesInstall;
      const warnings: string[] = [];

      if (compatible) {
        const doorClearance = product.specs.doorSwingClearanceCm || 40;
        const neededFront = d + doorClearance;
        if (filter.frontClearanceCm > 0 && filter.frontClearanceCm < neededFront) {
          warnings.push(
            `Espaço frontal justo: o gabinete (${d} cm) + abertura de portas/gavetas (${doorClearance} cm) requer ${neededFront} cm livres (informado: ${filter.frontClearanceCm} cm).`
          );
        }
        if (filter.waterOutletPosition === 'Piso') {
          warnings.push(
            'Saída de água no piso: verifique recorte no fundo/base do gabinete e utilize engate flexível estendido.'
          );
        }
        if (filter.waterOutletPosition === 'Lateral') {
          warnings.push('Ponto de água lateral: confirme se há passagem livre sem interferir nas corrediças das gavetas.');
        }
        if (filter.drainPosition === 'Piso') {
          warnings.push('Ponto de esgoto no piso: exige sifão vertical/sanfonado com adaptação no fundo do balcão.');
        }
        if (!product.specs.includesBasin) {
          warnings.push('Modelo sem pia/cuba inclusa — recomenda-se incluir pia compatível na venda casada.');
        }
      }

      return { product, warnings, compatible };
    })
    .filter((item) => item.compatible);
}

// ==========================================
// 5. GABINETES DE BANHEIRO
// ==========================================
export interface BathroomFilterInput {
  availWidthCm: number;
  availDepthCm: number;
  basinType: 'Todos' | 'Apoio' | 'Embutir' | 'Sobrepor' | 'Esculpida';
  installationType: 'Todos' | 'Suspenso' | 'Com pés';
}

export function filterCompatibleBathroomVanities(
  products: Product[],
  filter: BathroomFilterInput
): Product[] {
  return products.filter((p) => {
    if (p.category !== 'Gabinetes de banheiro') return false;
    const w = p.dimensions.widthCm || 0;
    const d = p.dimensions.depthOrLengthCm || 0;
    if (w > (filter.availWidthCm || 999) || d > (filter.availDepthCm || 999)) return false;
    if (filter.installationType !== 'Todos' && p.specs.installationType !== filter.installationType) return false;
    if (filter.basinType !== 'Todos' && p.specs.basinType !== filter.basinType) return false;
    return true;
  });
}

// ==========================================
// 6. CALCULADORA DE LUSTRES E LUMINÁRIAS
// ==========================================
export type RoomLightingType =
  | 'Sala de estar'
  | 'Cozinha / Área de serviço'
  | 'Banheiro / Lavabo'
  | 'Quarto'
  | 'Escritório / Home Office'
  | 'Área externa / Varanda';

export const ROOM_LUX_STANDARDS: Record<RoomLightingType, { minLux: number; recLux: number; maxLux: number }> = {
  'Sala de estar': { minLux: 150, recLux: 200, maxLux: 250 },
  'Cozinha / Área de serviço': { minLux: 300, recLux: 350, maxLux: 450 },
  'Banheiro / Lavabo': { minLux: 200, recLux: 250, maxLux: 350 },
  'Quarto': { minLux: 100, recLux: 150, maxLux: 200 },
  'Escritório / Home Office': { minLux: 350, recLux: 450, maxLux: 550 },
  'Área externa / Varanda': { minLux: 100, recLux: 150, maxLux: 200 },
};

export interface LightingCalcInput {
  lengthM: number;
  widthM: number;
  ceilingHeightM: number;
  roomType: RoomLightingType;
  desiredStyle: 'Todos' | 'Lustre pendente' | 'Plafon LED' | 'Spot embutir' | 'Luminária tubular' | 'Arandela';
}

export interface LightingProductSuggestion {
  product: Product;
  fixtureLumens: number;
  suggestedQuantity: number;
  deliveredLumens: number;
  totalPrice: number;
}

export interface LightingCalcResult {
  areaM2: number;
  recommendedLux: number;
  heightFactor: number;
  requiredLumens: number;
  suggestions: LightingProductSuggestion[];
  memorySteps: string[];
}

export function calculateLighting(products: Product[], input: LightingCalcInput): LightingCalcResult {
  const length = Math.max(0, input.lengthM || 0);
  const width = Math.max(0, input.widthM || 0);
  const areaM2 = length * width;
  const standard = ROOM_LUX_STANDARDS[input.roomType];
  const recommendedLux = standard.recLux;

  // Height correction factor for ceilings > 2.8m
  const height = Math.max(2.2, input.ceilingHeightM || 2.7);
  const heightFactor = height > 2.8 ? 1 + (height - 2.8) * 0.18 : 1.0;

  const requiredLumens = Math.round(areaM2 * recommendedLux * heightFactor);

  const fixtures = products.filter((p) => {
    if (p.category !== 'Lustres e luminárias') return false;
    if (input.desiredStyle !== 'Todos' && p.specs.lightingStyle !== input.desiredStyle) return false;
    return (p.specs.lumens || p.yieldValue || 0) > 0;
  });

  const suggestions: LightingProductSuggestion[] = fixtures.map((product) => {
    const fixtureLumens = product.specs.lumens || product.yieldValue || 1000;
    const suggestedQuantity = areaM2 > 0 ? Math.max(1, Math.ceil(requiredLumens / fixtureLumens)) : 1;
    const deliveredLumens = suggestedQuantity * fixtureLumens;
    return {
      product,
      fixtureLumens,
      suggestedQuantity,
      deliveredLumens,
      totalPrice: suggestedQuantity * product.price,
    };
  });

  const memorySteps: string[] = [
    `Área do ambiente (${input.roomType}): ${formatNumber(length)} m × ${formatNumber(width)} m = ${formatNumber(areaM2)} m².`,
    `Iluminância estimada recomendada (NBR/prática luminotécnica): ${recommendedLux} lux (faixa ${standard.minLux}–${standard.maxLux} lx).`,
    `Fator de pé-direito (${formatNumber(height)} m): ×${formatNumber(heightFactor)} → Estimativa necessária: ${requiredLumens.toLocaleString('pt-BR')} lúmens.`,
  ];

  return {
    areaM2,
    recommendedLux,
    heightFactor,
    requiredLumens,
    suggestions,
    memorySteps,
  };
}

// ==========================================
// 7. SISTEMA INTELIGENTE DE VENDA CASADA
// ==========================================
export function generateCrossSellSuggestions(
  catalog: Product[],
  context: CrossSellTriggerContext
): CrossSellSuggestion[] {
  const { sourceProduct, areaM2 = 20, tileWidthCm, tileLengthCm, units = 1 } = context;
  const suggestions: CrossSellSuggestion[] = [];
  const addedProductIds = new Set<string>();

  const findById = (id: string) => catalog.find((p) => p.id === id);

  // Rule 1: PISO -> Argamassa, Espaçador/Nivelador, Cunha, Rejunte, Rodapé
  if (sourceProduct.category === 'Pisos e revestimentos') {
    const w = tileWidthCm || sourceProduct.dimensions.widthCm || 60;
    const l = tileLengthCm || sourceProduct.dimensions.depthOrLengthCm || 60;
    const isPorcelain = sourceProduct.specs.materialType === 'Porcelanato' || context.isPorcelain;

    // 1.1 Argamassa adequada
    const mortar =
      (isPorcelain
        ? catalog.find((p) => p.category === 'Argamassas' && p.specs.mortarType === 'AC-III')
        : catalog.find((p) => p.category === 'Argamassas' && p.specs.mortarType === 'AC-II')) ||
      catalog.find((p) => p.category === 'Argamassas');

    if (mortar && !addedProductIds.has(mortar.id)) {
      const mortarCalc = calculateMortar({
        areaM2,
        tileType: sourceProduct.specs.materialType || 'Porcelanato',
        tileWidthCm: w,
        tileLengthCm: l,
        location: 'piso_interno',
        baseCondition: 'regular',
        doubleGluing: shouldUseDoubleGluing(w, l, 'piso_interno'),
        trowel: getRecommendedTrowel(w, l),
        mortarProduct: mortar,
      });
      addedProductIds.add(mortar.id);
      suggestions.push({
        id: `cs-mortar-${mortar.id}`,
        product: mortar,
        suggestedQuantity: Math.max(1, mortarCalc.bagsRequired),
        reason: isPorcelain
          ? 'Argamassa AC-III indicada para porcelanato e dupla colagem'
          : 'Argamassa compatível com revestimento cerâmico',
        calculationNote: `${formatNumber(areaM2)} m² × ${formatNumber(mortarCalc.effectiveKgPerM2)} kg/m² = ${mortarCalc.bagsRequired} saco(s) de ${mortarCalc.bagWeightKg} kg`,
        isEstimate: mortarCalc.isApproximateEstimate,
        priority: 'essencial',
      });
    }

    // 1.2 Espaçadores / Niveladores
    const spacerCalc = calculateSpacers({
      areaM2,
      tileWidthCm: w,
      tileLengthCm: l,
      jointMm: sourceProduct.specs.minGroutMm || 1.5,
      systemType: isPorcelain || Math.max(w, l) >= 60 ? 'nivelador' : 'espacador_tradicional',
      dailyProductivityM2: 20,
      clipPackSize: 100,
      wedgePackSize: 50,
      spacerPackSize: 100,
    });

    if (isPorcelain || Math.max(w, l) >= 60) {
      const clip = catalog.find(
        (p) => p.category === 'Espaçadores e niveladores' && p.specs.spacerRole === 'clipe'
      );
      const wedge = catalog.find(
        (p) => p.category === 'Espaçadores e niveladores' && p.specs.spacerRole === 'cunha'
      );
      if (clip && !addedProductIds.has(clip.id)) {
        addedProductIds.add(clip.id);
        suggestions.push({
          id: `cs-clip-${clip.id}`,
          product: clip,
          suggestedQuantity: Math.max(1, spacerCalc.clipPacksRequired),
          reason: `Nivelamento essencial para peças ${w}×${l} cm`,
          calculationNote: `~${spacerCalc.clipsPerM2} clipes/m² para ${formatNumber(areaM2)} m² = ${spacerCalc.totalClipsNeeded} un (${spacerCalc.clipPacksRequired} pct)`,
          isEstimate: true,
          priority: 'essencial',
        });
      }
      if (wedge && !addedProductIds.has(wedge.id)) {
        addedProductIds.add(wedge.id);
        suggestions.push({
          id: `cs-wedge-${wedge.id}`,
          product: wedge,
          suggestedQuantity: Math.max(1, spacerCalc.wedgePacksRequired),
          reason: 'Cunhas reutilizáveis (lote econômico para produtividade diária)',
          calculationNote: `${spacerCalc.totalWedgesNeeded} cunhas reutilizáveis (${spacerCalc.wedgePacksRequired} pct)`,
          isEstimate: true,
          priority: 'recomendado',
        });
      }
    } else {
      const spacer = catalog.find(
        (p) => p.category === 'Espaçadores e niveladores' && p.specs.spacerRole === 'espacador'
      );
      if (spacer && !addedProductIds.has(spacer.id)) {
        addedProductIds.add(spacer.id);
        suggestions.push({
          id: `cs-spacer-${spacer.id}`,
          product: spacer,
          suggestedQuantity: Math.max(1, spacerCalc.spacerPacksRequired),
          reason: `Alinhamento de juntas (${sourceProduct.specs.minGroutMm || 3} mm)`,
          calculationNote: `~${spacerCalc.spacersPerM2} un/m² para ${formatNumber(areaM2)} m² (${spacerCalc.spacerPacksRequired} pct)`,
          isEstimate: true,
          priority: 'essencial',
        });
      }
    }

    // 1.3 Rejunte
    const grout =
      (isPorcelain
        ? catalog.find((p) => p.specs.accessoryGroup === 'Rejunte' && p.id.includes('acrilico'))
        : catalog.find((p) => p.specs.accessoryGroup === 'Rejunte' && p.id.includes('cimenticio'))) ||
      catalog.find((p) => p.specs.accessoryGroup === 'Rejunte');

    if (grout && !addedProductIds.has(grout.id)) {
      const m2PerKg = grout.specs.groutCoverageM2PerKg || 3.5;
      const kgPerPkg = grout.specs.groutKgPerBag || 1;
      const qty = Math.max(1, Math.ceil(areaM2 / (m2PerKg * kgPerPkg)));
      addedProductIds.add(grout.id);
      suggestions.push({
        id: `cs-grout-${grout.id}`,
        product: grout,
        suggestedQuantity: qty,
        reason: 'Rejuntamento impermeável das juntas',
        calculationNote: `Estimativa aproximada (~${m2PerKg} m²/kg) para ${formatNumber(areaM2)} m² = ${qty} emb.`,
        isEstimate: true,
        priority: 'essencial',
      });
    }

    // 1.4 Rodapé
    const baseboard = catalog.find((p) => p.specs.accessoryGroup === 'Rodapé');
    if (baseboard && !addedProductIds.has(baseboard.id)) {
      const estPerimeter = Math.sqrt(areaM2) * 4 * 0.9; // approx minus doors
      const barLen = baseboard.yieldValue || 2.4;
      const qty = Math.max(2, Math.ceil(estPerimeter / barLen));
      addedProductIds.add(baseboard.id);
      suggestions.push({
        id: `cs-baseboard-${baseboard.id}`,
        product: baseboard,
        suggestedQuantity: qty,
        reason: 'Acabamento de rodapé perimetral (quando aplicável em sala/quarto)',
        calculationNote: `Perímetro estimado ~${formatNumber(estPerimeter, 1)} m ÷ ${barLen} m/barra = ${qty} barras`,
        isEstimate: true,
        priority: 'recomendado',
      });
    }
  }

  // Rule 2: GABINETES / PIAS / BANHEIRO / LUSTRES -> Compatible IDs defined on product
  if (sourceProduct.compatibleProductIds && sourceProduct.compatibleProductIds.length > 0) {
    sourceProduct.compatibleProductIds.forEach((compId) => {
      const comp = findById(compId);
      if (!comp || addedProductIds.has(comp.id)) return;
      // If floor, already handled above
      if (sourceProduct.category === 'Pisos e revestimentos') return;

      addedProductIds.add(comp.id);
      let suggestedQty = units;
      let note = `1 unidade por ${sourceProduct.category.toLowerCase()} selecionado`;

      if (comp.specs.accessoryGroup === 'Engate flexível') {
        suggestedQty = units * 2;
        note = 'Sugerido 2 engates (água fria/quente ou ponto reserva) ou 1 se ponto único';
      } else if (comp.specs.accessoryGroup === 'Lâmpada' && sourceProduct.specs.bulbCount) {
        suggestedQty = units * sourceProduct.specs.bulbCount;
        note = `${sourceProduct.specs.bulbCount} lâmpadas compatíveis (${sourceProduct.specs.socketType || 'E27'}) por lustre`;
      }

      suggestions.push({
        id: `cs-rel-${comp.id}`,
        product: comp,
        suggestedQuantity: suggestedQty,
        reason: `Complemento técnico compatível com ${sourceProduct.name.split(' ').slice(0, 4).join(' ')}`,
        calculationNote: note,
        isEstimate: false,
        priority:
          comp.specs.accessoryGroup === 'Sifão' ||
          comp.specs.accessoryGroup === 'Válvula' ||
          comp.specs.accessoryGroup === 'Torneira' ||
          comp.specs.accessoryGroup === 'Lâmpada'
            ? 'essencial'
            : 'recomendado',
      });
    });
  }

  return suggestions;
}

// ==========================================
// 8. DETECTOR DE MATERIAIS FALTANDO NO ORÇAMENTO
// ==========================================
export function detectMissingQuoteItems(items: QuoteItem[], catalog: Product[]): string[] {
  const warnings: string[] = [];
  const categories = new Set(items.map((i) => i.category));
  const groups = new Set(
    items.map((i) => catalog.find((p) => p.id === i.productId)?.specs.accessoryGroup).filter(Boolean)
  );

  if (categories.has('Pisos e revestimentos')) {
    if (!categories.has('Argamassas')) {
      warnings.push('Há pisos no orçamento, mas nenhuma Argamassa foi adicionada.');
    }
    if (!categories.has('Espaçadores e niveladores')) {
      warnings.push('Faltam Espaçadores ou Clipes Niveladores para assentamento do piso.');
    }
    if (!groups.has('Rejunte')) {
      warnings.push('Falta Rejunte compatível para finalização do piso.');
    }
  }

  if (categories.has('Gabinetes de cozinha') || categories.has('Gabinetes de banheiro') || categories.has('Pias e cubas')) {
    if (!groups.has('Torneira')) warnings.push('Há gabinete/pia no orçamento sem Torneira selecionada.');
    if (!groups.has('Sifão')) warnings.push('Falta Sifão para ligação hidráulica do gabinete/cuba.');
    if (!groups.has('Válvula')) warnings.push('Falta Válvula de escoamento para a cuba/pia.');
    if (!groups.has('Engate flexível')) warnings.push('Falta Engate Flexível para conexão da torneira.');
  }

  if (categories.has('Lustres e luminárias')) {
    const needsBulb = items.some((i) => {
      const p = catalog.find((c) => c.id === i.productId);
      return p && p.specs.integratedLed === false;
    });
    if (needsBulb && !groups.has('Lâmpada')) {
      warnings.push('Há lustre sem LED integrado no orçamento e nenhuma lâmpada compatível foi incluída.');
    }
  }

  return warnings;
}
