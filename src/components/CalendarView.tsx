/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, Clock, Plus, CheckCircle, Circle, MapPin, Notebook, User, Phone, Tag, CalendarDays, Sparkles } from 'lucide-react';
import { Client, Appointment, AppointmentType, StockItem } from '../types';

interface CalendarViewProps {
  appointments: Appointment[];
  clients: Client[];
  stockItems: StockItem[];
  currentDateStr: string;
  kitSettings?: { [itemId: string]: number };
  onUpdateAppointments: (updatedAppts: Appointment[]) => void;
  onUpdateStock: (updatedStock: StockItem[]) => void;
  onAddClient: (newClient: Client) => void;
}

export default function CalendarView({
  appointments,
  clients,
  stockItems,
  currentDateStr,
  kitSettings,
  onUpdateAppointments,
  onUpdateStock,
  onAddClient
}: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState(currentDateStr);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [clientType, setClientType] = useState<'existing' | 'new'>('new');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientBirthday, setNewClientBirthday] = useState('');
  
  const [apptType, setApptType] = useState<AppointmentType>('atendimento');
  const [apptTime, setApptTime] = useState('14:00');
  const [apptNotes, setApptNotes] = useState('');
  const [apptPrice, setApptPrice] = useState('300');
  const [autoDeductStock, setAutoDeductStock] = useState(true);

  // Expanded details for editing notes matching requirement "um campo de notas para cada sessão"
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState('');

  // Auto-consumption logic upon completing session
  const handleToggleCompleted = (apptId: string) => {
    const appt = appointments.find(a => a.id === apptId);
    if (!appt) return;

    const nextCompletedState = !appt.isCompleted;

    // Deduzir estoque automaticamente se estiver ativado e o status estiver mudando para concluído
    if (nextCompletedState && appt.type === 'atendimento' && autoDeductStock) {
      // Usar kitSettings personalizado ou fallback se não estiver preenchido
      const currentKit = kitSettings || {
        's1': 0.25, // 1/4 rolo de papel
        's2': 0.1,  // 1/10 pct batoque
        's3': 0.05, // 1/20 tubo de tinta
        's6': 2     // 2 unidades de agulhas
      };

      const updatedStock = stockItems.map((item) => {
        let deductAmount = 0;
        if (currentKit[item.id] !== undefined) {
          deductAmount = currentKit[item.id];
        } else {
          // Fallback legacy por correspondência do nome se não estiver mapeado no cofre
          if (item.name.toLowerCase().includes('papel') || item.id === 's1') deductAmount = 0.25;
          if (item.name.toLowerCase().includes('batoque') || item.id === 's2') deductAmount = 0.1;
          if (item.name.toLowerCase().includes('tinta') || item.id === 's3') deductAmount = 0.05;
        }

        if (deductAmount > 0) {
          // Arredonda para 3 casas decimais para evitar ruído de ponto flutuante do JavaScript
          const newQty = Math.max(0, Number((item.currentQty - deductAmount).toFixed(3)));
          return { ...item, currentQty: newQty };
        }
        return item;
      });
      onUpdateStock(updatedStock);
    }

    const updatedAppts = appointments.map((a) => {
      if (a.id === apptId) {
        return { ...a, isCompleted: nextCompletedState };
      }
      return a;
    });
    onUpdateAppointments(updatedAppts);
  };

  const handleSaveApptNotes = (apptId: string) => {
    const updated = appointments.map((a) => {
      if (a.id === apptId) {
        return { ...a, notes: tempNotes };
      }
      return a;
    });
    onUpdateAppointments(updated);
    setEditingNotesId(null);
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();

    let targetClientId = 'none';
    let targetClientName = 'Geral';

    // Se for atendimento, precisamos associar um cliente
    if (apptType === 'atendimento') {
      if (clientType === 'existing') {
        if (!selectedClientId) {
          alert('Por favor, selecione um cliente existente.');
          return;
        }
        const existing = clients.find(c => c.id === selectedClientId);
        if (existing) {
          targetClientId = existing.id;
          targetClientName = existing.name;
        }
      } else {
        // Criar novo cliente
        if (!newClientName.trim() || !newClientPhone.trim()) {
          alert('Por favor, preencha o nome e telefone do novo cliente.');
          return;
        }
        const newClient: Client = {
          id: `client-${Date.now()}`,
          name: newClientName.trim(),
          phone: newClientPhone.trim(),
          birthday: newClientBirthday || '1990-01-01'
        };
        onAddClient(newClient);
        targetClientId = newClient.id;
        targetClientName = newClient.name;
      }
    } else {
      // Eventos gerais ou Cursos
      targetClientName = newClientName.trim() || 'Compromisso Especial';
    }

    const newAppt: Appointment = {
      id: `appt-${Date.now()}`,
      clientId: targetClientId,
      clientName: targetClientName,
      type: apptType,
      date: selectedDate,
      time: apptTime,
      notes: apptNotes.trim(),
      isCompleted: false,
      autoConsumeKit: autoDeductStock,
      price: apptType === 'atendimento' ? (parseFloat(apptPrice) || 0) : 0
    };

    onUpdateAppointments([...appointments, newAppt]);

    // Reset Form
    setNewClientName('');
    setNewClientPhone('');
    setNewClientBirthday('');
    setApptNotes('');
    setApptPrice('300');
    setShowAddForm(false);
  };

  const handleDeleteAppt = (id: string) => {
    if (confirm('Deseja excluir este compromisso da sua agenda?')) {
      const filtered = appointments.filter(a => a.id !== id);
      onUpdateAppointments(filtered);
    }
  };

  // Filter appointments for the selected date
  const dailyAppts = appointments.filter(a => a.date === selectedDate);
  // Sort daily appointments by time
  const sortedDailyAppts = [...dailyAppts].sort((a, b) => a.time.localeCompare(b.time));

  // Generates next 7 days for quick day switching bubbles
  const getNextDays = () => {
    const list = [];
    const baseDate = new Date(currentDateStr + 'T00:00:00');
    const weekdayLabels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    for (let i = -2; i < 6; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      list.push({
        dateStr,
        dayNum: d.getDate(),
        weekday: weekdayLabels[d.getDay()],
        isToday: dateStr === currentDateStr
      });
    }
    return list;
  };

  const calendarDays = getNextDays();

  return (
    <div className="space-y-4" id="calendar-view-container">
      {/* Date Header Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-1.5" id="agenda-title">
            <Calendar className="w-5 h-5 text-neutral-700" />
            Agenda do Estúdio
          </h2>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="text-xs px-2.5 py-1.5 border border-neutral-200 rounded-xl font-semibold text-neutral-700 bg-white font-mono outline-none"
            />
          </div>
        </div>

        {/* Horizontal Calendar Quick select slider */}
        <div className="flex items-center justify-between gap-1 overflow-x-auto pb-2 scrollbar-none" id="date-bubbles-container">
          {calendarDays.map((day) => {
            const isSelected = day.dateStr === selectedDate;
            return (
              <button
                key={day.dateStr}
                onClick={() => setSelectedDate(day.dateStr)}
                className={`flex-shrink-0 flex flex-col items-center justify-center w-12 py-2 px-1 rounded-2xl border transition-all ${
                  isSelected
                    ? 'bg-neutral-900 border-neutral-900 text-white shadow-xs'
                    : 'bg-white border-neutral-100 text-neutral-500 hover:border-neutral-200'
                }`}
              >
                <span className="text-[10px] font-medium leading-none mb-1 opacity-70 uppercase">{day.weekday}</span>
                <span className="text-sm font-bold leading-none">{day.dayNum}</span>
                {day.isToday && (
                  <span className={`w-1 h-1 rounded-full mt-1.5 ${isSelected ? 'bg-amber-400' : 'bg-neutral-900'}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {showAddForm ? (
        <div className="p-5 bg-white border border-neutral-100 rounded-2xl shadow-sm max-w-2xl animated-fade" id="add-appointment-panel">
          <h3 className="font-semibold text-neutral-800 text-sm mb-4">Adicionar Novo Compromisso na Agenda</h3>
          <form onSubmit={handleCreateAppointment} className="space-y-4 text-xs">
            
            {/* Appointment Type */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['atendimento', 'curso', 'evento', 'outro'] as AppointmentType[]).map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setApptType(type)}
                  className={`py-2 px-3 rounded-xl border text-center font-semibold capitalize transition-all ${
                    apptType === type
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {type === 'atendimento' ? 'Tattoo/Sessão' : type}
                </button>
              ))}
            </div>

            {/* Date and Time Line */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-500 font-medium mb-1">Data</label>
                <input
                  type="date"
                  required
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 font-mono text-neutral-800 font-medium bg-white"
                />
              </div>
              <div>
                <label className="block text-neutral-500 font-medium mb-1">Horário de Início</label>
                <input
                  type="time"
                  required
                  value={apptTime}
                  onChange={(e) => setApptTime(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 font-mono text-neutral-800 font-medium bg-white"
                />
              </div>
            </div>

            {/* Client Selection (only if Sessão/Atendimento) */}
            {apptType === 'atendimento' ? (
              <div className="space-y-3">
                <div className="flex border-b border-neutral-100 pb-2 gap-4">
                  <label className="flex items-center gap-1.5 font-semibold text-neutral-600 cursor-pointer">
                    <input
                      type="radio"
                      checked={clientType === 'new'}
                      onChange={() => setClientType('new')}
                      className="accent-neutral-800"
                    />
                    Novo Cliente
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold text-neutral-600 cursor-pointer">
                    <input
                      type="radio"
                      checked={clientType === 'existing'}
                      onChange={() => setClientType('existing')}
                      className="accent-neutral-800"
                    />
                    Cliente Existente
                  </label>
                </div>

                {clientType === 'existing' ? (
                  <div>
                    <label className="block text-neutral-500 font-medium mb-1">Escolha o Cliente</label>
                    <select
                      value={selectedClientId}
                      onChange={(e) => setSelectedClientId(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium bg-white"
                    >
                      <option value="">-- Selecionar Cliente --</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.phone})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-neutral-500 font-medium mb-1">Nome Completo</label>
                      <input
                        type="text"
                        placeholder="Ex: Pedro Henrique"
                        value={newClientName}
                        onChange={(e) => setNewClientName(e.target.value)}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none font-medium text-neutral-800"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-500 font-medium mb-1">WhatsApp/Telefone (DDD)</label>
                      <input
                        type="text"
                        placeholder="Ex: 11999998888"
                        value={newClientPhone}
                        onChange={(e) => setNewClientPhone(e.target.value)}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none font-medium text-neutral-800"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-500 font-medium mb-1">Aniversário (Opcional)</label>
                      <input
                        type="date"
                        value={newClientBirthday}
                        onChange={(e) => setNewClientBirthday(e.target.value)}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none font-mono text-neutral-800"
                      />
                    </div>
                  </div>
                )}

                {/* Tattoo Price Field */}
                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100/50 space-y-1.5" id="tattoo-price-field">
                  <label className="block text-neutral-600 font-semibold text-[11px] uppercase tracking-wider">Valor Cobrado pela Tattoo / Sessão (R$)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-neutral-400 font-mono text-xs">R$</span>
                    <input
                      type="number"
                      min="0"
                      placeholder="Ex: 350"
                      required
                      value={apptPrice}
                      onChange={(e) => setApptPrice(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-bold font-mono text-sm shadow-xs"
                    />
                  </div>
                </div>

                {/* Automation checkbox */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="auto-deduct"
                    checked={autoDeductStock}
                    onChange={(e) => setAutoDeductStock(e.target.checked)}
                    className="accent-neutral-900 rounded"
                  />
                  <label htmlFor="auto-deduct" className="text-neutral-500 font-medium cursor-pointer">
                    Deduzir automaticamente estoque do kit padrão ao concluir a sessão.
                  </label>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-neutral-500 font-medium mb-1">Nome do Evento / Matéria do Curso</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Workshop de Biossegurança"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium"
                />
              </div>
            )}

            {/* Session Notes */}
            <div>
              <label className="block text-neutral-500 font-medium mb-1">Anotações da Sessão (Desenho, agulha, cicatriz etc.)</label>
              <textarea
                placeholder="Detalhes adicionais da sessão..."
                value={apptNotes}
                rows={3}
                onChange={(e) => setApptNotes(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:ring-1 focus:ring-neutral-700 outline-none text-neutral-800 font-medium"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-neutral-200 text-neutral-500 hover:bg-neutral-50 font-medium rounded-xl transition-all"
              >
                Voltar à Agenda
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-neutral-900 hover:bg-neutral-950 text-white font-medium rounded-xl transition-all"
              >
                Confirmar Compromisso
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-full">
              Dia {selectedDate.split('-').reverse().join('/')}
            </span>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-900 text-white rounded-xl text-xs font-semibold flex items-center gap-1"
              id="new-appt-trigger"
            >
              <Plus className="w-3.5 h-3.5" />
              Novo Agendamento
            </button>
          </div>

          {/* List Appointments for Selected Day */}
          {sortedDailyAppts.length === 0 ? (
            <div className="text-center py-12 bg-neutral-50 rounded-2xl border border-neutral-100/60" id="empty-day-placeholder">
              <CalendarDays className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-neutral-500">Sem compromissos nesta data.</p>
              <p className="text-xs text-neutral-400 mt-1">Crie um atendimento, curso ou evento para organizar seu dia!</p>
            </div>
          ) : (
            <div className="space-y-3" id="daily-appts-list">
              {sortedDailyAppts.map((appt) => {
                const client = clients.find((c) => c.id === appt.clientId);
                const isExpanded = expandedId === appt.id;
                const isEditingNotes = editingNotesId === appt.id;

                return (
                  <div
                    key={appt.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      appt.isCompleted
                        ? 'bg-neutral-50/50 border-neutral-200 opacity-80'
                        : appt.type === 'atendimento'
                        ? 'bg-white border-neutral-100 hover:border-neutral-200'
                        : appt.type === 'curso'
                        ? 'bg-indigo-50/30 border-indigo-100 hover:border-indigo-200/80'
                        : 'bg-emerald-50/30 border-emerald-100 hover:border-emerald-200/80'
                    }`}
                    id={`appt-card-${appt.id}`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleToggleCompleted(appt.id)}
                          className="text-neutral-400 hover:text-neutral-700 transition-colors"
                          title={appt.isCompleted ? 'Desmarcar como concluída' : 'Marcar como concluída'}
                        >
                          {appt.isCompleted ? (
                            <CheckCircle className="w-5 h-5 text-neutral-800" />
                          ) : (
                            <Circle className="w-5 h-5 text-neutral-300" />
                          )}
                        </button>

                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-bold text-neutral-800 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-neutral-500" />
                              {appt.time}
                            </span>
                            <span
                              className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-md ${
                                appt.type === 'atendimento'
                                  ? 'bg-neutral-100 text-neutral-800'
                                  : appt.type === 'curso'
                                  ? 'bg-indigo-100 text-indigo-700'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {appt.type === 'atendimento' ? 'Tatuagem' : appt.type}
                            </span>
                            {appt.type === 'atendimento' && (
                              <span className="font-mono text-[10px] font-bold text-amber-950 bg-amber-100 px-1.5 py-0.5 rounded-md border border-amber-200/50">
                                R$ {appt.price ?? 0}
                              </span>
                            )}
                          </div>

                          <h4 className={`font-semibold text-sm ${appt.isCompleted ? 'line-through text-neutral-500' : 'text-neutral-900'}`}>
                            {appt.clientName}
                          </h4>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            if (isExpanded) {
                              setExpandedId(null);
                              setEditingNotesId(null);
                            } else {
                              setExpandedId(appt.id);
                              setTempNotes(appt.notes);
                            }
                          }}
                          className="px-3 py-1.5 hover:bg-neutral-100 rounded-xl text-xs font-semibold text-neutral-600 transition-all border border-neutral-200"
                        >
                          {isExpanded ? 'Ocultar' : 'Detalhes/Notas'}
                        </button>
                      </div>
                    </div>

                    {/* Expandable session details (Campo de Notas) */}
                    {isExpanded && (
                      <div className="mt-4 pt-3 border-t border-neutral-100 space-y-3 text-xs animated-fade">
                        {client && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-neutral-600 bg-neutral-50 p-2.5 rounded-xl border border-neutral-100">
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-neutral-400" />
                              <span>WhatsApp: <strong className="text-neutral-700">{client.phone}</strong></span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Tag className="w-3.5 h-3.5 text-neutral-400" />
                              <span>Nasc: <strong className="text-neutral-700">{client.birthday}</strong></span>
                            </div>
                          </div>
                        )}

                        {appt.type === 'atendimento' && (
                          <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-100/80 flex items-center justify-between gap-4">
                            <span className="font-semibold text-neutral-700">Valor Cobrado na Sessão:</span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-neutral-400">R$</span>
                              <input
                                type="number"
                                min="0"
                                value={appt.price ?? 0}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value) || 0;
                                  const updated = appointments.map(a => a.id === appt.id ? { ...a, price: val } : a);
                                  onUpdateAppointments(updated);
                                }}
                                className="px-2.5 py-1 text-xs border border-neutral-200 bg-white font-mono font-bold text-neutral-800 rounded-lg focus:ring-1 focus:ring-neutral-750 outline-none w-24 shadow-xs"
                              />
                            </div>
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-neutral-700 flex items-center gap-1">
                              <Notebook className="w-3.5 h-3.5 text-neutral-400" />
                              Anotações Técnicas da Sessão
                            </span>
                            {!isEditingNotes && (
                              <button
                                onClick={() => {
                                  setEditingNotesId(appt.id);
                                  setTempNotes(appt.notes);
                                }}
                                className="text-[10px] text-neutral-500 hover:underline font-bold"
                              >
                                Editar Notas
                              </button>
                            )}
                          </div>

                          {isEditingNotes ? (
                            <div className="space-y-2">
                              <textarea
                                value={tempNotes}
                                onChange={(e) => setTempNotes(e.target.value)}
                                rows={4}
                                className="w-full p-2.5 border border-neutral-200 rounded-xl outline-none focus:ring-1 focus:ring-neutral-700 font-medium text-neutral-800 bg-neutral-50"
                                placeholder="Descreva os pigmentos, agulhas (RL/MG), cuidados observados ou especificações de cicatrização..."
                              />
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setEditingNotesId(null)}
                                  className="px-2.5 py-1 bg-white border border-neutral-200 hover:bg-neutral-50 rounded-lg text-[10px] font-semibold"
                                >
                                  Cancelar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveApptNotes(appt.id)}
                                  className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-900 text-white rounded-lg text-[10px] font-semibold"
                                >
                                  Salvar Nota
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-100 text-neutral-700 font-medium min-h-[50px] whitespace-pre-wrap leading-relaxed">
                              {appt.notes || 'Nenhuma anotação registrada para esta sessão ainda. Clique em Editar Notas para adicionar agulhas, pigmentos, etc.'}
                            </div>
                          )}
                        </div>

                        {/* Extra control info */}
                        <div className="flex items-center justify-between pt-1 text-[10px] text-neutral-400">
                          <span>Sessão vinculada UUID: {appt.id}</span>
                          <button
                            onClick={() => handleDeleteAppt(appt.id)}
                            className="text-red-500 hover:underline font-semibold"
                          >
                            Excluir Sessão
                          </button>
                        </div>
                      </div>
                    )}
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
