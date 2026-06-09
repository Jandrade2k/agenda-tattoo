/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Palette, Calendar, Clock, AlertCircle, Plus, CheckCircle2, FileText, ChevronRight, Sparkles } from 'lucide-react';
import { Client, DrawingTask } from '../types';

interface DrawingBoardProps {
  drawingTasks: DrawingTask[];
  clients: Client[];
  currentDateStr: string;
  onUpdateDrawings: (updatedDrawings: DrawingTask[]) => void;
}

export default function DrawingBoard({ drawingTasks, clients, currentDateStr, onUpdateDrawings }: DrawingBoardProps) {
  const [filter, setFilter] = useState<'all' | 'not_started' | 'sketch' | 'approved'>('all');
  
  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newClientId, setNewClientId] = useState('');
  const [newManualClientName, setNewManualClientName] = useState('');
  const [newDeadline, setNewDeadline] = useState(currentDateStr);
  const [newNotes, setNewNotes] = useState('');

  // Update Drawing status
  const handleUpdateStatus = (id: string, nextStatus: 'not_started' | 'sketch' | 'approved') => {
    const updated = drawingTasks.map((t) => (t.id === id ? { ...t, status: nextStatus } : t));
    onUpdateDrawings(updated);
  };

  const handleCreateDrawing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    let finalClientName = newManualClientName.trim() || 'Geral';
    if (newClientId && newClientId !== 'none') {
      const selected = clients.find(c => c.id === newClientId);
      if (selected) finalClientName = selected.name;
    }

    const newTask: DrawingTask = {
      id: `draw-${Date.now()}`,
      clientId: newClientId || 'none',
      clientName: finalClientName,
      title: newTitle.trim(),
      deadline: newDeadline,
      status: 'not_started',
      notes: newNotes.trim()
    };

    onUpdateDrawings([...drawingTasks, newTask]);
    
    // Reset Form
    setNewTitle('');
    setNewClientId('');
    setNewManualClientName('');
    setNewDeadline(currentDateStr);
    setNewNotes('');
    setShowAddForm(false);
  };

  const handleDeleteDrawing = (id: string) => {
    if (confirm('Tem certeza de uma exclusão do desenho?')) {
      const filtered = drawingTasks.filter(t => t.id !== id);
      onUpdateDrawings(filtered);
    }
  };

  // Helper date calculations
  const calculateDaysLeft = (deadlineStr: string): { days: number; text: string; colorClass: string } => {
    const today = new Date(currentDateStr + 'T00:00:00');
    const deadline = new Date(deadlineStr + 'T00:00:00');
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { days: diffDays, text: `Atrasado há ${Math.abs(diffDays)} dia(s)!`, colorClass: 'text-red-600 bg-red-50 border-red-100' };
    } else if (diffDays === 0) {
      return { days: diffDays, text: 'Prazo é HOJE!', colorClass: 'text-amber-700 bg-amber-50 border-amber-200' };
    } else if (diffDays === 1) {
      return { days: diffDays, text: 'Entrega amanhã!', colorClass: 'text-orange-600 bg-orange-50 border-orange-100' };
    } else {
      return { days: diffDays, text: `${diffDays} dias restantes`, colorClass: 'text-neutral-500 bg-neutral-50 border-neutral-100' };
    }
  };

  const filteredTasks = drawingTasks.filter((t) => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  // Sort by deadline closest first (ascending)
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  return (
    <div className="space-y-4" id="drawing-board-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-1.5">
            <Palette className="w-5 h-5 text-neutral-700" />
            Controle de Prazos de Desenhos
          </h2>
          <p className="text-xs text-neutral-400">Garante a entrega dos rascunhos antes da sessão de agendamento.</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-neutral-800 hover:bg-neutral-900 text-white font-medium rounded-xl text-xs flex items-center justify-center gap-1.5 self-start transition-all shadow-sm"
          id="toggle-add-drawing-form"
        >
          {showAddForm ? 'Visualizar Desenhos' : 'Novo Prazo de Desenho'}
        </button>
      </div>

      {showAddForm ? (
        <div className="p-5 bg-white border border-neutral-100 rounded-2xl shadow-sm max-w-2xl animated-fade" id="add-drawing-form-panel">
          <h3 className="font-semibold text-neutral-800 text-sm mb-4">Adicionar Desenho a ser Criado</h3>
          <form onSubmit={handleCreateDrawing} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-500 font-medium mb-1">Título do Projeto / Ideia</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Carpa Oriental com Lotus"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none font-medium text-neutral-800"
                />
              </div>

              <div>
                <label className="block text-neutral-500 font-medium mb-1">Prazo Final Limite (Entrega)</label>
                <input
                  type="date"
                  required
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none font-semibold font-mono text-neutral-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-500 font-medium mb-1">Vincular Cliente Cadastrado (Opcional)</label>
                <select
                  value={newClientId}
                  onChange={(e) => {
                    setNewClientId(e.target.value);
                    if (e.target.value !== 'none') setNewManualClientName('');
                  }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium bg-white"
                >
                  <option value="none">-- Nenhum cadastrado --</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {(!newClientId || newClientId === 'none') && (
                <div>
                  <label className="block text-neutral-500 font-medium mb-1">Ou Digite o Nome do Cliente</label>
                  <input
                    type="text"
                    placeholder="Ex: Maurício Souza"
                    value={newManualClientName}
                    onChange={(e) => setNewManualClientName(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-neutral-500 font-medium mb-1">Especificações / Estilo / Ideia do Desenho</label>
              <textarea
                placeholder="Ex: Sombreamento leve nas pétalas, linhas sólidas pretas. Lembrar de deixar espaço para encaixar após a tattoo do braço esquerdo."
                value={newNotes}
                rows={3}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium placeholder-neutral-400"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-neutral-200 text-neutral-500 hover:bg-neutral-50 font-medium rounded-xl transition-all"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-900 text-white font-medium rounded-xl transition-all"
              >
                Salvar Desenho
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Quick Filter Bar */}
          <div className="flex items-center gap-1.5 p-1 bg-neutral-100 rounded-xl self-start w-fit">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === 'all' ? 'bg-white text-neutral-800 shadow-xs' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Todos ({drawingTasks.length})
            </button>
            <button
              onClick={() => setFilter('not_started')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === 'not_started' ? 'bg-white text-neutral-800 shadow-xs' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Não Iniciado ({drawingTasks.filter(t => t.status === 'not_started').length})
            </button>
            <button
              onClick={() => setFilter('sketch')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === 'sketch' ? 'bg-white text-neutral-800 shadow-xs' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Em Esboço ({drawingTasks.filter(t => t.status === 'sketch').length})
            </button>
            <button
              onClick={() => setFilter('approved')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === 'approved' ? 'bg-white text-neutral-800 shadow-xs' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Aprovado ({drawingTasks.filter(t => t.status === 'approved').length})
            </button>
          </div>

          {/* Cards List */}
          {sortedTasks.length === 0 ? (
            <div className="text-center py-10 bg-neutral-50 rounded-2xl border border-neutral-100">
              <Sparkles className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
              <p className="text-sm text-neutral-500 font-medium">Nenhum desenho encontrado com o filtro selecionado.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="drawings-list-grid">
              {sortedTasks.map((t) => {
                const deadlineInfo = calculateDaysLeft(t.deadline);
                return (
                  <div
                    key={t.id}
                    className="p-4 bg-white border border-neutral-100 hover:border-neutral-200 rounded-2xl shadow-xs transition-all flex flex-col justify-between gap-3"
                    id={`drawing-card-${t.id}`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Palette className="w-4 h-4 text-neutral-500" />
                          <h4 className="font-semibold text-neutral-900 text-[13px] leading-tight">{t.title}</h4>
                        </div>
                        <span className={`text-[10px] font-semibold px-2.5 py-0.5 border.rounded-full inline-block rounded-md border ${deadlineInfo.colorClass}`}>
                          {deadlineInfo.text}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-neutral-400">Cliente:</span>
                        <span className="font-semibold text-neutral-700">{t.clientName}</span>
                      </div>

                      {t.notes && (
                        <div className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-100 text-xs text-neutral-600 font-medium whitespace-pre-wrap flex items-start gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-neutral-400 mt-0.5 flex-shrink-0" />
                          <p>{t.notes}</p>
                        </div>
                      )}
                    </div>

                    {/* Progress Control Line */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-neutral-100/60" id={`drawing-card-footer-${t.id}`}>
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-neutral-500 mr-1.5 font-medium">Situação:</span>
                        <select
                          value={t.status}
                          onChange={(e) => handleUpdateStatus(t.id, e.target.value as any)}
                          className={`text-xs px-2.5 py-1 rounded-lg border font-semibold bg-white text-neutral-800 ${
                            t.status === 'approved'
                              ? 'border-emerald-200 text-emerald-800'
                              : t.status === 'sketch'
                              ? 'border-indigo-200 text-indigo-800'
                              : 'border-neutral-200 text-neutral-600'
                          }`}
                        >
                          <option value="not_started">Não Iniciado</option>
                          <option value="sketch">Em Esboço/Draft</option>
                          <option value="approved">Pronto/Aprovado</option>
                        </select>
                      </div>

                      <button
                        onClick={() => handleDeleteDrawing(t.id)}
                        className="text-[10px] text-red-500 hover:underline font-semibold self-start sm:self-center"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
