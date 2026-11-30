import React, { useMemo, useState } from 'react';
import { Edit2, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCT_CATEGORIES, Product, ProductCategory, SaleUnit } from '../types';
import { formatCurrency } from '../utils/calculations';

const EMPTY_FORM: Omit<Product, 'id'> = {
  code: '',
  name: '',
  category: 'Pisos e revestimentos',
  brand: '',
  dimensions: { widthCm: undefined, depthOrLengthCm: undefined, heightOrThicknessCm: undefined },
  dimensionsLabel: '',
  saleUnit: 'cx',
  price: 0,
  yieldValue: undefined,
  yieldUnit: 'm²/cx',
  packaging: '',
  specs: {},
  compatibleProductIds: [],
};

export const ProductCatalog: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct, resetCatalog } = useStore();
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Product, 'id'>>(EMPTY_FORM);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== 'Todas' && p.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, categoryFilter, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      code: `PRD-${Math.floor(100 + Math.random() * 900)}`,
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    const { id: _id, ...rest } = p;
    setForm({
      ...rest,
      dimensions: { ...p.dimensions },
      specs: { ...p.specs },
      compatibleProductIds: [...p.compatibleProductIds],
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const dimsLabel =
      form.dimensionsLabel.trim() ||
      [
        form.dimensions.widthCm ? `${form.dimensions.widthCm}` : null,
        form.dimensions.depthOrLengthCm ? `${form.dimensions.depthOrLengthCm}` : null,
        form.dimensions.heightOrThicknessCm ? `${form.dimensions.heightOrThicknessCm}` : null,
      ]
        .filter(Boolean)
        .join(' × ') + (form.dimensions.widthCm ? ' cm' : '');

    const payload: Omit<Product, 'id'> = {
      ...form,
      dimensionsLabel: dimsLabel || 'Padrão',
      specs: {
        ...form.specs,
        manufacturerYieldKgPerM2:
          form.category === 'Argamassas' ? form.yieldValue : form.specs.manufacturerYieldKgPerM2,
        lumens:
          form.category === 'Lustres e luminárias' ? form.yieldValue : form.specs.lumens,
        piecesPerPack:
          form.category === 'Espaçadores e niveladores' ? form.yieldValue : form.specs.piecesPerPack,
      },
    };

    if (editingId) {
      updateProduct({ id: editingId, ...payload });
    } else {
      addProduct(payload);
    }
    setModalOpen(false);
  };

  const toggleCompatible = (id: string) => {
    setForm((prev) => {
      const exists = prev.compatibleProductIds.includes(id);
      return {
        ...prev,
        compatibleProductIds: exists
          ? prev.compatibleProductIds.filter((x) => x !== id)
          : [...prev.compatibleProductIds, id],
      };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cadastro de Produtos</h1>
          <p className="text-sm text-slate-600 mt-1">
            Gerencie rendimentos dos fabricantes, dimensões, embalagens e produtos complementares usados nos cálculos.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetCatalog}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar Padrão
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Novo Produto
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, código SKU ou marca..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="Todas">Todas as categorias ({products.length})</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <span className="text-xs text-slate-500 tabular-nums">{filtered.length} produto(s) exibido(s)</span>
      </div>

      {/* Product Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Código / Produto</th>
                <th className="py-3 px-3">Categoria</th>
                <th className="py-3 px-3">Dimensões / Embalagem</th>
                <th className="py-3 px-3">Rendimento Técnico</th>
                <th className="py-3 px-3 text-right">Preço</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{p.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <span className="font-mono">{p.code}</span> · {p.brand}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">{p.category}</td>
                  <td className="py-3 px-3 text-xs text-slate-600">
                    <div>{p.dimensionsLabel}</div>
                    <div className="text-slate-500">{p.packaging}</div>
                  </td>
                  <td className="py-3 px-3 text-xs font-mono text-slate-700 whitespace-nowrap">
                    {p.yieldValue ? `${p.yieldValue} ${p.yieldUnit || ''}` : '—'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatCurrency(p.price)} / {p.saleUnit}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Editar ${p.name}`}
                      className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-md mr-1"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      aria-label={`Excluir ${p.name}`}
                      className="p-1.5 text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-xl border border-slate-200 shadow-xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Editar Produto' : 'Cadastrar Novo Produto'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nome do produto *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Código (SKU) *</label>
                  <input
                    required
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Categoria</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Marca</label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Preço (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unidade de venda</label>
                  <select
                    value={form.saleUnit}
                    onChange={(e) => setForm({ ...form, saleUnit: e.target.value as SaleUnit })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="cx">cx (Caixa)</option>
                    <option value="sc">sc (Saco)</option>
                    <option value="un">un (Unidade)</option>
                    <option value="pct">pct (Pacote)</option>
                    <option value="kit">kit (Kit)</option>
                    <option value="m²">m²</option>
                    <option value="m">m</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Rendimento (num)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.yieldValue ?? ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        yieldValue: e.target.value ? parseFloat(e.target.value) : undefined,
                      })
                    }
                    placeholder="Ex: 2.43"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unid. rendimento</label>
                  <input
                    type="text"
                    value={form.yieldUnit ?? ''}
                    onChange={(e) => setForm({ ...form, yieldUnit: e.target.value })}
                    placeholder="m²/cx, kg/m², lm"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Largura (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.dimensions.widthCm ?? ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        dimensions: {
                          ...form.dimensions,
                          widthCm: e.target.value ? parseFloat(e.target.value) : undefined,
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Comp./Prof. (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.dimensions.depthOrLengthCm ?? ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        dimensions: {
                          ...form.dimensions,
                          depthOrLengthCm: e.target.value ? parseFloat(e.target.value) : undefined,
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Altura/Esp. (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.dimensions.heightOrThicknessCm ?? ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        dimensions: {
                          ...form.dimensions,
                          heightOrThicknessCm: e.target.value ? parseFloat(e.target.value) : undefined,
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Embalagem</label>
                  <input
                    type="text"
                    value={form.packaging}
                    onChange={(e) => setForm({ ...form, packaging: e.target.value })}
                    placeholder="Ex: Caixa 2,40 m² / Saco 20 kg"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Especificação técnica</label>
                  <input
                    type="text"
                    value={form.specs.notes ?? ''}
                    onChange={(e) => setForm({ ...form, specs: { ...form.specs, notes: e.target.value } })}
                    placeholder="Ex: Acetinado, junta mínima 1,5 mm"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Produtos complementares compatíveis (Venda Casada)
                </label>
                <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-lg p-2.5 space-y-1.5 bg-slate-50">
                  {products
                    .filter((p) => p.id !== editingId)
                    .map((p) => (
                      <label key={p.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.compatibleProductIds.includes(p.id)}
                          onChange={() => toggleCompatible(p.id)}
                          className="accent-blue-700"
                        />
                        <span className="font-mono text-slate-500">{p.code}</span>
                        <span className="truncate">{p.name}</span>
                      </label>
                    ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800"
                >
                  Salvar Produto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
