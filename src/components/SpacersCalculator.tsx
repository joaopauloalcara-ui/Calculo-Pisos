import React, { useMemo, useState } from 'react';
import { CheckCircle2, Info, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateSpacers, formatCurrency } from '../utils/calculations';

export const SpacersCalculator: React.FC = () => {
  const { products, sharedCalc, addItemToQuote } = useStore();
  const spacerProducts = useMemo(
    () => products.filter((p) => p.category === 'Espaçadores e niveladores'),
    [products]
  );

  const clipOptions = spacerProducts.filter((p) => p.specs.spacerRole === 'clipe');
  const wedgeOptions = spacerProducts.filter((p) => p.specs.spacerRole === 'cunha');
  const crossOptions = spacerProducts.filter((p) => p.specs.spacerRole === 'espacador');

  const [areaM2, setAreaM2] = useState<string>(sharedCalc.areaM2 ? String(sharedCalc.areaM2) : '24');
  const [tileWidthCm, setTileWidthCm] = useState<string>(
    sharedCalc.tileWidthCm ? String(sharedCalc.tileWidthCm) : '60'
  );
  const [tileLengthCm, setTileLengthCm] = useState<string>(
    sharedCalc.tileLengthCm ? String(sharedCalc.tileLengthCm) : '60'
  );
  const [jointMm, setJointMm] = useState<string>('1.5');
  const [systemType, setSystemType] = useState<'nivelador' | 'espacador_tradicional'>('nivelador');
  const [dailyProdM2, setDailyProdM2] = useState<string>('20');
  const [manualClipsPerM2, setManualClipsPerM2] = useState<string>('');

  const [selectedClipId, setSelectedClipId] = useState<string>(clipOptions[0]?.id || '');
  const [selectedWedgeId, setSelectedWedgeId] = useState<string>(wedgeOptions[0]?.id || '');
  const [selectedCrossId, setSelectedCrossId] = useState<string>(crossOptions[0]?.id || '');

  const selectedClip = clipOptions.find((p) => p.id === selectedClipId) || clipOptions[0];
  const selectedWedge = wedgeOptions.find((p) => p.id === selectedWedgeId) || wedgeOptions[0];
  const selectedCross = crossOptions.find((p) => p.id === selectedCrossId) || crossOptions[0];

  const [manualClipPacks, setManualClipPacks] = useState<number | null>(null);
  const [manualWedgePacks, setManualWedgePacks] = useState<number | null>(null);
  const [manualCrossPacks, setManualCrossPacks] = useState<number | null>(null);

  const result = useMemo(() => {
    setManualClipPacks(null);
    setManualWedgePacks(null);
    setManualCrossPacks(null);
    return calculateSpacers({
      areaM2: parseFloat(areaM2.replace(',', '.')) || 0,
      tileWidthCm: parseFloat(tileWidthCm) || 60,
      tileLengthCm: parseFloat(tileLengthCm) || 60,
      jointMm: parseFloat(jointMm) || 1.5,
      systemType,
      dailyProductivityM2: parseFloat(dailyProdM2) || 20,
      clipPackSize: selectedClip?.specs.piecesPerPack || 100,
      wedgePackSize: selectedWedge?.specs.piecesPerPack || 50,
      spacerPackSize: selectedCross?.specs.piecesPerPack || 100,
      manualOverrideClipsPerM2: manualClipsPerM2 ? parseFloat(manualClipsPerM2) : undefined,
    });
  }, [
    areaM2,
    tileWidthCm,
    tileLengthCm,
    jointMm,
    systemType,
    dailyProdM2,
    selectedClip,
    selectedWedge,
    selectedCross,
    manualClipsPerM2,
  ]);

  const clipPacks = manualClipPacks ?? result.clipPacksRequired;
  const wedgePacks = manualWedgePacks ?? result.wedgePacksRequired;
  const crossPacks = manualCrossPacks ?? result.spacerPacksRequired;

  const totalCost =
    systemType === 'nivelador'
      ? (selectedClip ? clipPacks * selectedClip.price : 0) +
        (selectedWedge ? wedgePacks * selectedWedge.price : 0)
      : selectedCross
      ? crossPacks * selectedCross.price
      : 0;

  const handleAddAll = () => {
    if (systemType === 'nivelador') {
      if (selectedClip && clipPacks > 0) {
        addItemToQuote(
          selectedClip,
          clipPacks,
          `${areaM2} m² (${tileWidthCm}×${tileLengthCm} cm) · ~${result.clipsPerM2} clipes/m² → ${clipPacks} pct`,
          { triggerCrossSell: false }
        );
      }
      if (selectedWedge && wedgePacks > 0) {
        addItemToQuote(
          selectedWedge,
          wedgePacks,
          `Cunhas reutilizáveis p/ frente de ${dailyProdM2} m²/dia → ${wedgePacks} pct`,
          { triggerCrossSell: false }
        );
      }
    } else if (selectedCross && crossPacks > 0) {
      addItemToQuote(
        selectedCross,
        crossPacks,
        `${areaM2} m² (${tileWidthCm}×${tileLengthCm} cm) · Junta ${jointMm} mm → ${crossPacks} pct`,
        { triggerCrossSell: false }
      );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Espaçadores e Niveladores de Piso</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Separa clipes descartáveis, cunhas reutilizáveis (evitando excesso) e espaçadores tradicionais com ajuste manual.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">Área (m²)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={areaM2}
              onChange={(e) => setAreaM2(e.target.value)}
              className="w-full px-3.5 py-2.5 text-base font-mono border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">Dimensão (cm)</label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={tileWidthCm}
                onChange={(e) => setTileWidthCm(e.target.value)}
                className="w-full px-2.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg"
              />
              <span className="text-slate-400 text-xs">×</span>
              <input
                type="number"
                value={tileLengthCm}
                onChange={(e) => setTileLengthCm(e.target.value)}
                className="w-full px-2.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">Junta (mm)</label>
            <select
              value={jointMm}
              onChange={(e) => setJointMm(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg bg-white"
            >
              <option value="1.0">1,0 mm</option>
              <option value="1.5">1,5 mm</option>
              <option value="2.0">2,0 mm</option>
              <option value="3.0">3,0 mm</option>
              <option value="4.0">4,0 mm</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">Sistema de assentamento</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSystemType('nivelador')}
              className={`p-3.5 rounded-lg border text-left transition-colors ${
                systemType === 'nivelador'
                  ? 'border-blue-700 bg-blue-50/60 text-blue-950'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="text-sm font-bold">Sistema Nivelador (Clipe + Cunha)</div>
              <div className="text-xs text-slate-500 mt-0.5">Indicado para porcelanatos e grandes formatos</div>
            </button>
            <button
              type="button"
              onClick={() => setSystemType('espacador_tradicional')}
              className={`p-3.5 rounded-lg border text-left transition-colors ${
                systemType === 'espacador_tradicional'
                  ? 'border-blue-700 bg-blue-50/60 text-blue-950'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="text-sm font-bold">Espaçador Tradicional em Cruz</div>
              <div className="text-xs text-slate-500 mt-0.5">Indicado para cerâmicas padrão até 45×45 cm</div>
            </button>
          </div>
        </div>

        {systemType === 'nivelador' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Clipe nivelador</label>
                <select
                  value={selectedClip?.id || ''}
                  onChange={(e) => setSelectedClipId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {clipOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {formatCurrency(c.price)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Cunha reutilizável</label>
                <select
                  value={selectedWedge?.id || ''}
                  onChange={(e) => setSelectedWedgeId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {wedgeOptions.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} — {formatCurrency(w.price)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Frente diária do azulejista (m²/dia) para cunhas
                </label>
                <input
                  type="number"
                  min="5"
                  value={dailyProdM2}
                  onChange={(e) => setDailyProdM2(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ajuste manual de clipes/m² (opcional)
                </label>
                <input
                  type="number"
                  value={manualClipsPerM2}
                  onChange={(e) => setManualClipsPerM2(e.target.value)}
                  placeholder={`Calculado: ${result.clipsPerM2}/m²`}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Modelo de espaçador</label>
            <select
              value={selectedCross?.id || ''}
              onChange={(e) => setSelectedCrossId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {crossOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {formatCurrency(c.price)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Output */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-slate-900">Separação de Peças</h3>
            <span className="text-xs font-medium text-amber-700">Estimativa técnica</span>
          </div>

          {systemType === 'nivelador' ? (
            <div className="space-y-3">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-slate-700">Clipes niveladores (descartáveis)</div>
                  <div className="text-xs text-slate-500 font-mono">
                    ~{result.totalClipsNeeded} peças ({result.clipsPerM2}/m²)
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={clipPacks}
                    onChange={(e) => setManualClipPacks(Math.max(0, Number(e.target.value)))}
                    className="w-16 px-2 py-1.5 text-center text-sm font-mono font-bold border border-slate-300 rounded-lg bg-white"
                  />
                  <span className="text-xs font-medium text-slate-600">pct</span>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-slate-700">Cunhas reutilizáveis</div>
                  <div className="text-xs text-slate-500 font-mono">
                    ~{result.totalWedgesNeeded} cunhas (lote diário econômico)
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={wedgePacks}
                    onChange={(e) => setManualWedgePacks(Math.max(0, Number(e.target.value)))}
                    className="w-16 px-2 py-1.5 text-center text-sm font-mono font-bold border border-slate-300 rounded-lg bg-white"
                  />
                  <span className="text-xs font-medium text-slate-600">pct</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-700">Espaçadores tradicionais</div>
                <div className="text-xs text-slate-500 font-mono">
                  ~{result.totalSpacersNeeded} peças ({result.spacersPerM2}/m²)
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={crossPacks}
                  onChange={(e) => setManualCrossPacks(Math.max(0, Number(e.target.value)))}
                  className="w-16 px-2 py-1.5 text-center text-sm font-mono font-bold border border-slate-300 rounded-lg bg-white"
                />
                <span className="text-xs font-medium text-slate-600">pct</span>
              </div>
            </div>
          )}

          <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-200 text-xs text-slate-700 flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <span>
              As quantidades acima são estimativas conforme recomendação do fabricante e podem ser ajustadas manualmente antes de adicionar ao orçamento.
            </span>
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-baseline justify-between">
            <span className="text-sm font-medium text-slate-600">Valor total</span>
            <span className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
              {formatCurrency(totalCost)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddAll}
            className="w-full py-3 px-4 bg-blue-700 text-white text-sm font-semibold rounded-lg hover:bg-blue-800 flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Adicionar Itens ao Orçamento
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-blue-700" />
            <h3 className="text-sm font-bold text-slate-900">Memória de cálculo</h3>
          </div>
          <ol className="space-y-2 text-xs text-slate-600 list-decimal pl-4">
            {result.memorySteps.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
};
