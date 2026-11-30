import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  ApplicationLocation,
  BaseCondition,
  calculateMortar,
  formatCurrency,
  formatNumber,
  getRecommendedTrowel,
  shouldUseDoubleGluing,
  TrowelType,
} from '../utils/calculations';

export const MortarCalculator: React.FC = () => {
  const { products, sharedCalc, addItemToQuote } = useStore();
  const mortarProducts = useMemo(() => products.filter((p) => p.category === 'Argamassas'), [products]);

  const [areaM2, setAreaM2] = useState<string>(sharedCalc.areaM2 ? String(sharedCalc.areaM2) : '24');
  const [tileType, setTileType] = useState<'Porcelanato' | 'Cerâmica' | 'Pastilha' | 'Pedra'>(
    sharedCalc.isPorcelain === false ? 'Cerâmica' : 'Porcelanato'
  );
  const [tileWidthCm, setTileWidthCm] = useState<string>(
    sharedCalc.tileWidthCm ? String(sharedCalc.tileWidthCm) : '90'
  );
  const [tileLengthCm, setTileLengthCm] = useState<string>(
    sharedCalc.tileLengthCm ? String(sharedCalc.tileLengthCm) : '90'
  );
  const [location, setLocation] = useState<ApplicationLocation>('piso_interno');
  const [baseCondition, setBaseCondition] = useState<BaseCondition>('regular');
  const [selectedMortarId, setSelectedMortarId] = useState<string>(
    mortarProducts.find((p) => p.specs.mortarType === 'AC-III')?.id || mortarProducts[0]?.id || ''
  );

  const parsedW = parseFloat(tileWidthCm) || 60;
  const parsedL = parseFloat(tileLengthCm) || 60;
  const autoTrowel = getRecommendedTrowel(parsedW, parsedL);
  const autoDouble = shouldUseDoubleGluing(parsedW, parsedL, location);

  const [trowel, setTrowel] = useState<TrowelType>(autoTrowel);
  const [doubleGluing, setDoubleGluing] = useState<boolean>(autoDouble);
  const [customYield, setCustomYield] = useState<string>('');

  useEffect(() => {
    setTrowel(autoTrowel);
    setDoubleGluing(autoDouble);
  }, [autoTrowel, autoDouble]);

  const selectedMortar = mortarProducts.find((p) => p.id === selectedMortarId);

  const result = useMemo(
    () =>
      calculateMortar({
        areaM2: parseFloat(areaM2.replace(',', '.')) || 0,
        tileType,
        tileWidthCm: parsedW,
        tileLengthCm: parsedL,
        location,
        baseCondition,
        doubleGluing,
        trowel,
        mortarProduct: selectedMortar,
        customYieldKgPerM2: customYield ? parseFloat(customYield.replace(',', '.')) : undefined,
      }),
    [areaM2, tileType, parsedW, parsedL, location, baseCondition, doubleGluing, trowel, selectedMortar, customYield]
  );

  const handleAdd = () => {
    if (!selectedMortar || result.bagsRequired <= 0) return;
    const summary = `${areaM2} m² · ${tileType} ${parsedW}×${parsedL} cm · ${
      doubleGluing ? 'Dupla colagem' : 'Camada simples'
    } (${formatNumber(result.effectiveKgPerM2)} kg/m²) → ${result.bagsRequired} sc de ${result.bagWeightKg} kg`;
    addItemToQuote(selectedMortar, result.bagsRequired, summary, { triggerCrossSell: false });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Calculadora de Argamassa</h1>
        <p className="text-sm text-slate-600 mt-1">
          Prioriza o rendimento técnico do fabricante, verifica dupla colagem, desempenadeira e incompatibilidades de aplicação.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Área total (m²)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={areaM2}
                onChange={(e) => setAreaM2(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Tipo de revestimento
              </label>
              <select
                value={tileType}
                onChange={(e) => setTileType(e.target.value as typeof tileType)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Porcelanato">Porcelanato</option>
                <option value="Cerâmica">Cerâmica</option>
                <option value="Pastilha">Pastilha</option>
                <option value="Pedra">Pedra natural</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Dimensão (cm)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={tileWidthCm}
                  onChange={(e) => setTileWidthCm(e.target.value)}
                  aria-label="Largura da peça em cm"
                  className="w-full px-2.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg"
                />
                <span className="text-slate-400 text-xs">×</span>
                <input
                  type="number"
                  value={tileLengthCm}
                  onChange={(e) => setTileLengthCm(e.target.value)}
                  aria-label="Comprimento da peça em cm"
                  className="w-full px-2.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Local de aplicação
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value as ApplicationLocation)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="piso_interno">Piso interno</option>
                <option value="piso_externo">Piso externo</option>
                <option value="parede">Parede interna</option>
                <option value="area_molhada">Área molhada (banheiro / box)</option>
                <option value="fachada">Fachada</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Condição da base / contrapiso
              </label>
              <select
                value={baseCondition}
                onChange={(e) => setBaseCondition(e.target.value as BaseCondition)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="regular">Base regular / nivelada</option>
                <option value="irregular">Base com leve irregularidade (+15%)</option>
                <option value="sobreposicao">Piso sobre piso (sobreposição)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Argamassa disponível no cadastro
            </label>
            <select
              value={selectedMortarId}
              onChange={(e) => {
                setSelectedMortarId(e.target.value);
                setCustomYield('');
              }}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {mortarProducts.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {formatCurrency(m.price)}/sc ({m.specs.manufacturerYieldKgPerM2 ? `${m.specs.manufacturerYieldKgPerM2} kg/m² fabricante` : 'sem rendimento cadastrado'})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Desempenadeira
              </label>
              <select
                value={trowel}
                onChange={(e) => setTrowel(e.target.value as TrowelType)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="6mm">Dentada 6 mm</option>
                <option value="8mm">Dentada 8 mm</option>
                <option value="10mm">Dentada 10 mm</option>
                <option value="15mm_meia_lua">15 mm / Meia-lua</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rendimento fabricante (kg/m²)
              </label>
              <input
                type="number"
                step="0.1"
                value={customYield}
                onChange={(e) => setCustomYield(e.target.value)}
                placeholder={
                  selectedMortar?.specs.manufacturerYieldKgPerM2
                    ? `${selectedMortar.specs.manufacturerYieldKgPerM2} (padrão)`
                    : 'Não informado'
                }
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div className="flex items-end">
              <label className="w-full flex items-center gap-2.5 p-2.5 border border-slate-200 rounded-lg bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={doubleGluing}
                  onChange={(e) => setDoubleGluing(e.target.checked)}
                  className="w-4 h-4 accent-blue-700 rounded"
                />
                <span className="text-xs font-semibold text-slate-800">Dupla colagem</span>
              </label>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">Resultado Técnico</h2>
              <span
                className={`text-xs font-semibold ${
                  result.isManufacturerData ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {result.isManufacturerData ? 'Dado técnico do fabricante' : 'Estimativa aproximada'}
              </span>
            </div>

            {result.isApproximateEstimate && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  Este produto não possui rendimento técnico cadastrado pelo fabricante. O valor exibido é uma <strong>estimativa aproximada</strong> pela desempenadeira selecionada — nunca exato.
                </span>
              </div>
            )}

            {result.warnings.map((w, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                <span>{w}</span>
              </div>
            ))}

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block">Consumo total (kg)</span>
                <span className="text-xl font-mono font-bold text-slate-900 tabular-nums">
                  {result.isApproximateEstimate ? '~' : ''}
                  {formatNumber(result.totalKg, 1)} kg
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200">
                <span className="text-xs font-semibold text-blue-800 block">
                  Sacos de {result.bagWeightKg} kg
                </span>
                <span className="text-2xl font-mono font-bold text-blue-900 tabular-nums">
                  {result.bagsRequired} sc
                </span>
              </div>
            </div>

            {result.totalPrice !== null && (
              <div className="pt-2 border-t border-slate-200 flex items-baseline justify-between">
                <span className="text-sm font-medium text-slate-600">Valor total estimado</span>
                <span className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
                  {formatCurrency(result.totalPrice)}
                </span>
              </div>
            )}

            <button
              type="button"
              disabled={!selectedMortar || result.bagsRequired <= 0}
              onClick={handleAdd}
              className="w-full py-3 px-4 bg-blue-700 text-white text-sm font-semibold rounded-lg hover:bg-blue-800 disabled:opacity-40 flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Adicionar {result.bagsRequired} saco(s) ao Orçamento
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-blue-700" />
              <h3 className="text-sm font-bold text-slate-900">Memória de cálculo</h3>
            </div>
            <ol className="space-y-2 text-xs text-slate-600 list-decimal pl-4">
              {result.memorySteps.map((s, idx) => (
                <li key={idx} className="leading-relaxed">
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
