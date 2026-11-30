import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_PRODUCTS, INITIAL_QUOTES } from '../data/initialCatalog';
import {
  AppView,
  ComplementTab,
  CrossSellSuggestion,
  CrossSellTriggerContext,
  CustomerInfo,
  Product,
  QuoteItem,
  QuoteRecord,
  QuoteStatus,
  SharedCalcContext,
} from '../types';
import { generateCrossSellSuggestions } from '../utils/calculations';

const STORAGE_KEYS = {
  PRODUCTS: 'ai_acabamento_products_v1',
  QUOTES: 'ai_acabamento_quotes_v1',
  ACTIVE_DRAFT: 'ai_acabamento_active_draft_v1',
};

interface ActiveDraft {
  editingQuoteId?: string;
  quoteNumber: string;
  customer: CustomerInfo;
  items: QuoteItem[];
}

function createEmptyDraft(nextNumber: string): ActiveDraft {
  const today = new Date().toISOString().split('T')[0];
  return {
    quoteNumber: nextNumber,
    customer: {
      name: '',
      phone: '',
      salesperson: '',
      date: today,
      notes: '',
    },
    items: [],
  };
}

interface StoreContextValue {
  view: AppView;
  setView: (v: AppView) => void;
  complementTab: ComplementTab;
  setComplementTab: (t: ComplementTab) => void;
  products: Product[];
  addProduct: (p: Omit<Product, 'id'>) => Product;
  updateProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  resetCatalog: () => void;
  activeDraft: ActiveDraft;
  updateCustomer: (patch: Partial<CustomerInfo>) => void;
  addItemToQuote: (
    product: Product,
    quantity: number,
    calculationSummary?: string,
    options?: { triggerCrossSell?: boolean; crossSellCtx?: Omit<CrossSellTriggerContext, 'sourceProduct' | 'sourceLabel'>; isCrossSell?: boolean }
  ) => void;
  updateQuoteItem: (itemId: string, patch: Partial<Pick<QuoteItem, 'quantity' | 'unitPrice' | 'discountPercent'>>) => void;
  removeQuoteItem: (itemId: string) => void;
  startNewQuote: () => void;
  saveCurrentQuote: (status: QuoteStatus) => QuoteRecord;
  loadQuoteIntoDraft: (quote: QuoteRecord) => void;
  duplicateQuote: (quote: QuoteRecord) => void;
  quotes: QuoteRecord[];
  updateQuoteStatus: (id: string, status: QuoteStatus) => void;
  sharedCalc: SharedCalcContext;
  setSharedCalc: (patch: Partial<SharedCalcContext>) => void;
  crossSellState: {
    open: boolean;
    sourceLabel: string;
    suggestions: CrossSellSuggestion[];
  };
  closeCrossSell: () => void;
  approveCrossSellItems: (approved: { suggestion: CrossSellSuggestion; quantity: number }[]) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [view, setView] = useState<AppView>('home');
  const [complementTab, setComplementTab] = useState<ComplementTab>('spacers');

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_PRODUCTS;
  });

  const [quotes, setQuotes] = useState<QuoteRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.QUOTES);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_QUOTES;
  });

  const [activeDraft, setActiveDraft] = useState<ActiveDraft>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_DRAFT);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return createEmptyDraft('ORC-2026-0107');
  });

  const [sharedCalc, setSharedCalcState] = useState<SharedCalcContext>({});
  const [crossSellState, setCrossSellState] = useState<{
    open: boolean;
    sourceLabel: string;
    suggestions: CrossSellSuggestion[];
  }>({ open: false, sourceLabel: '', suggestions: [] });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify(quotes));
    } catch {
      // ignore
    }
  }, [quotes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_DRAFT, JSON.stringify(activeDraft));
    } catch {
      // ignore
    }
  }, [activeDraft]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const setSharedCalc = (patch: Partial<SharedCalcContext>) => {
    setSharedCalcState((prev) => ({ ...prev, ...patch }));
  };

  const addProduct = (p: Omit<Product, 'id'>): Product => {
    const created: Product = {
      ...p,
      id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setProducts((prev) => [created, ...prev]);
    showToast(`Produto "${created.name}" cadastrado.`);
    return created;
  };

  const updateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showToast(`Produto "${updated.name}" atualizado.`);
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Produto removido do cadastro.');
  };

  const resetCatalog = () => {
    setProducts(INITIAL_PRODUCTS);
    showToast('Catálogo padrão restaurado.');
  };

  const updateCustomer = (patch: Partial<CustomerInfo>) => {
    setActiveDraft((prev) => ({
      ...prev,
      customer: { ...prev.customer, ...patch },
    }));
  };

  const computeItemTotal = (qty: number, price: number, disc: number) => {
    const gross = qty * price;
    return Math.max(0, gross * (1 - Math.min(100, Math.max(0, disc)) / 100));
  };

  const addItemToQuote: StoreContextValue['addItemToQuote'] = (
    product,
    quantity,
    calculationSummary,
    options
  ) => {
    const qty = Math.max(1, Math.round(quantity * 100) / 100);
    setActiveDraft((prev) => {
      const existing = prev.items.find((i) => i.productId === product.id && i.isCrossSell === Boolean(options?.isCrossSell));
      let nextItems: QuoteItem[];
      if (existing) {
        const newQty = existing.quantity + qty;
        nextItems = prev.items.map((i) =>
          i.id === existing.id
            ? {
                ...i,
                quantity: newQty,
                calculationSummary: calculationSummary || i.calculationSummary,
                totalPrice: computeItemTotal(newQty, i.unitPrice, i.discountPercent),
              }
            : i
        );
      } else {
        const newItem: QuoteItem = {
          id: `qi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product.id,
          productName: product.name,
          productCode: product.code,
          category: product.category,
          quantity: qty,
          saleUnit: product.saleUnit,
          unitPrice: product.price,
          discountPercent: 0,
          totalPrice: computeItemTotal(qty, product.price, 0),
          calculationSummary,
          isCrossSell: options?.isCrossSell,
        };
        nextItems = [...prev.items, newItem];
      }
      return { ...prev, items: nextItems };
    });

    showToast(`Adicionado ao orçamento: ${qty} ${product.saleUnit} · ${product.name}`);

    if (options?.triggerCrossSell !== false) {
      const suggestions = generateCrossSellSuggestions(products, {
        sourceProduct: product,
        sourceLabel: `${qty} ${product.saleUnit} de ${product.name}`,
        ...options?.crossSellCtx,
      });
      if (suggestions.length > 0) {
        setCrossSellState({
          open: true,
          sourceLabel: `${qty} ${product.saleUnit} de ${product.name}`,
          suggestions,
        });
      }
    }
  };

  const updateQuoteItem: StoreContextValue['updateQuoteItem'] = (itemId, patch) => {
    setActiveDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        const quantity = patch.quantity !== undefined ? Math.max(0.01, patch.quantity) : item.quantity;
        const unitPrice = patch.unitPrice !== undefined ? Math.max(0, patch.unitPrice) : item.unitPrice;
        const discountPercent =
          patch.discountPercent !== undefined ? Math.min(100, Math.max(0, patch.discountPercent)) : item.discountPercent;
        return {
          ...item,
          quantity,
          unitPrice,
          discountPercent,
          totalPrice: computeItemTotal(quantity, unitPrice, discountPercent),
        };
      }),
    }));
  };

  const removeQuoteItem = (itemId: string) => {
    setActiveDraft((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== itemId),
    }));
  };

  const getNextQuoteNumber = () => {
    const seq = 104 + quotes.length + 1;
    return `ORC-2026-${String(seq).padStart(4, '0')}`;
  };

  const startNewQuote = () => {
    setActiveDraft(createEmptyDraft(getNextQuoteNumber()));
    setView('quote');
  };

  const saveCurrentQuote = (status: QuoteStatus): QuoteRecord => {
    const subtotal = activeDraft.items.reduce((acc, i) => acc + i.quantity * i.unitPrice, 0);
    const total = activeDraft.items.reduce((acc, i) => acc + i.totalPrice, 0);
    const totalDiscount = Math.max(0, subtotal - total);
    const now = new Date().toISOString();

    const record: QuoteRecord = {
      id: activeDraft.editingQuoteId || `q-${Date.now()}`,
      number: activeDraft.quoteNumber,
      status,
      customer: {
        ...activeDraft.customer,
        name: activeDraft.customer.name.trim() || 'Cliente Balcão',
        salesperson: activeDraft.customer.salesperson.trim() || 'Vendedor Balcão',
      },
      items: activeDraft.items,
      subtotal,
      totalDiscount,
      total,
      createdAt: now,
      updatedAt: now,
    };

    setQuotes((prev) => {
      const exists = prev.some((q) => q.id === record.id);
      if (exists) {
        return prev.map((q) => (q.id === record.id ? { ...record, createdAt: q.createdAt } : q));
      }
      return [record, ...prev];
    });

    if (status === 'Venda Concluída') {
      showToast(`Venda ${record.number} finalizada e registrada no relatório!`);
      setActiveDraft(createEmptyDraft(getNextQuoteNumber()));
    } else {
      setActiveDraft((prev) => ({ ...prev, editingQuoteId: record.id }));
      showToast(`Orçamento ${record.number} salvo no histórico.`);
    }

    return record;
  };

  const loadQuoteIntoDraft = (quote: QuoteRecord) => {
    setActiveDraft({
      editingQuoteId: quote.id,
      quoteNumber: quote.number,
      customer: { ...quote.customer },
      items: quote.items.map((i) => ({ ...i })),
    });
    setView('quote');
  };

  const duplicateQuote = (quote: QuoteRecord) => {
    setActiveDraft({
      quoteNumber: getNextQuoteNumber(),
      customer: { ...quote.customer, date: new Date().toISOString().split('T')[0] },
      items: quote.items.map((i) => ({ ...i, id: `qi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` })),
    });
    setView('quote');
    showToast(`Orçamento duplicado a partir de ${quote.number}.`);
  };

  const updateQuoteStatus = (id: string, status: QuoteStatus) => {
    setQuotes((prev) =>
      prev.map((q) => (q.id === id ? { ...q, status, updatedAt: new Date().toISOString() } : q))
    );
    showToast(`Status atualizado para ${status}.`);
  };

  const closeCrossSell = () => {
    setCrossSellState((prev) => ({ ...prev, open: false }));
  };

  const approveCrossSellItems = (approved: { suggestion: CrossSellSuggestion; quantity: number }[]) => {
    approved.forEach(({ suggestion, quantity }) => {
      addItemToQuote(
        suggestion.product,
        quantity,
        `${suggestion.reason} (${suggestion.calculationNote})`,
        { triggerCrossSell: false, isCrossSell: true }
      );
    });
    setCrossSellState({ open: false, sourceLabel: '', suggestions: [] });
  };

  const value = useMemo<StoreContextValue>(
    () => ({
      view,
      setView,
      complementTab,
      setComplementTab,
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      resetCatalog,
      activeDraft,
      updateCustomer,
      addItemToQuote,
      updateQuoteItem,
      removeQuoteItem,
      startNewQuote,
      saveCurrentQuote,
      loadQuoteIntoDraft,
      duplicateQuote,
      quotes,
      updateQuoteStatus,
      sharedCalc,
      setSharedCalc,
      crossSellState,
      closeCrossSell,
      approveCrossSellItems,
      toastMessage,
      showToast,
    }),
    [view, complementTab, products, activeDraft, quotes, sharedCalc, crossSellState, toastMessage]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore deve ser usado dentro de StoreProvider');
  return ctx;
}
