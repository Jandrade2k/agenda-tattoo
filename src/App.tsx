/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  CalendarDays,
  Bell,
  Package,
  Palette,
  Settings,
  Shield,
  Key,
  Database,
  Smartphone,
  LogOut,
  Sparkles,
  RefreshCw,
  TrendingDown,
  Info,
  DollarSign
} from 'lucide-react';

import { AppState, Client, Appointment, StockItem, DrawingTask } from './types';
import { initialAppState, cleanAppState } from './utils/dummyData';
import { encryptData } from './utils/crypto';

// Subcomponents
import PinLock from './components/PinLock';
import CalendarView from './components/CalendarView';
import AlertCenter from './components/AlertCenter';
import StockManager from './components/StockManager';
import DrawingBoard from './components/DrawingBoard';
import FinanceDashboard from './components/FinanceDashboard';

export default function App() {
  const [decryptedState, setDecryptedState] = useState<AppState | null>(null);
  const masterPasswordRef = useRef<string>(''); // Kept safely in ref, never exposed or outputted
  const [activeTab, setActiveTab] = useState<'agenda' | 'notifications' | 'inventory' | 'drawings' | 'finance' | 'settings'>('agenda');
  const [currentDate] = useState(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  const [encryptionStatus, setEncryptionStatus] = useState<string>('Seguro & Otimizado');
  const [copiedBackup, setCopiedBackup] = useState(false);

  // Auto-backup file upload helper
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state helper that locks any change within our military-grade AES-GCM layer
  const updateStateAndEncryptSync = async (newState: AppState) => {
    setDecryptedState(newState);

    if (!masterPasswordRef.current) return;
    try {
      setEncryptionStatus('Criptografando...');
      const stringified = JSON.stringify(newState);
      const freshlyCrypted = await encryptData(stringified, masterPasswordRef.current);
      localStorage.setItem('encrypted_tattoo_db', freshlyCrypted);
      
      // Update validation token to match as well
      const verificationToken = await encryptData('VERIFIED', masterPasswordRef.current);
      localStorage.setItem('tattoo_db_verification', verificationToken);

      setEncryptionStatus('Cofre Salvo e Seguro');
    } catch (err) {
      console.error('Failed to sync changes securely:', err);
      setEncryptionStatus('Erro ao Salvar!');
    }
  };

  const handleUnlockSuccess = (loadedState: AppState, passwordVerified: string) => {
    masterPasswordRef.current = passwordVerified;
    setDecryptedState(loadedState);
  };

  const handleLogout = () => {
    if (confirm('Deseja fechar o cofre por segurança? Será necessário digitar a senha mestre para abri-lo novamente.')) {
      masterPasswordRef.current = '';
      setDecryptedState(null);
    }
  };

  const handleFactoryReset = () => {
    if (confirm('ATENÇÃO: Isso apagará TODOS os clientes, agendas, desenhos e controle de estoque permanentemente do navegador. Deseja continuar?')) {
      localStorage.removeItem('encrypted_tattoo_db');
      localStorage.removeItem('tattoo_db_verification');
      masterPasswordRef.current = '';
      setDecryptedState(null);
      window.location.reload();
    }
  };

  const handleCleanDatabase = async () => {
    if (confirm('Deseja realmente limpar todos os clientes, agendamentos e desenhos para iniciar um teste do zero? (O catálogo de estoque e as configurações de kits serão mantidos com valores padrões para facilitar seus testes).')) {
      await updateStateAndEncryptSync(cleanAppState);
      alert('Sua base de dados foi limpa e reconfigurada para testes do zero com sucesso!');
    }
  };

  // Export encrypted backup
  const handleExportBackup = () => {
    const encryptedDataString = localStorage.getItem('encrypted_tattoo_db');
    const verification = localStorage.getItem('tattoo_db_verification');
    if (!encryptedDataString || !verification) {
      alert('Nenhum dado para exportar ainda!');
      return;
    }

    const backupObj = {
      vault: encryptedDataString,
      verify: verification
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `estudio_tattoo_backup_${new Date().toISOString().substring(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import secure encrypted backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const files = e.target.files;
    if (!files || files.length === 0) return;

    fileReader.readAsText(files[0], "UTF-8");
    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.vault && parsed.verify) {
          localStorage.setItem('encrypted_tattoo_db', parsed.vault);
          localStorage.setItem('tattoo_db_verification', parsed.verify);
          alert('Cofre importado com sucesso! Use sua senha original correspondente para desbloquear.');
          window.location.reload();
        } else {
          alert('Formato de backup inválido. Não foi possível carregar.');
        }
      } catch (err) {
        alert('Erro ao processar arquivo de backup.');
      }
    };
  };

  // If locked, present the gorgeous setup/verification dial
  if (!decryptedState) {
    return <PinLock onUnlockSuccess={handleUnlockSuccess} />;
  }

  // Count pending items for notifications badge
  const countPendingAlerts = (): number => {
    let count = 0;
    const parseDate = (dStr: string) => new Date(dStr + 'T00:00:00');
    const baseDate = parseDate(currentDate);

    // 5-day healing follow ups
    decryptedState.appointments.forEach((appt) => {
      if (appt.type === 'atendimento' && appt.isCompleted) {
        const apptDate = parseDate(appt.date);
        const diffDays = Math.round((baseDate.getTime() - apptDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 5) count++;
      }
    });

    // Aftercare end-of-day
    decryptedState.appointments.forEach((appt) => {
      if (appt.type === 'atendimento' && appt.date === currentDate) count++;
    });

    // Birthdays
    const todayMMDD = currentDate.substring(5);
    decryptedState.clients.forEach((c) => {
      if (c.birthday && c.birthday.substring(5) === todayMMDD) count++;
    });

    return count;
  };

  const pendingAlertsCount = countPendingAlerts();

  // Stock critical count
  const criticalStockCount = decryptedState.stockItems.filter(item => item.currentQty <= item.minThreshold).length;

  return (
    <div className="min-h-screen bg-neutral-100 font-sans text-neutral-800 flex flex-col items-center py-0 md:py-6 px-0 md:px-4" id="app-workspace">
      
      {/* Premium Workspace framed container mimicking layout constraints */}
      <div className="w-full max-w-4xl bg-white md:rounded-3xl shadow-xl border border-neutral-200/60 overflow-hidden flex flex-col h-screen md:h-[90vh]" id="app-enclosure">
        
        {/* Top Header Navigation Panel */}
        <header className="px-5 py-4 bg-neutral-900 text-white flex items-center justify-between border-b border-neutral-800 flex-shrink-0" id="studio-header">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-neutral-950" />
            </div>
            <div>
              <h1 className="font-display font-bold text-sm tracking-wide text-neutral-100">ESTÚDIO DE TATUAGEM</h1>
              <div className="flex items-center gap-1.5 mt-0.5" id="security-badge">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                <span className="text-[10px] text-neutral-400 font-medium">Bando Criptografado Offline (AES)</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-[10px] text-neutral-400 font-semibold uppercase">Situação</span>
              <span className="text-[11px] text-emerald-400 font-bold">{encryptionStatus}</span>
            </div>

            {/* Device date widget */}
            <div className="bg-neutral-800 px-2.5 py-1 rounded-lg text-[11px] font-bold font-mono text-amber-400 border border-neutral-700/80">
              Hoje: {currentDate.split('-').reverse().join('/')}
            </div>

            <button
              onClick={handleLogout}
              className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-xl transition-all"
              title="Fechar Cofre Seguro"
              id="logout-lock-trigger"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Global Informative Alert bar */}
        <div className="bg-neutral-50 border-b border-neutral-200/50 px-5 py-1.5 flex items-center justify-between text-xs text-neutral-500 flex-shrink-0" id="info-alert-strip">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-neutral-400" />
            <span>Todos os dados são salvos localmente e criptografados antes de serem gravados no navegador.</span>
          </div>
          {criticalStockCount > 0 && (
            <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-800 font-semibold rounded-md text-[10px]">
              <TrendingDown className="w-3 h-3" />
              {criticalStockCount} itens com estoque baixo
            </span>
          )}
        </div>

        {/* Main Application Segment with custom scrollable and responsive viewports */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-neutral-50/50" id="tab-content-renderer">
          {activeTab === 'agenda' && (
            <CalendarView
              appointments={decryptedState.appointments}
              clients={decryptedState.clients}
              stockItems={decryptedState.stockItems}
              currentDateStr={currentDate}
              kitSettings={decryptedState.kitSettings}
              customKits={decryptedState.customKits}
              onUpdateAppointments={(updatedAppts) => updateStateAndEncryptSync({ ...decryptedState, appointments: updatedAppts })}
              onUpdateStock={(updatedStock) => updateStateAndEncryptSync({ ...decryptedState, stockItems: updatedStock })}
              onAddClient={(newClient) => updateStateAndEncryptSync({ ...decryptedState, clients: [...decryptedState.clients, newClient] })}
            />
          )}

          {activeTab === 'notifications' && (
            <AlertCenter
              clients={decryptedState.clients}
              appointments={decryptedState.appointments}
              currentDateStr={currentDate}
            />
          )}

          {activeTab === 'inventory' && (
            <StockManager
              stockItems={decryptedState.stockItems}
              kitSettings={decryptedState.kitSettings}
              customKits={decryptedState.customKits}
              onUpdateStock={(updatedStock) => updateStateAndEncryptSync({ ...decryptedState, stockItems: updatedStock })}
              onUpdateKitSettings={(updatedKit) => updateStateAndEncryptSync({ ...decryptedState, kitSettings: updatedKit })}
              onUpdateCustomKits={(updatedKits) => updateStateAndEncryptSync({ ...decryptedState, customKits: updatedKits })}
            />
          )}

          {activeTab === 'drawings' && (
            <DrawingBoard
              drawingTasks={decryptedState.drawingTasks}
              clients={decryptedState.clients}
              currentDateStr={currentDate}
              onUpdateDrawings={(updatedDrawings) => updateStateAndEncryptSync({ ...decryptedState, drawingTasks: updatedDrawings })}
            />
          )}

          {activeTab === 'finance' && (
            <FinanceDashboard
              appointments={decryptedState.appointments}
              stockItems={decryptedState.stockItems}
              kitSettings={decryptedState.kitSettings}
              customKits={decryptedState.customKits}
            />
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-2xl mx-auto animated-fade" id="settings-pannel">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-1.5">
                  <Settings className="w-5 h-5 text-neutral-700" />
                  Painel de Ajustes e Segurança
                </h2>
                <p className="text-xs text-neutral-400">Gerencie a criptografia ponta a ponta e exporte cópias do cofre.</p>
              </div>

              {/* Security Center Widget */}
              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-1 border-b border-neutral-100">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-semibold text-neutral-800 text-sm">Controle de Segurança Local</h3>
                </div>

                <div className="text-xs text-neutral-600 space-y-3 leading-relaxed">
                  <p>
                    Seus dados pessoais, históricos de clientes, especificações de sessões e desenhos são cifrados no navegador com algoritmo simétrico avançado <strong>AES-GCM de 256 bits</strong> emparelhado com derivação de chave <strong>PBKDF2</strong>.
                  </p>
                  <p className="font-medium text-amber-800">
                    Nenhum dado é enviado para servidores web externos. O aplicativo funciona de maneira 100% autônoma e offline.
                  </p>
                </div>

                {/* Horário do Dispositivo Ativo */}
                <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-700">Relógio do Dispositivo:</span>
                    <span className="px-2.5 py-1 bg-amber-100 text-amber-950 font-mono text-[11px] font-black rounded-lg border border-amber-200/50 font-sans">
                      {currentDate.split('-').reverse().join('/')}
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 leading-normal font-sans">
                    O aplicativo utiliza a data e fuso-horário locais configurados em seu smartphone ou computador para disparar alertas e programar atendimentos.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                  <button
                    onClick={handleExportBackup}
                    className="py-2.5 px-4 bg-neutral-800 hover:bg-neutral-900 text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-xs"
                  >
                    <Database className="w-4 h-4 text-neutral-300" />
                    Exportar Backup Criptografado
                  </button>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="py-2.5 px-4 border border-neutral-200 hover:bg-neutral-50 text-neutral-700 font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all"
                  >
                    <RefreshCw className="w-4 h-4 text-neutral-500" />
                    Restaurar do Arquivo
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImportBackup}
                    accept=".json"
                    className="hidden"
                  />
                </div>
              </div>

              {/* Studio Settings & Factory Reset */}
              <div className="p-5 bg-red-50/50 rounded-2xl border border-red-100 shadow-xs space-y-3">
                <h3 className="font-semibold text-red-900 text-sm">Área Crítica</h3>
                <p className="text-xs text-red-700 leading-relaxed">
                  Utilize estas ferramentas para limpar a base de dados local no caso de querer reiniciar e testar do zero.
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-xs">
                  <button
                    onClick={handleCleanDatabase}
                    className="py-2 px-3.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition-all w-fit shadow-2xs"
                  >
                    Iniciar com Base Limpa (Somente Clientes/Agenda)
                  </button>
                  <button
                    onClick={handleFactoryReset}
                    className="py-2 px-3.5 bg-red-650 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition-all w-fit"
                  >
                    Excluir Tudo (Reset Geral do Cofre)
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Persistence Bottom Tab Navigation Mobile-first bar */}
        <footer className="bg-white border-t border-neutral-200/80 px-4 py-2.5 flex items-center justify-between flex-shrink-0" id="studio-navigator">
          <button
            onClick={() => setActiveTab('agenda')}
            className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all ${
              activeTab === 'agenda' ? 'text-neutral-900 scale-105' : 'text-neutral-400 hover:text-neutral-600'
            }`}
            id="tab-agenda"
          >
            <CalendarDays className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-1">Agenda</span>
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all relative ${
              activeTab === 'notifications' ? 'text-neutral-900 scale-105' : 'text-neutral-400 hover:text-neutral-600'
            }`}
            id="tab-alerts"
          >
            {pendingAlertsCount > 0 && (
              <span className="absolute top-0 right-1/4 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-xs">
                {pendingAlertsCount}
              </span>
            )}
            <Bell className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-1">Avisos</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all relative ${
              activeTab === 'inventory' ? 'text-neutral-900 scale-105' : 'text-neutral-400 hover:text-neutral-600'
            }`}
            id="tab-stock"
          >
            {criticalStockCount > 0 && (
              <span className="absolute top-0 right-1/4 w-2 h-2 bg-amber-500 rounded-full flex items-center justify-center shadow-xs animate-pulse" />
            )}
            <Package className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-1">Estoque</span>
          </button>

          <button
            onClick={() => setActiveTab('drawings')}
            className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all ${
              activeTab === 'drawings' ? 'text-neutral-900 scale-105' : 'text-neutral-400 hover:text-neutral-600'
            }`}
            id="tab-drawings"
          >
            <Palette className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-1">Desenhos</span>
          </button>

          <button
            onClick={() => setActiveTab('finance')}
            className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all ${
              activeTab === 'finance' ? 'text-neutral-900 scale-105' : 'text-neutral-400 hover:text-neutral-600'
            }`}
            id="tab-finance"
          >
            <DollarSign className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-1">Finanças</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all ${
              activeTab === 'settings' ? 'text-neutral-900 scale-105' : 'text-neutral-400 hover:text-neutral-600'
            }`}
            id="tab-settings"
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-1">Ajustes</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
