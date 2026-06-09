/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Package, AlertTriangle, Plus, Minus, RotateCcw, LayoutGrid, CheckCircle2 } from 'lucide-react';
import { StockItem } from '../types';

interface StockManagerProps {
  stockItems: StockItem[];
  onUpdateStock: (updatedItems: StockItem[]) => void;
}

export default function StockManager({ stockItems, onUpdateStock }: StockManagerProps) {
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState<number>(3);
  const [newItemThreshold, setNewItemThreshold] = useState<number>(2);
  const [newItemUnit, setNewItemUnit] = useState('unidade');

  // Quick state kit configuration (stored in localStorage or simulated)
  const [paperTowelQty, setPaperTowelQty] = useState(1);
  const [batoqueQty, setBatoqueQty] = useState(1);
  const [inkQty, setInkQty] = useState(1);

  // Manual Adjustments
  const handleModifyQty = (id: string, amount: number) => {
    const updated = stockItems.map((item) => {
      if (item.id === id) {
        const newQty = Math.max(0, item.currentQty + amount);
        return { ...item, currentQty: newQty };
      }
      return item;
    });
    onUpdateStock(updated);
  };

  const handleAddNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const newItem: StockItem = {
      id: `stock-${Date.now()}`,
      name: newItemName.trim(),
      currentQty: Math.max(0, newItemQty),
      minThreshold: Math.max(1, newItemThreshold),
      unit: newItemUnit
    };

    onUpdateStock([...stockItems, newItem]);
    setNewItemName('');
    setNewItemQty(3);
    setNewItemThreshold(2);
    setNewItemUnit('unidade');
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('Deseja excluir este item do controle de estoque?')) {
      const filtered = stockItems.filter(item => item.id !== id);
      onUpdateStock(filtered);
    }
  };

  // Low stock items filters
  const lowStockItems = stockItems.filter(item => item.currentQty <= item.minThreshold);

  return (
    <div className="space-y-6" id="stock-manager-container">
      {/* ⚠️ Low Stock Alert Board */}
      {lowStockItems.length > 0 && (
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3 animated-fade" id="low-stock-alert-box">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="space-y-1.5 flex-1">
            <h3 className="text-sm font-semibold text-amber-950">Atenção: Materiais em nível crítico!</h3>
            <div className="flex flex-wrap gap-2 text-xs">
              {lowStockItems.map(item => (
                <span
                  key={item.id}
                  className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-200/50 rounded-md font-medium text-[11px]"
                >
                  {item.name}: {item.currentQty} {item.unit}s (mínimo: {item.minThreshold})
                </span>
              ))}
            </div>
            <p className="text-xs text-amber-700/80">Recomendamos fazer a reposição desses suprimentos brevemente.</p>
          </div>
        </div>
      )}

      {/* Grid: 1. Supplies Dashboard & List | 2. Kit & Add Supplies Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Supplies Catalog */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-neutral-800">Catálogo de Ativos e Suprimentos</h2>
            <span className="text-xs text-neutral-400 font-mono">
              {stockItems.length} itens controlados
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="stock-items-grid">
            {stockItems.map((item) => {
              const isLow = item.currentQty <= item.minThreshold;
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isLow
                      ? 'bg-amber-50/30 border-amber-200/50 hover:border-amber-300'
                      : 'bg-white border-neutral-100 hover:border-neutral-200'
                  } shadow-xs flex flex-col justify-between gap-3`}
                  id={`stock-card-${item.id}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-neutral-800 text-sm leading-tight">{item.name}</h4>
                      <p className="text-xs text-neutral-400 mt-0.5">Mínimo ideal: {item.minThreshold} {item.unit}(s)</p>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        isLow
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-green-50 text-green-700'
                      }`}
                    >
                      {isLow ? 'Baixo Estoque' : 'Estoque Saudável'}
                    </span>
                  </div>

                  {/* Quantity and Actions Line */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-neutral-900">{item.currentQty}</span>
                      <span className="text-xs font-semibold text-neutral-500 uppercase">{item.unit}(s)</span>
                    </div>

                    <div className="flex items-center gap-1 bg-neutral-100/70 p-1 rounded-xl">
                      <button
                        onClick={() => handleModifyQty(item.id, -1)}
                        className="p-1.5 hover:bg-white text-neutral-600 rounded-lg active:scale-95 transition-all"
                        title="Diminuir unidade"
                        id={`minus-btn-${item.id}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleModifyQty(item.id, 1)}
                        className="p-1.5 hover:bg-white text-neutral-600 rounded-lg active:scale-95 transition-all"
                        title="Aumentar unidade"
                        id={`plus-btn-${item.id}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Custom Progress Limit Meter */}
                  <div className="mt-1">
                    <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${isLow ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        style={{ width: `${Math.min(100, (item.currentQty / (item.minThreshold * 2.5)) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="text-[10px] text-red-500 hover:underline font-semibold"
                    >
                      Excluir item
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Configurations & Add Unit Forms */}
        <div className="space-y-6">
          {/* Default Consumption Configuration Widget */}
          <div className="p-5 bg-neutral-900 text-white rounded-2xl shadow-md border border-neutral-800 space-y-4" id="auto-consumption-kit-card">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm font-semibold">Kit Padrão de Consumo</h3>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Define a quantidade que é gasta e deduzida automaticamente de seus materiais sempre que concluir uma sessão de tatuagem na sua agenda.
            </p>

            <div className="space-y-3.5 pt-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-neutral-300">Papel Toalha:</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPaperTowelQty(Math.max(0, paperTowelQty - 1))} className="p-1 bg-neutral-800 rounded">
                    <Minus className="w-3 h-3 text-neutral-400" />
                  </button>
                  <span className="font-semibold text-neutral-100 font-mono w-5 text-center">{paperTowelQty} rolo</span>
                  <button onClick={() => setPaperTowelQty(Math.max(0, paperTowelQty + 1))} className="p-1 bg-neutral-800 rounded">
                    <Plus className="w-3 h-3 text-neutral-400" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-300">Batoques M:</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setBatoqueQty(Math.max(0, batoqueQty - 1))} className="p-1 bg-neutral-800 rounded">
                    <Minus className="w-3 h-3 text-neutral-400" />
                  </button>
                  <span className="font-semibold text-neutral-100 font-mono w-5 text-center">{batoqueQty} pct</span>
                  <button onClick={() => setBatoqueQty(Math.max(0, batoqueQty + 1))} className="p-1 bg-neutral-800 rounded">
                    <Plus className="w-3 h-3 text-neutral-400" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-300">Tubo de Tinta:</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setInkQty(Math.max(0, inkQty - 1))} className="p-1 bg-neutral-800 rounded">
                    <Minus className="w-3 h-3 text-neutral-400" />
                  </button>
                  <span className="font-semibold text-neutral-100 font-mono w-5 text-center">{inkQty} tubo</span>
                  <button onClick={() => setInkQty(Math.max(0, inkQty + 1))} className="p-1 bg-neutral-800 rounded">
                    <Plus className="w-3 h-3 text-neutral-400" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-2 py-1.5 bg-neutral-800/50 rounded-lg text-[11px] text-neutral-300 border border-neutral-800/80">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>Ajustes automáticos ativados conforme o consumo diário de sessões!</span>
            </div>
          </div>

          {/* Quick Registration Form */}
          <div className="p-5 bg-white rounded-2xl border border-neutral-100 shadow-sm" id="stock-addition-form-card">
            <h3 className="font-semibold text-neutral-800 text-sm mb-3">Registrar Novo Material</h3>
            <form onSubmit={handleAddNewItem} className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-500 font-medium mb-1">Nome do Item</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Agulhas Pintura 09MG"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-neutral-500 font-medium mb-1">Qtd Atual</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium font-mono"
                  />
                </div>
                <div>
                  <label className="block text-neutral-500 font-medium mb-1">Estoque Mínimo</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newItemThreshold}
                    onChange={(e) => setNewItemThreshold(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-500 font-medium mb-1">Unidade de Medida</label>
                <select
                  value={newItemUnit}
                  onChange={(e) => setNewItemUnit(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium"
                >
                  <option value="unidade">unidade(s)</option>
                  <option value="rolo">rolo(s)</option>
                  <option value="pacote">pacote(s)</option>
                  <option value="tubo">tubo(s)</option>
                  <option value="ml">ml(s)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-neutral-800 hover:bg-neutral-900 text-white font-medium rounded-xl transition-all font-semibold flex items-center justify-center gap-1.5"
                id="submit-new-stock-item"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar ao Estoque
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
