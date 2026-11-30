import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Info, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  calculateFlooring,
  FloorLayoutType,
  formatCurrency,
  formatNumber,
} from '../utils/calculations';

export const FloorCalculator: React.FC = () => {
  const { products, addItemToQuote, setSharedCalc, setView, setComplementTab } = useStore();
  const floorProducts = useMemo(
    () => products.filter((p) => p.category === 'Pisos e revestimentos'),
    [products]
  );

  const [selectedProductId, setSelectedProductId] = useState<string>(
    floorProducts[0]?.id || 'custom'
  );
  const selectedProduct = floorProducts.find((p) => p.id === selectedProductId);

  const [lengthM, setLengthM] = useState<string>('5.0');
  const [widthM, setWidthM] = useState<string>('4.2');
  const [layoutType, setLayoutType] = useState<FloorLayoutType>('reta');
  const [lossPercent, setLossPercent] = useState<string>('10');
  const [customYieldM2, setCustomYieldM2] = useState<string>(
    floorProducts[0]?.yieldValue ? String(floorProducts[0].yieldValue) : ''
  );
  const [customDimW, setCustomDimW] = useState<string>('60');
  const [customDimL, setCustomDimL] = useState<string>('60');

  const handleProductChange = (id: string) => {
    setSelectedProductId(id);
    const found = floorProducts.find((p) => p.id === id);
    if (found) {
      setCustomYieldM2(found.yieldValue ? String(found.yieldValue) : '');
      if (found.dimensions.widthCm) setCustomDimW(String(found.dimensions.widthCm));
      if (found.dimensions.depthOrLengthCm) setCustomDimL(String(found.dimensions.depthOrLengthCm));
    }
  };

  const handleLayoutChange = (type: FloorLayoutType) => {
    setLayoutType(type);
    if (type === 'reta') setLossPercent('10');
    else if (type === 'diagonal') setLossPercent('15');
    else if (Number(lossPercent) < 15) setLossPercent('20');
  };

  const parsedLength = parseFloat(lengthM.replace(',', '.')) || 0;
  const parsedWidth = parseFloat(widthM.replace(',', '.')) || 0;
  const parsedLoss = parseFloat(lossPercent.replace(',', '.')) || 0;
  const parsedYield = parseFloat(customYieldM2.replace(',', '.')) || undefined;

  const result = useMemo(
    () =>
      calculateFlooring({
        lengthM: parsedLength,
        widthM: parsedWidth,
        layoutType,
        lossPercent: parsedLoss,
        boxYieldM2: parsedYield,
        unitPrice: selectedProduct?.price,
      }),
    [parsedLength, parsedWidth, layoutType, parsedLoss, parsedYield, selectedProduct]
  );

  const tileW = selectedProduct?.dimensions.widthCm || parseFloat(customDimW) || 60;
  const tileL = selectedProduct?.dimensions.depthOrLengthCm || parseFloat(customDimL) || 60;

  const syncContextAndGo = (target: 'mortar' | 'spacers') => {
    setSharedCalc({
      areaM2: Number(result.areaWithLossM2.toFixed(2)),
      tileWidthCm: tileW,
      tileLengthCm: tileL,
      isPorcelain: selectedProduct?.specs.materialType === 'Porcelanato',
      floorProductId: selectedProduct?.id,
    });
    if (target === 'mortar') {
      setView('mortar');
    } else {
      setComplementTab('spacers');
      setView('complements');
    }
  };

  const handleAddToQuote = () => {
    if (!selectedProduct || !result.boxesRequired) return;
    setSharedCalc({
      areaM2: Number(result.areaWithLossM2.toFixed(2)),
      tileWidthCm: tileW,
      tileLengthCm: tileL,
      isPorcelain: selectedProduct.specs.materialType === 'Porcelanato',
      floorProductId: selectedProduct.id,
    });

    const summary = `Ambiente ${formatNumber(parsedLength)}×${formatNumber(parsedWidth)} m (${formatNumber(
      result.roomAreaM2
    )} m²) + ${parsedLoss}% perda = ${formatNumber(result.areaWithLossM2)} m² → ${
      result.boxesRequired
    } cx (${formatNumber(result.purchasedAreaM2 || 0)} m²)`;

    addItemToQuote(selectedProduct, result.boxesRequired, summary, {
      triggerCrossSell: true,
      crossSellCtx: {
        areaM2: result.purchasedAreaM2 || result.areaWithLossM2,
        tileWidthCm: tileW,
        tileLengthCm: tileL,
        isPorcelain: selectedProduct.specs.materialType === 'Porcelanato',
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Calculadora Inteligente de Pisos</h1>
          <p className="text-sm text-slate-600 mt-1">
            Informe as medidas do ambiente e o modelo para calcular caixas arredondadas para cima e venda casada automática.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Comprimento do ambiente (m)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={lengthM}
                onChange={(e) => setLengthM(e.target.value)}
                placeholder="Ex: 5.00"
                className="w-full px-3.5 py-2.5 text-base font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Largura do ambiente (m)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={widthM}
                onChange={(e) => setWidthM(e.target.value)}
                placeholder="Ex: 4.20"
                className="w-full px-3.5 py-2.5 text-base font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Modelo ou dimensão do piso
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => handleProductChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              {floorProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.yieldValue ? `${formatNumber(p.yieldValue)} m²/cx` : 'Sem rendimento'}) —{' '}
                  {formatCurrency(p.price)}/cx
                </option>
              ))}
              <option value="custom">Outro modelo (informar dimensão e rendimento manualmente)</option>
            </select>
            {selectedProduct && (
              <p className="text-xs text-slate-500 mt-1.5">
                {selectedProduct.brand} · {selectedProduct.dimensionsLabel} · {selectedProduct.packaging}
                {selectedProduct.specs.notes ? ` · ${selectedProduct.specs.notes}` : ''}
              </p>
            )}
          </div>

          {selectedProductId === 'custom' && (
            <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Largura da peça (cm)
                </label>
                <input
                  type="number"
                  value={customDimW}
                  onChange={(e) => setCustomDimW(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Comprimento da peça (cm)
                </label>
                <input
                  type="number"
                  value={customDimL}
                  onChange={(e) => setCustomDimL(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Tipo de instalação e percentual de perda
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'reta' as const, label: 'Instalação Reta', hint: 'Sugestão 10%' },
                { id: 'diagonal' as const, label: 'Instalação Diagonal', hint: 'Sugestão 15%' },
                { id: 'especial' as const, label: 'Paginação Especial', hint: 'Configurável' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleLayoutChange(opt.id)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    layoutType === opt.id
                      ? 'border-blue-700 bg-blue-50/60 text-blue-900'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className="text-sm font-semibold">{opt.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{opt.hint}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Percentual de perda (%)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                max="50"
                value={lossPercent}
                onChange={(e) => setLossPercent(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Rendimento da caixa (m²/cx)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={customYieldM2}
                onChange={(e) => setCustomYieldM2(e.target.value)}
                placeholder="Ex: 2.43"
                className="w-full px-3.5 py-2.5 text-base font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>
        </div>

        {/* Results & Calculation Memory */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">Resultado do Cálculo</h2>
              <span className="text-xs font-medium text-slate-500">Arredondamento sempre para cima</span>
            </div>

            {result.missingYieldWarning && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  Dados insuficientes para fechar as caixas: informe o rendimento da caixa (m²/cx) informado na embalagem do fabricante.
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block">Área do ambiente</span>
                <span className="text-xl font-mono font-bold text-slate-900 tabular-nums">
                  {formatNumber(result.roomAreaM2)} m²
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block">
                  Com perda ({formatNumber(result.lossPercent, 0)}%)
                </span>
                <span className="text-xl font-mono font-bold text-slate-900 tabular-nums">
                  {formatNumber(result.areaWithLossM2)} m²
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200">
                <span className="text-xs font-semibold text-blue-800 block">Caixas necessárias</span>
                <span className="text-2xl font-mono font-bold text-blue-900 tabular-nums">
                  {result.boxesRequired !== null ? `${result.boxesRequired} cx` : '—'}
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block">Total m² comprados</span>
                <span className="text-xl font-mono font-bold text-slate-900 tabular-nums">
                  {result.purchasedAreaM2 !== null ? `${formatNumber(result.purchasedAreaM2)} m²` : '—'}
                </span>
              </div>
            </div>

            {result.totalPrice !== null && (
              <div className="pt-2 border-t border-slate-200 flex items-baseline justify-between">
                <span className="text-sm font-medium text-slate-600">Valor total do piso</span>
                <span className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
                  {formatCurrency(result.totalPrice)}
                </span>
              </div>
            )}

            <div className="space-y-2.5 pt-2">
              {selectedProduct ? (
                <button
                  type="button"
                  disabled={!result.boxesRequired || result.boxesRequired <= 0}
                  onClick={handleAddToQuote}
                  className="w-full py-3 px-4 bg-blue-700 text-white text-sm font-semibold rounded-lg hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar ao Orçamento e Sugerir Complementos
                </button>
              ) : (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                  <Info className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>Selecione um produto cadastrado para adicionar diretamente ao orçamento.</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => syncContextAndGo('mortar')}
                  className="py-2.5 px-3 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center justify-center gap-1"
                >
                  Calcular Argamassa <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => syncContextAndGo('spacers')}
                  className="py-2.5 px-3 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center justify-center gap-1"
                >
                  Calcular Niveladores <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Calculation Memory */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-blue-700" />
              <h3 className="text-sm font-bold text-slate-900">Memória de cálculo</h3>
            </div>
            <ol className="space-y-2 text-xs text-slate-600 list-decimal pl-4">
              {result.memorySteps.map((step, idx) => (
                <li key={idx} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
