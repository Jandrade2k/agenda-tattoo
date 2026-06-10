/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DollarSign, TrendingUp, PiggyBank, Package, ArrowUpRight, ArrowDownRight, Notebook, HelpCircle } from 'lucide-react';
import { Appointment, StockItem, CustomKit } from '../types';

interface FinanceDashboardProps {
  appointments: Appointment[];
  stockItems: StockItem[];
  kitSettings?: { [itemId: string]: number };
  customKits?: CustomKit[];
}

export default function FinanceDashboard({ appointments, stockItems, kitSettings, customKits }: FinanceDashboardProps) {
  // Safe default kit values
  const currentKit = kitSettings || {
    's1': 0.25, // 1/4 rolo de papel
    's2': 0.1,  // 1/10 copinho
    's3': 0.05, // 1/20 tubo tintas
    's6': 2
  };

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

  // 1. Calculate Single Session Material Cost for legacy standard
  const singleSessionMaterialCost = stockItems.reduce((acc, item) => {
    const fraction = currentKit[item.id] ?? 0;
    const itemCost = item.unitCost ?? 0;
    return acc + (fraction * itemCost);
  }, 0);

  // Helper de cálculo preciso por sessão individual
  const getApptCost = (appt: Appointment) => {
    if (appt.autoConsumeKit === false || appt.selectedKitId === 'none') {
      return 0;
    }
    if (appt.materialsUsed) {
      return Object.entries(appt.materialsUsed).reduce((sum, [itemId, qty]) => {
        const item = stockItems.find(s => s.id === itemId);
        return sum + (qty * (item?.unitCost ?? 0));
      }, 0);
    }
    if (appt.selectedKitId) {
      const foundKit = kitsToUse.find(k => k.id === appt.selectedKitId);
      if (foundKit) {
        return Object.entries(foundKit.items).reduce((sum, [itemId, qty]) => {
          const item = stockItems.find(s => s.id === itemId);
          return sum + (qty * (item?.unitCost ?? 0));
        }, 0);
      } else if (appt.selectedKitId === 'legacy' && kitSettings) {
        return singleSessionMaterialCost;
      }
    }
    return singleSessionMaterialCost;
  };

  // 2. Completed Tattoos Sessions
  const completedSessions = appointments.filter(a => a.type === 'atendimento' && a.isCompleted);

  // 3. Financial aggregations
  const totalGrossRevenue = completedSessions.reduce((acc, a) => acc + (a.price ?? 0), 0);
  
  // Total material cost of completed tattoos (accounting precision for customized/fractional use)
  const totalMaterialExpenses = completedSessions.reduce((acc, a) => {
    return acc + getApptCost(a);
  }, 0);

  const totalNetProfit = Math.max(0, totalGrossRevenue - totalMaterialExpenses);

  // 4. Inventory capital asset value
  const totalInventoryCapital = stockItems.reduce((acc, item) => {
    return acc + ((item.currentQty ?? 0) * (item.unitCost ?? 0));
  }, 0);

  // Margin ratio
  const marginPercentage = totalGrossRevenue > 0 
    ? Math.round((totalNetProfit / totalGrossRevenue) * 100) 
    : 100;

  return (
    <div className="space-y-6 animate-fade" id="financial-dashboard-container">
      {/* Overview Headings */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-neutral-800 flex items-center gap-1.5">
            <DollarSign className="w-5 h-5 text-neutral-700" />
            Painel de Controle Financeiro
          </h2>
          <p className="text-xs text-neutral-400">Visão real de ganhos líquido/brutos e investimento em materiais no estúdio</p>
        </div>
        <div className="bg-amber-100/75 border border-amber-200/50 text-amber-950 px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold self-start sm:self-center">
          Insumo p/ Tattoo: <span className="text-amber-800 underline">R$ {singleSessionMaterialCost.toFixed(2)}</span>
        </div>
      </div>

      {/* Bento Grid: Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="finance-bento-grid">
        {/* Gross Revenue Card */}
        <div className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-xs flex flex-col justify-between gap-3 relative overflow-hidden" id="card-revenue-gross">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">Receita Bruta Acumulada</span>
            <div className="p-1.5 bg-neutral-100 rounded-lg text-neutral-700">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] text-neutral-400 font-medium">Faturamento Total</span>
            <h3 className="text-2xl font-black font-mono text-neutral-900 leading-none">
              R$ {totalGrossRevenue.toFixed(2)}
            </h3>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-neutral-500 font-medium">
            <span className="text-emerald-600 font-bold flex items-center">{completedSessions.length}</span>
            <span>sessões de tatuagem concluídas</span>
          </div>
        </div>

        {/* Materials Expenses Card */}
        <div className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-xs flex flex-col justify-between gap-3 relative overflow-hidden" id="card-revenue-expenses">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">Gasto Real com Kit</span>
            <div className="p-1.5 bg-red-50 rounded-lg text-red-600">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] text-neutral-400 font-medium">Custo Descontado Kit</span>
            <h3 className="text-2xl font-black font-mono text-red-700 leading-none">
              R$ {totalMaterialExpenses.toFixed(2)}
            </h3>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-neutral-500">
            <span>R$ {singleSessionMaterialCost.toFixed(2)} por atendimento concluído</span>
          </div>
        </div>

        {/* Capital Tied Up Card */}
        <div className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-xs flex flex-col justify-between gap-3 relative overflow-hidden" id="card-revenue-assets">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">Capital Ativo em Estoque</span>
            <div className="p-1.5 bg-amber-50 rounded-lg text-amber-600">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] text-neutral-400 font-medium">Total em suprimentos físicos</span>
            <h3 className="text-2xl font-black font-mono text-amber-950 leading-none">
              R$ {totalInventoryCapital.toFixed(2)}
            </h3>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-neutral-500">
            <span>Estoque atual avaliado por unidade</span>
          </div>
        </div>

        {/* Net Profit Card */}
        <div className="bg-neutral-900 p-4 rounded-2xl border border-neutral-800 shadow-md flex flex-col justify-between gap-3 relative overflow-hidden" id="card-revenue-net">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">Resultado Líquido</span>
            <div className="p-1.5 bg-amber-400 rounded-lg text-neutral-950">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] text-neutral-300 font-medium">Margem de lucro {marginPercentage}%</span>
            <h3 className="text-2xl font-black font-mono text-amber-400 leading-none">
              R$ {totalNetProfit.toFixed(2)}
            </h3>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-neutral-400">
            <ArrowUpRight className="w-3 h-3 text-emerald-400" />
            <span>Faturamento descontando consumíveis</span>
          </div>
        </div>
      </div>

      {/* Margins Advice Alert */}
      <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200/60 flex gap-3 text-xs text-neutral-600" id="profitability-tip-card">
        <HelpCircle className="w-5 h-5 text-neutral-500 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-neutral-800">Dica de Rentabilidade para Tatuadores:</p>
          <p className="leading-relaxed">
            Seu custo médio de material por sessão é de <strong className="text-neutral-800">R$ {singleSessionMaterialCost.toFixed(2)}</strong>. Ao cobrar na casa dos R$ 350 por tattoo, sua margem de contribuição com base em insumos secos é de aproximadamente {singleSessionMaterialCost > 0 ? Math.round(((350 - singleSessionMaterialCost) / 350) * 100) : 100}%. Mantenha o custo unitário dos materiais atualizado no catálogo de estoque para assegurar cálculos exatos de lucratividade!
          </p>
        </div>
      </div>

      {/* Itemized Session Margins List */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-xs overflow-hidden" id="sessions-margins-table">
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
          <h3 className="font-semibold text-neutral-800 text-sm flex items-center gap-1.5">
            <Notebook className="w-4 h-4 text-neutral-400" />
            Histórico e Margem por Sessão Atendida
          </h3>
          <span className="text-[10px] font-mono text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full font-bold">
            {completedSessions.length} tattoos concluídas
          </span>
        </div>

        {completedSessions.length === 0 ? (
          <div className="p-8 text-center text-xs text-neutral-400">
            Nenhuma sessão de tatuagem foi concluída na agenda ainda para gerar dados de receita.
            <br />
            Marque sessões de atendimento como concluídas no menu <strong className="text-neutral-600">Agenda</strong> para alimentar o fluxo.
          </div>
        ) : (
          <div className="divide-y divide-neutral-100 text-xs overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-50 font-bold uppercase tracking-wider text-[10px] text-neutral-400 border-b border-neutral-100">
                  <th className="p-4">Cliente</th>
                  <th className="p-4">Data</th>
                  <th className="p-4 text-right">Valor Cobrado</th>
                  <th className="p-4 text-right">Custo Kit</th>
                  <th className="p-4 text-right">Lucro Estimado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {completedSessions.map((appt) => {
                  const appliedCost = getApptCost(appt);
                  const estimatedProfit = Math.max(0, (appt.price ?? 0) - appliedCost);

                  return (
                    <tr key={appt.id} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="p-4 font-semibold text-neutral-800">{appt.clientName}</td>
                      <td className="p-4 text-neutral-500 font-mono">{appt.date.split('-').reverse().join('/')}</td>
                      <td className="p-4 text-right font-bold font-mono text-neutral-900 font-sans">R$ {(appt.price ?? 0).toFixed(2)}</td>
                      <td className="p-4 text-right font-mono text-red-650">
                        <span className="font-bold text-red-600">
                          {appliedCost > 0 ? `- R$ ${appliedCost.toFixed(2)}` : 'R$ 0.00'}
                        </span>
                        {(() => {
                          if (appt.autoConsumeKit === false || appt.selectedKitId === 'none') {
                            return <span className="block text-[9px] text-neutral-400 font-bold uppercase tracking-wider">Sem consumo</span>;
                          }
                          if (appt.selectedKitId === 'custom') {
                            return <span className="block text-[9px] text-amber-600 font-bold uppercase tracking-wider">Ajuste Manual</span>;
                          }
                          const name = kitsToUse.find(k => k.id === appt.selectedKitId)?.name || 'Kit Padrão';
                          return <span className="block text-[9px] text-neutral-500 font-semibold uppercase">{name}</span>;
                        })()}
                      </td>
                      <td className="p-4 text-right font-black font-mono text-emerald-600">
                        R$ {estimatedProfit.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
