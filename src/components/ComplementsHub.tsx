import React from 'react';
import { useStore } from '../context/StoreContext';
import { ComplementTab } from '../types';
import { BathroomAccessoriesList } from './BathroomAccessoriesList';
import { BathroomVanityCalculator } from './BathroomVanityCalculator';
import { KitchenCabinetCalculator } from './KitchenCabinetCalculator';
import { LightingCalculator } from './LightingCalculator';
import { SpacersCalculator } from './SpacersCalculator';

export const ComplementsHub: React.FC = () => {
  const { complementTab, setComplementTab } = useStore();

  const tabs: { id: ComplementTab; label: string }[] = [
    { id: 'spacers', label: 'Espaçadores e Niveladores' },
    { id: 'kitchen', label: 'Gabinetes, Pias e Cubas' },
    { id: 'bathroom', label: 'Gabinetes de Banheiro' },
    { id: 'lighting', label: 'Lustres e Luminárias' },
    { id: 'accessories', label: 'Acessórios para Banheiro' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Calculadora de Complementos e Ambientes</h1>
          <p className="text-sm text-slate-600 mt-1">
            Escolha o setor técnico para dimensionar niveladores, móveis compatíveis, iluminação ou acessórios.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-xl w-fit max-w-full overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setComplementTab(t.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                complementTab === t.id
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {complementTab === 'spacers' && <SpacersCalculator />}
      {complementTab === 'kitchen' && <KitchenCabinetCalculator />}
      {complementTab === 'bathroom' && <BathroomVanityCalculator />}
      {complementTab === 'lighting' && <LightingCalculator />}
      {complementTab === 'accessories' && <BathroomAccessoriesList />}
    </div>
  );
};
