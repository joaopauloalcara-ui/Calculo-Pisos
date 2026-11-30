import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  ClipboardList,
  Grid,
  History,
  Layers,
  Package,
  PlusCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/calculations';

interface ShowroomCardProps {
  title: string;
  subtitle: string;
  imageSrc: string;
  onClick: () => void;
}

const ShowroomCard: React.FC<ShowroomCardProps> = ({ title, subtitle, imageSrc, onClick }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-blue-700 transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 flex flex-col"
    >
      <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative">
        {!imgError ? (
          <img
            src={imageSrc}
            alt={title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4 text-slate-500">
            <Layers className="w-8 h-8 mb-2 text-slate-400" />
            <span className="text-xs font-medium text-center">{title}</span>
          </div>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
            {title}
          </h3>
          <p className="text-xs text-slate-600 mt-1">{subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
          Abrir ferramenta <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </button>
  );
};

export const HomeView: React.FC = () => {
  const { setView, setComplementTab, startNewQuote, activeDraft, quotes, products } = useStore();

  const activeTotal = activeDraft.items.reduce((sum, i) => sum + i.totalPrice, 0);
  const completedSales = quotes.filter((q) => q.status === 'Venda Concluída');
  const totalRevenue = completedSales.reduce((sum, q) => sum + q.total, 0);

  const quickActions = [
    {
      title: 'Nova venda',
      desc: 'Iniciar ou editar orçamento atual com cliente e descontos.',
      icon: PlusCircle,
      primary: true,
      onClick: () => (activeDraft.items.length > 0 ? setView('quote') : startNewQuote()),
    },
    {
      title: 'Calculadora de pisos',
      desc: 'Dimensões, paginação, perda e caixas arredondadas para cima.',
      icon: Grid,
      onClick: () => setView('floors'),
    },
    {
      title: 'Calculadora de argamassa',
      desc: 'Consumo técnico por revestimento, local e dupla colagem.',
      icon: Layers,
      onClick: () => setView('mortar'),
    },
    {
      title: 'Calculadora de complementos',
      desc: 'Espaçadores, gabinetes, pias, banheiro, lustres e acessórios.',
      icon: Calculator,
      onClick: () => {
        setComplementTab('spacers');
        setView('complements');
      },
    },
    {
      title: 'Produtos',
      desc: `${products.length} itens cadastrados com rendimento e compatibilidade.`,
      icon: Package,
      onClick: () => setView('products'),
    },
    {
      title: 'Histórico de orçamentos',
      desc: `${quotes.length} registros salvos para consulta, edição ou conversão.`,
      icon: History,
      onClick: () => setView('history'),
    },
    {
      title: 'Relatório de vendas',
      desc: `${completedSales.length} vendas concluídas · ${formatCurrency(totalRevenue)}.`,
      icon: BarChart3,
      onClick: () => setView('reports'),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Compact Hero / Counter Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-blue-700">Atendimento Especialista em Acabamentos</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 text-balance">
            Cálculo preciso de materiais e venda casada inteligente no balcão
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Informe as medidas do ambiente para calcular caixas, argamassa, niveladores, gabinetes compatíveis e iluminação sem erros ou desperdício.
          </p>
        </div>

        {/* Active Quote Strip */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:min-w-[290px] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-medium text-slate-500">Orçamento em andamento</span>
            <span className="text-xs font-mono font-semibold text-slate-700">{activeDraft.quoteNumber}</span>
          </div>
          <div>
            <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
              {formatCurrency(activeTotal)}
            </p>
            <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
              {activeDraft.items.length} {activeDraft.items.length === 1 ? 'item' : 'itens'}
              {activeDraft.customer.name ? ` · ${activeDraft.customer.name}` : ' · Cliente não informado'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView('quote')}
              className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors flex items-center justify-center gap-1.5"
            >
              <ClipboardList className="w-4 h-4" />
              Abrir Orçamento
            </button>
          </div>
        </div>
      </section>

      {/* Main 7 Touch-Friendly Store-Floor Buttons */}
      <section aria-labelledby="acoes-principais">
        <div className="flex items-baseline justify-between mb-4">
          <h2 id="acoes-principais" className="text-lg font-bold text-slate-900">
            Acesso rápido do vendedor
          </h2>
          <span className="text-xs text-slate-500">Selecione a operação desejada</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.title}
                type="button"
                onClick={act.onClick}
                className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between min-h-[132px] focus-visible:outline-2 focus-visible:outline-blue-700 ${
                  act.primary
                    ? 'bg-blue-700 border-blue-700 text-white hover:bg-blue-800'
                    : 'bg-white border-slate-200 text-slate-900 hover:border-blue-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-base font-bold leading-snug">{act.title}</span>
                  <Icon
                    className={`w-5 h-5 shrink-0 ${act.primary ? 'text-blue-100' : 'text-blue-700'}`}
                  />
                </div>
                <p
                  className={`text-xs mt-3 leading-relaxed ${
                    act.primary ? 'text-blue-100' : 'text-slate-600'
                  }`}
                >
                  {act.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Visual Modules Showcase */}
      <section aria-labelledby="setores-especialistas">
        <div className="flex items-baseline justify-between mb-4">
          <h2 id="setores-especialistas" className="text-lg font-bold text-slate-900">
            Setores técnicos de acabamento
          </h2>
          <span className="text-xs text-slate-500">Cálculos integrados com venda casada</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ShowroomCard
            title="Pisos e Porcelanatos"
            subtitle="Paginação reta, diagonal ou especial com arredondamento automático de caixas."
            imageSrc="/src/assets/images/showroom_porcelanato_1796075555452.jpg"
            onClick={() => setView('floors')}
          />
          <ShowroomCard
            title="Argamassas e Niveladores"
            subtitle="Consumo técnico do fabricante, dupla colagem, clipes e cunhas reutilizáveis."
            imageSrc="/src/assets/images/showroom_argamassa_obra_1796075556822.jpg"
            onClick={() => setView('mortar')}
          />
          <ShowroomCard
            title="Gabinetes, Pias e Banheiro"
            subtitle="Filtro dimensional rigoroso com verificação de tubulação e abertura de portas."
            imageSrc="/src/assets/images/showroom_gabinete_banheiro_1796075555519.jpg"
            onClick={() => {
              setComplementTab('bathroom');
              setView('complements');
            }}
          />
          <ShowroomCard
            title="Lustres e Luminárias"
            subtitle="Dimensionamento em lúmens por tipo de ambiente e altura de pé-direito."
            imageSrc="/src/assets/images/showroom_luminaria_1796075556472.jpg"
            onClick={() => {
              setComplementTab('lighting');
              setView('complements');
            }}
          />
        </div>
      </section>
    </div>
  );
};
