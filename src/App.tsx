/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { BarChart3, History } from 'lucide-react';
import { ComplementsHub } from './components/ComplementsHub';
import { CrossSellModal } from './components/CrossSellModal';
import { FloorCalculator } from './components/FloorCalculator';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { MortarCalculator } from './components/MortarCalculator';
import { ProductCatalog } from './components/ProductCatalog';
import { QuoteHistory } from './components/QuoteHistory';
import { QuoteWorkspace } from './components/QuoteWorkspace';
import { SalesReport } from './components/SalesReport';
import { StoreProvider, useStore } from './context/StoreContext';

const MainShell: React.FC = () => {
  const { view, setView, toastMessage } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      {/* Subtle Secondary Context Bar for History & Reports on Desktop */}
      <div className="no-print bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="text-slate-500">
            Atendimento técnico em acabamentos · Cálculos com arredondamento de embalagens
          </div>
          <div className="hidden lg:flex items-center gap-4">
            <button
              type="button"
              onClick={() => setView('history')}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                view === 'history' ? 'text-blue-700 font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Histórico de Orçamentos
            </button>
            <button
              type="button"
              onClick={() => setView('reports')}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                view === 'reports' ? 'text-blue-700 font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Relatório de Vendas
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {view === 'home' && <HomeView />}
        {view === 'floors' && <FloorCalculator />}
        {view === 'mortar' && <MortarCalculator />}
        {view === 'complements' && <ComplementsHub />}
        {view === 'quote' && <QuoteWorkspace />}
        {view === 'products' && <ProductCatalog />}
        {view === 'history' && <QuoteHistory />}
        {view === 'reports' && <SalesReport />}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Acabamento Inteligente · Especialista em Vendas e Cálculo de Materiais</span>
          <span>Priorize sempre as especificações da embalagem do fabricante</span>
        </div>
      </footer>

      <CrossSellModal />

      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg text-sm font-medium max-w-sm"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <MainShell />
    </StoreProvider>
  );
}
