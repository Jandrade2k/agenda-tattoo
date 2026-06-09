/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bell, MessageSquare, Calendar, Gift, HeartHandshake, Check, Share2 } from 'lucide-react';
import { Client, Appointment } from '../types';

interface AlertCenterProps {
  clients: Client[];
  appointments: Appointment[];
  currentDateStr: string; // YYYY-MM-DD
}

interface GeneratedAlert {
  id: string;
  type: 'healing' | 'aftercare' | 'birthday';
  title: string;
  description: string;
  clientName: string;
  phone: string;
  templateMessage: string;
}

export default function AlertCenter({ clients, appointments, currentDateStr }: AlertCenterProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Helper to format date relative to current
  const parseDate = (dStr: string) => new Date(dStr + 'T00:00:00');
  const today = parseDate(currentDateStr);

  const getAlerts = (): GeneratedAlert[] => {
    const list: GeneratedAlert[] = [];

    // 1. Healing Alerts (5 days after tattoo session)
    // Find appointments that are COMPLETED, type === 'atendimento' and happened exactly 5 days ago
    appointments.forEach((appt) => {
      if (appt.type === 'atendimento' && appt.isCompleted) {
        const apptDate = parseDate(appt.date);
        const diffTime = today.getTime() - apptDate.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 5) {
          const client = clients.find((c) => c.id === appt.clientId);
          if (client) {
            const cleanPhone = client.phone.replace(/\D/g, '');
            const message = `Olá ${client.name}! Faz 5 dias que fizemos sua tatuagem. Passando para saber de você: como está a cicatrização dela? Está cuidando certinho? Se puder, me manda uma foto pra eu acompanhar! Abraço!`;
            list.push({
              id: `healing-${appt.id}`,
              type: 'healing',
              title: 'Acompanhar Cicatrização (5 dias)',
              description: `Sessão feita em ${appt.date}. Perguntar como está a tattoo.`,
              clientName: client.name,
              phone: cleanPhone,
              templateMessage: message
            });
          }
        }
      }
    });

    // 2. Aftercare Alerts (same day of the tattoo - end of the day)
    // Find appointments on the current date that are scheduled today
    appointments.forEach((appt) => {
      if (appt.type === 'atendimento' && appt.date === currentDateStr) {
        const client = clients.find((c) => c.id === appt.clientId);
        if (client) {
          const cleanPhone = client.phone.replace(/\D/g, '');
          const message = `Olá ${client.name}! Muito obrigado pela confiança hoje! Para garantir que sua tattoo cicatrize perfeita, lembre dos cuidados fundamentais:\n\n1. Use a pomada cicatrizante 3x ao dia (camada bem fina).\n2. Evite sol, piscina, praia e sauna por 15 dias.\n3. Não coce e não arranque casquinhas.\n4. Evite alimentos muito gordurosos nesta primeira semana.\n\nQualquer dúvida estou à disposição!`;
          list.push({
            id: `aftercare-${appt.id}`,
            type: 'aftercare',
            title: 'Enviar Cuidados Pós-Tatuagem',
            description: `Sessão hoje às ${appt.time}. Enviar instruções de cuidados para fechar o dia.`,
            clientName: client.name,
            phone: cleanPhone,
            templateMessage: message
          });
        }
      }
    });

    // 3. Birthdays of Clients
    // Check if the client's birthday is today (MM-DD matches today's MM-DD)
    const todayMMDD = currentDateStr.substring(5); // MM-DD
    clients.forEach((client) => {
      if (client.birthday && client.birthday.substring(5) === todayMMDD) {
        const cleanPhone = client.phone.replace(/\D/g, '');
        const message = `Parabéns, ${client.name}! 🎉 Desejo um feliz aniversário, muita paz, saúde e, claro, muitas novas tatuagens! Obrigado por fazer parte da minha história artística. Para comemorar, tenho um cupom especial de aniversário para você na sua próxima sessão. Aproveite muito o seu dia!`;
        list.push({
          id: `bday-${client.id}`,
          type: 'birthday',
          title: 'Aniversário do Cliente',
          description: `Hoje é o dia de nascimento de ${client.name}! Envie um cupom especial de parabéns.`,
          clientName: client.name,
          phone: cleanPhone,
          templateMessage: message
        });
      }
    });

    return list;
  };

  const alerts = getAlerts();

  const handleSendWhatsApp = (alert: GeneratedAlert) => {
    const formattedPhone = alert.phone.startsWith('55') ? alert.phone : `55${alert.phone}`;
    const url = `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(alert.templateMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const copyToClipboard = (alert: GeneratedAlert) => {
    navigator.clipboard.writeText(alert.templateMessage);
    setCopiedId(alert.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4" id="alert-center-container">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-neutral-800" id="alert-center-title">
          Central de Avisos e Pushs
        </h2>
        <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-amber-50 text-amber-700 font-medium rounded-full" id="alerts-count-badge">
          <Bell className="w-3.5 h-3.5" />
          {alerts.length} pendentes hoje
        </span>
      </div>

      {alerts.length === 0 ? (
        <div className="text-center py-10 bg-neutral-50 rounded-2xl border border-neutral-100" id="no-alerts-view">
          <Bell className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
          <p className="text-sm text-neutral-500 font-medium">Nenhum aviso importante pendente para hoje!</p>
          <p className="text-xs text-neutral-400 mt-1">
            Os alertas de cicatrização (5 dias), pós-tattoo (mesmo dia) e aniversários aparecerão aqui automaticamente.
          </p>
        </div>
      ) : (
        <div className="space-y-3" id="alerts-list">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="p-4 bg-white rounded-2xl border border-neutral-100 shadow-sm hover:border-neutral-200 transition-all flex flex-col md:flex-row md:items-start justify-between gap-4"
              id={`alert-card-${alert.id}`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2.5 rounded-xl ${
                    alert.type === 'healing'
                      ? 'bg-blue-50 text-blue-600'
                      : alert.type === 'aftercare'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-rose-50 text-rose-600'
                  }`}
                  id={`alert-icon-${alert.id}`}
                >
                  {alert.type === 'healing' && <HeartHandshake className="w-5 h-5" />}
                  {alert.type === 'aftercare' && <MessageSquare className="w-5 h-5" />}
                  {alert.type === 'birthday' && <Gift className="w-5 h-5" />}
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-neutral-900 text-sm leading-tight">{alert.title}</h3>
                  <p className="text-xs text-neutral-500">{alert.description}</p>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded-md mt-1">
                    Cliente: {alert.clientName}
                  </div>
                  <div className="mt-2.5 p-2 bg-neutral-50 rounded-lg border border-neutral-100 max-w-lg">
                    <p className="text-xs text-neutral-600 italic whitespace-pre-wrap font-mono line-clamp-3">
                      "{alert.templateMessage}"
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex sm:flex-col gap-2 min-w-[140px] items-stretch justify-end mt-2 md:mt-0" id={`alert-actions-${alert.id}`}>
                <button
                  onClick={() => handleSendWhatsApp(alert)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-xs shadow-sm shadow-emerald-100 transition-all"
                  id={`wtsp-btn-${alert.id}`}
                >
                  <Share2 className="w-3.5 h-3.5" />
                  WhatsApp
                </button>
                <button
                  onClick={() => copyToClipboard(alert)}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 border font-medium rounded-xl text-xs transition-all ${
                    copiedId === alert.id
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                  }`}
                  id={`copy-btn-${alert.id}`}
                >
                  {copiedId === alert.id ? <Check className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
                  {copiedId === alert.id ? 'Copiado!' : 'Copiar Texto'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
