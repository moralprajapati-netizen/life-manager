import React, { useState } from 'react';
import {
  ShoppingCart,
  ShoppingBag,
  Plus,
  Trash2,
  CheckCircle2,
  X,
  Store,
} from 'lucide-react';
import { GroceryItem, ShoppingItem } from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';

interface GroceryShoppingViewProps {
  groceries: GroceryItem[];
  shopping: ShoppingItem[];
  language: Language;
  onAddGrocery: (item: Omit<GroceryItem, 'id' | 'createdAt'>) => void;
  onToggleGroceryBought: (item: GroceryItem) => void;
  onDeleteGrocery: (id: string) => void;
  onAddShopping: (item: Omit<ShoppingItem, 'id' | 'createdAt'>) => void;
  onToggleShoppingBought: (item: ShoppingItem) => void;
  onDeleteShopping: (id: string) => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}

export const GroceryShoppingView: React.FC<GroceryShoppingViewProps> = ({
  groceries,
  shopping,
  language,
  onAddGrocery,
  onToggleGroceryBought,
  onDeleteGrocery,
  onAddShopping,
  onToggleShoppingBought,
  onDeleteShopping,
  isAddModalOpen,
  setIsAddModalOpen,
}) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'grocery' | 'shopping'>('grocery');

  // Grocery form
  const [gName, setGName] = useState('');
  const [gQty, setGQty] = useState('');
  const [gPrice, setGPrice] = useState('');

  // Shopping form
  const [sName, setSName] = useState('');
  const [sStore, setSStore] = useState('');
  const [sPrice, setSPrice] = useState('');
  const [sNotes, setSNotes] = useState('');

  const pendingGroceries = groceries.filter((g) => !g.isBought);
  const boughtGroceries = groceries.filter((g) => g.isBought);
  const pendingShopping = shopping.filter((s) => !s.isBought);
  const boughtShopping = shopping.filter((s) => s.isBought);

  const quickStaples =
    language === 'gu'
      ? [
          { name: 'દૂધ', qty: '૧ લિટર', price: 66 },
          { name: 'ઘઉંનો લોટ', qty: '૫ કિલો', price: 240 },
          { name: 'ખાંડ', qty: '૨ કિલો', price: 96 },
          { name: 'ચોખા', qty: '૫ કિલો', price: 450 },
          { name: 'સીંગતેલ', qty: '૫ લિટર', price: 780 },
        ]
      : [
          { name: 'Milk', qty: '1 L', price: 66 },
          { name: 'Wheat Flour', qty: '5 Kg', price: 240 },
          { name: 'Sugar', qty: '2 Kg', price: 96 },
          { name: 'Rice', qty: '5 Kg', price: 450 },
          { name: 'Cooking Oil', qty: '5 L', price: 780 },
        ];

  const handleGrocerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gName.trim()) return;
    onAddGrocery({
      name: gName.trim(),
      quantity: gQty.trim() || (language === 'gu' ? '૧ નંગ' : '1 unit'),
      estimatedPrice: parseFloat(gPrice) || 0,
      isBought: false,
      category: 'Household',
    });
    setGName('');
    setGQty('');
    setGPrice('');
    setIsAddModalOpen(false);
  };

  const handleShoppingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;
    onAddShopping({
      name: sName.trim(),
      storeName: sStore.trim() || (language === 'gu' ? 'સ્થાનિક બજાર' : 'Local Store'),
      price: parseFloat(sPrice) || 0,
      isBought: false,
      notes: sNotes.trim(),
    });
    setSName('');
    setSStore('');
    setSPrice('');
    setSNotes('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-4 pb-12 animate-in fade-in">
      {/* Switcher */}
      <div className="flex p-1.5 bg-stone-200/80 rounded-2xl gap-1.5">
        <button
          onClick={() => setActiveTab('grocery')}
          className={`flex-1 min-h-[42px] flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'grocery'
              ? 'apk-btn-3d bg-gradient-to-b from-emerald-500 to-teal-600 text-white'
              : 'text-stone-600 hover:bg-white/60'
          }`}
        >
          <ShoppingCart className={`w-4 h-4 ${activeTab === 'grocery' ? 'text-white' : 'text-emerald-600'}`} />
          <span>{t.grocery} ({pendingGroceries.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('shopping')}
          className={`flex-1 min-h-[42px] flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'shopping'
              ? 'apk-btn-3d bg-gradient-to-b from-indigo-500 to-violet-600 text-white'
              : 'text-stone-600 hover:bg-white/60'
          }`}
        >
          <ShoppingBag className={`w-4 h-4 ${activeTab === 'shopping' ? 'text-white' : 'text-indigo-600'}`} />
          <span>{t.shopping} ({pendingShopping.length})</span>
        </button>
      </div>

      {/* Top Banner */}
      {activeTab === 'grocery' ? (
        <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl flex justify-between items-center gap-2">
          <div>
            <span className="text-xs font-medium text-emerald-200/80">
              {t.groceryItems}
            </span>
            <h2 className="text-3xl font-extrabold mt-0.5 tabular-nums tracking-tight drop-shadow-sm">
              {pendingGroceries.length} {language === 'gu' ? 'બાકી' : 'Pending'}
            </h2>
            <p className="text-xs text-stone-300 mt-1 tabular-nums">
              {boughtGroceries.length} {t.boughtCount} · ₹
              {pendingGroceries.reduce((s, g) => s + g.estimatedPrice, 0).toLocaleString('en-IN')}
            </p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="apk-btn-3d flex items-center space-x-1.5 px-3.5 py-2.5 min-h-[44px] bg-gradient-to-b from-emerald-500 to-teal-600 text-white rounded-2xl font-bold text-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" />
            <span>{t.addGrocery}</span>
          </button>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl flex justify-between items-center gap-2">
          <div>
            <span className="text-xs font-medium text-indigo-200/80">
              {t.shoppingItems}
            </span>
            <h2 className="text-3xl font-extrabold mt-0.5 tabular-nums tracking-tight drop-shadow-sm">
              {pendingShopping.length} {language === 'gu' ? 'બાકી' : 'Pending'}
            </h2>
            <p className="text-xs text-stone-300 mt-1 tabular-nums">
              ₹{pendingShopping.reduce((s, x) => s + x.price, 0).toLocaleString('en-IN')}{' '}
              {language === 'gu' ? 'અંદાજિત' : 'estimated'}
            </p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="apk-btn-3d flex items-center space-x-1.5 px-3.5 py-2.5 min-h-[44px] bg-gradient-to-b from-indigo-500 to-violet-600 text-white rounded-2xl font-bold text-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" />
            <span>{t.addShopping}</span>
          </button>
        </div>
      )}

      {/* Quick Staples for Grocery */}
      {activeTab === 'grocery' && (
        <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm">
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
            {t.quickAddItems}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {quickStaples.map((st) => (
              <button
                key={st.name}
                onClick={() =>
                  onAddGrocery({
                    name: st.name,
                    quantity: st.qty,
                    estimatedPrice: st.price,
                    isBought: false,
                    category: 'Grains',
                  })
                }
                className="text-xs px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-semibold transition"
              >
                + {st.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* List */}
      {activeTab === 'grocery' ? (
        <div className="space-y-2">
          {groceries.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl p-3.5 border flex items-center justify-between gap-2 transition ${
                item.isBought ? 'bg-gray-50/70 border-gray-100 opacity-70' : 'bg-white border-gray-100 shadow-sm'
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <button
                  onClick={() => onToggleGroceryBought(item)}
                  className="shrink-0"
                >
                  {item.isBought ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 fill-emerald-100" />
                  ) : (
                    <span className="w-6 h-6 rounded-full border-2 border-gray-300 hover:border-emerald-500 block" />
                  )}
                </button>
                <div className="min-w-0">
                  <h4 className={`text-sm font-bold truncate ${item.isBought ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                    {item.name}
                  </h4>
                  <p className="text-xs text-gray-500">{item.quantity}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                <span className="text-sm font-bold text-emerald-700 tabular-nums">
                  ₹{item.estimatedPrice}
                </span>
                <button
                  onClick={() => onDeleteGrocery(item.id)}
                  className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {shopping.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl p-3.5 border flex items-center justify-between gap-2 transition ${
                item.isBought ? 'bg-gray-50/70 border-gray-100 opacity-70' : 'bg-white border-gray-100 shadow-sm'
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <button onClick={() => onToggleShoppingBought(item)} className="shrink-0">
                  {item.isBought ? (
                    <CheckCircle2 className="w-6 h-6 text-indigo-600 fill-indigo-100" />
                  ) : (
                    <span className="w-6 h-6 rounded-full border-2 border-gray-300 hover:border-indigo-500 block" />
                  )}
                </button>
                <div className="min-w-0">
                  <h4 className={`text-sm font-bold truncate ${item.isBought ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                    {item.name}
                  </h4>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <Store className="w-3 h-3" />
                    <span className="truncate">{item.storeName}</span>
                  </p>
                  {item.notes && <p className="text-[11px] text-gray-400 italic">{item.notes}</p>}
                </div>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                <span className="text-sm font-bold text-indigo-700 tabular-nums">
                  ₹{item.price.toLocaleString('en-IN')}
                </span>
                <button
                  onClick={() => onDeleteShopping(item.id)}
                  className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-3.5 max-h-[88dvh] overflow-y-auto safe-bottom">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-gray-900 text-base">
                {activeTab === 'grocery' ? t.addGrocery : t.addShopping}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1.5">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {activeTab === 'grocery' ? (
              <form onSubmit={handleGrocerySubmit} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder={t.itemName}
                  value={gName}
                  onChange={(e) => setGName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder={t.quantity}
                    value={gQty}
                    onChange={(e) => setGQty(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    placeholder={t.estPrice}
                    value={gPrice}
                    onChange={(e) => setGPrice(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm font-bold"
                  />
                </div>
                <div className="flex space-x-2 pt-2">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 min-h-[44px] py-2 border rounded-xl text-xs font-bold">
                    {t.cancel}
                  </button>
                  <button type="submit" className="apk-btn-3d flex-1 min-h-[44px] py-2 bg-gradient-to-b from-emerald-500 to-teal-600 text-white rounded-xl text-xs font-bold">
                    {t.save}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleShoppingSubmit} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder={t.itemName}
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder={t.storeName}
                    value={sStore}
                    onChange={(e) => setSStore(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    placeholder={t.amount}
                    value={sPrice}
                    onChange={(e) => setSPrice(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm font-bold"
                  />
                </div>
                <input
                  type="text"
                  placeholder={t.note}
                  value={sNotes}
                  onChange={(e) => setSNotes(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
                <div className="flex space-x-2 pt-2">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 min-h-[44px] py-2 border rounded-xl text-xs font-bold">
                    {t.cancel}
                  </button>
                  <button type="submit" className="apk-btn-3d flex-1 min-h-[44px] py-2 bg-gradient-to-b from-indigo-500 to-violet-600 text-white rounded-xl text-xs font-bold">
                    {t.save}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
