/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Package, AlertTriangle, Plus, Minus, RotateCcw, LayoutGrid, CheckCircle2 } from 'lucide-react';
import { StockItem, CustomKit } from '../types';

interface StockManagerProps {
  stockItems: StockItem[];
  kitSettings?: { [itemId: string]: number };
  customKits?: CustomKit[];
  onUpdateStock: (updatedItems: StockItem[]) => void;
  onUpdateKitSettings: (newKit: { [itemId: string]: number }) => void;
  onUpdateCustomKits?: (newKits: CustomKit[]) => void;
}

export default function StockManager({
  stockItems,
  kitSettings,
  customKits,
  onUpdateStock,
  onUpdateKitSettings,
  onUpdateCustomKits
}: StockManagerProps) {
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState<number>(3);
  const [newItemThreshold, setNewItemThreshold] = useState<number>(2);
  const [newItemUnit, setNewItemUnit] = useState('unidade');
  const [newItemUnitCost, setNewItemUnitCost] = useState<string>('6');

  // Controle de Kits Personalizados
  const [activeKitId, setActiveKitId] = useState<string>('k1');
  const [newKitNameState, setNewKitNameState] = useState('');

  const kitsToUse = customKits && customKits.length > 0 ? customKits : [
    {
      id: 'k1',
      name: 'Kit Essencial',
      items: {
        's1': 0.05,
        's2': 2,
        's3': 0.05,
        's6': 1
      }
    },
    {
      id: 'k2',
      name: 'Kit Realismo',
      items: {
        's1': 0.067,
        's2': 5,
        's3': 0.0625,
        's6': 3
      }
    }
  ];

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
      unit: newItemUnit,
      unitCost: parseFloat(newItemUnitCost) || 0
    };

    onUpdateStock([...stockItems, newItem]);
    setNewItemName('');
    setNewItemQty(3);
    setNewItemThreshold(2);
    setNewItemUnit('unidade');
    setNewItemUnitCost('6');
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

                  {/* Custo Unitário e Cálculo do Valor Total Real */}
                  <div className="bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-100/80 flex items-center justify-between text-[11px] text-neutral-600">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-neutral-400 font-medium">Custo Unitário:</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="font-bold text-neutral-400 font-mono">R$</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.unitCost ?? 0}
                          onChange={(e) => {
                            const numericCost = parseFloat(e.target.value) || 0;
                            const updated = stockItems.map(s => s.id === item.id ? { ...s, unitCost: numericCost } : s);
                            onUpdateStock(updated);
                          }}
                          className="w-16 bg-white border border-neutral-200 rounded px-1.5 py-0.5 font-bold font-mono text-neutral-800 focus:ring-1 focus:ring-neutral-700 outline-none"
                        />
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <span className="text-[10px] text-neutral-400 font-medium">Valor Total:</span>
                      <p className="font-bold font-mono text-neutral-900 text-xs mt-0.5">
                        R$ {((item.currentQty ?? 0) * (item.unitCost ?? 0)).toFixed(2)}
                      </p>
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
          {/* Custom Kits & Default Consumption Settings */}
          <div className="p-5 bg-neutral-900 text-white rounded-2xl shadow-md border border-neutral-800 space-y-4" id="auto-consumption-kit-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-semibold text-amber-50">Sistemas de Kits de Consumo</h3>
              </div>
              <span className="text-[9px] bg-amber-400/20 text-amber-400 px-2 py-0.5 rounded-full font-bold">
                Dinâmico
              </span>
            </div>
            
            <p className="text-xs text-neutral-400 leading-relaxed">
              Crie templates de kits personalizados e configure o consumo detalhado e as frações consumidas de cada material por atendimento concluído.
            </p>

            {/* Selector de Kit Ativo */}
            <div className="space-y-3 p-3.5 bg-neutral-950/70 rounded-xl border border-neutral-800/80">
              <div>
                <label className="block text-[10px] text-neutral-400 font-bold uppercase tracking-wider mb-1">Kit em Edição / Configuração:</label>
                <div className="flex gap-1.5 font-sans">
                  <select
                    value={activeKitId}
                    onChange={(e) => setActiveKitId(e.target.value)}
                    className="flex-1 bg-neutral-800 text-neutral-100 border border-neutral-700 rounded px-2.5 py-1.5 focus:ring-1 focus:ring-amber-400 outline-none font-bold text-xs"
                  >
                    {kitSettings && (
                      <option value="legacy">Kit Padrão do Estúdio (Legado)</option>
                    )}
                    {kitsToUse.map(k => (
                      <option key={k.id} value={k.id}>{k.name}</option>
                    ))}
                  </select>

                  {/* Impedir exclusão de kits essenciais padrões */}
                  {activeKitId !== 'legacy' && activeKitId !== 'k1' && activeKitId !== 'k2' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('Deseja realmente excluir este kit personalizado?')) {
                          const updated = kitsToUse.filter(k => k.id !== activeKitId);
                          if (onUpdateCustomKits) {
                            onUpdateCustomKits(updated);
                          }
                          setActiveKitId('k1');
                        }
                      }}
                      className="px-2.5 py-1.5 bg-red-950/50 hover:bg-red-900 border border-red-900/60 text-red-400 rounded-lg text-xs font-bold transition-all"
                    >
                      Excluir
                    </button>
                  )}
                </div>
              </div>

              {/* Formulário rápido para criar novo Kit */}
              <div className="pt-2 border-t border-neutral-850">
                <span className="block text-[10px] text-neutral-400 font-bold uppercase tracking-wider mb-1">Criar Novo Kit do Estúdio:</span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Ex: Kit Flash / Kit Realismo "
                    value={newKitNameState}
                    onChange={(e) => setNewKitNameState(e.target.value)}
                    className="flex-1 bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1 text-xs text-neutral-200 outline-none focus:border-neutral-700"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newKitNameState.trim()) {
                        alert('Informe o nome para o novo kit!');
                        return;
                      }
                      const newId = `kit-${Date.now()}`;
                      const newKit: CustomKit = {
                        id: newId,
                        name: newKitNameState.trim(),
                        items: {}
                      };
                      const updated = [...kitsToUse, newKit];
                      if (onUpdateCustomKits) {
                        onUpdateCustomKits(updated);
                      }
                      setActiveKitId(newId);
                      setNewKitNameState('');
                    }}
                    className="px-3 py-1 bg-amber-500 hover:bg-amber-600 border border-amber-600 text-neutral-900 rounded-lg text-xs font-bold transition-all"
                  >
                    Adicionar
                  </button>
                </div>
              </div>
            </div>

            {/* Listagem de itens de estoque para preencher frações */}
            <div className="space-y-3 pt-1 max-h-60 overflow-y-auto pr-1 scrollbar-none" id="kit-fractions-list">
              {stockItems.map((item) => {
                let currentVal = 0;
                
                if (activeKitId === 'legacy' && kitSettings) {
                  currentVal = kitSettings[item.id] ?? 0;
                } else {
                  const targetKit = kitsToUse.find(k => k.id === activeKitId);
                  currentVal = targetKit?.items[item.id] ?? 0;
                }

                return (
                  <div key={item.id} className="flex items-center justify-between text-xs py-1.5 border-b border-neutral-800/60 font-sans">
                    <span className="text-neutral-300 font-medium truncate max-w-[150px]" title={item.name}>
                      {item.name}:
                    </span>
                    <select
                      value={currentVal}
                      onChange={(e) => {
                        const nextVal = parseFloat(e.target.value);
                        
                        if (activeKitId === 'legacy' && kitSettings) {
                          onUpdateKitSettings({
                            ...kitSettings,
                            [item.id]: nextVal
                          });
                        } else {
                          const updated = kitsToUse.map(k => {
                            if (k.id === activeKitId) {
                              return {
                                ...k,
                                items: {
                                  ...k.items,
                                  [item.id]: nextVal
                                }
                              };
                            }
                            return k;
                          });
                          if (onUpdateCustomKits) {
                            onUpdateCustomKits(updated);
                          }
                        }
                      }}
                      className="bg-neutral-850 text-neutral-100 border border-neutral-750 rounded px-2 py-1 focus:ring-1 focus:ring-amber-400 outline-none font-mono text-[11px]"
                    >
                      <option value="0">Não consome</option>
                      <option value="0.05">1/20 de un. (0.05)</option>
                      <option value="0.0625">1/16 de un. (0.0625)</option>
                      <option value="0.067">1/15 de un. (0.067)</option>
                      <option value="0.1">1/10 de un. (0.1)</option>
                      <option value="0.125">1/8 de un. (0.125)</option>
                      <option value="0.25">1/4 de un. (0.25)</option>
                      <option value="0.5">1/2 de un. (0.50 - Metade)</option>
                      <option value="1">1 inteiro (1.00)</option>
                      <option value="2">2 inteiros (2.00)</option>
                      <option value="3">3 inteiros (3.00)</option>
                      <option value="4">4 inteiros (4.00)</option>
                      <option value="5">5 inteiros (5.00)</option>
                    </select>
                  </div>
                );
              })}
            </div>

            {/* Custo Financeiro em Tempo Real Baseado no Kit Selecionado */}
            {(() => {
              let currentItems: { [itemId: string]: number } = {};
              
              if (activeKitId === 'legacy' && kitSettings) {
                currentItems = kitSettings;
              } else {
                const targetKit = kitsToUse.find(k => k.id === activeKitId);
                if (targetKit) currentItems = targetKit.items;
              }
              
              const costPerTattoo = stockItems.reduce((acc, item) => {
                const qty = currentItems[item.id] ?? 0;
                const cost = item.unitCost ?? 0;
                return acc + (qty * cost);
              }, 0);

              return (
                <div className="p-3.5 bg-neutral-800/50 rounded-xl border border-neutral-800/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase text-neutral-400 font-bold tracking-wider">Custo do Kit Editado por Tattoo:</span>
                    <span className="text-sm font-black font-mono text-amber-400">
                      R$ {costPerTattoo.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-[9px] text-neutral-500 leading-normal">
                    Calculado multiplicando as frações consumidas pelo custo unitário de cada suprimento de estoque.
                  </p>
                </div>
              );
            })()}

            <div className="flex items-center gap-1.5 px-2 py-1.5 bg-neutral-850/50 rounded-lg text-[10px] text-neutral-400 border border-neutral-800/85">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>Deduções configuradas ativas em tempo real!</span>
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
                  <label className="block text-neutral-500 font-medium mb-1">Qtd Inicial</label>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-neutral-500 font-medium mb-1">Unidade de Medida</label>
                  <select
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium bg-white"
                  >
                    <option value="unidade">unidade(s)</option>
                    <option value="rolo">rolo(s)</option>
                    <option value="pacote">pacote(s)</option>
                    <option value="tubo">tubo(s)</option>
                    <option value="ml">ml(s)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-500 font-medium mb-1">Custo por Unidade (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={newItemUnitCost}
                    onChange={(e) => setNewItemUnitCost(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-bold font-mono"
                  />
                </div>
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
