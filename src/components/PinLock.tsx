/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, Lock, Unlock, Key, Fingerprint, RefreshCw, AlertCircle } from 'lucide-react';
import { encryptData, decryptData } from '../utils/crypto';
import { initialAppState, cleanAppState } from '../utils/dummyData';

interface PinLockProps {
  onUnlockSuccess: (decryptedState: any, verifiedPassword: string) => void;
}

export default function PinLock({ onUnlockSuccess }: PinLockProps) {
  const [isInitialized, setIsInitialized] = useState(() => {
    return !!localStorage.getItem('encrypted_tattoo_db');
  });

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [populateDemo, setPopulateDemo] = useState(false); // Disabled by default for direct testing or enabled, let's allow choice!
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Initializing the encrypted volume for the very first time
  const handleSetupPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 4) {
      setErrorMsg('A senha precisa ter pelo menos 4 caracteres para melhor segurança.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('As senhas digitadas não batem.');
      return;
    }

    setLoading(true);
    try {
      const selectedState = populateDemo ? initialAppState : cleanAppState;
      // 1. Convert initial seed dummy data to JSON string
      const plainTextState = JSON.stringify(selectedState);

      // 2. Encrypt with our custom high-security AES-GCM
      const encryptedState = await encryptData(plainTextState, password);

      // 3. Create a verification string "VERIFIED" encrypted so we can test the password later
      const verificationToken = await encryptData('VERIFIED', password);

      // 4. Persist completely offline
      localStorage.setItem('encrypted_tattoo_db', encryptedState);
      localStorage.setItem('tattoo_db_verification', verificationToken);

      // 5. Successful Unlock
      onUnlockSuccess(selectedState, password);
    } catch (err: any) {
      setErrorMsg(err.message || 'Falha ao gerar o volume criptografado local.');
    } finally {
      setLoading(false);
    }
  };

  // Unlocking existing volume with correct password
  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!password) {
      setErrorMsg('Insira sua senha mestre.');
      return;
    }

    setLoading(true);
    try {
      const encryptedState = localStorage.getItem('encrypted_tattoo_db');
      const verificationToken = localStorage.getItem('tattoo_db_verification');

      if (!encryptedState || !verificationToken) {
        setErrorMsg('Nenhum cofre criptografado encontrado. Reiniciando...');
        setIsInitialized(false);
        setLoading(false);
        return;
      }

      // Test key by decrypting the verification token. Quick and robust!
      const testDecryption = await decryptData(verificationToken, password);
      
      if (testDecryption !== 'VERIFIED') {
        throw new Error('Senha incorreta.');
      }

      // Decrypt full state
      const decryptedStateJSON = await decryptData(encryptedState, password);
      const decryptedState = JSON.parse(decryptedStateJSON);

      // Unlock Dashboard
      onUnlockSuccess(decryptedState, password);
    } catch (err: any) {
      setErrorMsg('Acesso Negado: Senha incorreta ou dados corrompidos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-4 relative overflow-hidden" id="pinlock-container">
      {/* Abstract elegant dark radial glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 bg-neutral-900 rounded-full blur-3xl opacity-60 pointer-events-none" />

      <div className="w-full max-w-sm bg-neutral-900/80 border border-neutral-800 backdrop-blur-md rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative z-10" id="login-form-box">
        <div className="text-center space-y-2">
          {/* Glowing biological or mechanical lock indicator */}
          <div className="mx-auto w-12 h-12 bg-neutral-800/80 rounded-2xl flex items-center justify-center border border-neutral-700/50 shadow-inner group">
            {isInitialized ? (
              <Lock className="w-6 h-6 text-amber-500 animate-pulse" />
            ) : (
              <Key className="w-6 h-6 text-emerald-400" />
            )}
          </div>
          
          <h1 className="text-xl font-bold tracking-tight text-white font-sans">
            {isInitialized ? 'Estúdio Digital Criptografado' : 'Configurar Chave Segura'}
          </h1>
          <p className="text-xs text-neutral-400 font-medium">
            {isInitialized 
              ? 'Insira a chave para descriptografar seus dados de agenda e estoque.' 
              : 'Defina uma senha única para proteger 100% de seus dados localmente.'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-red-950/40 border border-red-900/50 rounded-xl text-xs text-red-300 flex items-start gap-2 animate-bounce">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {isInitialized ? (
          /* ================= UNLOCK FORM ================= */
          <form onSubmit={handleUnlock} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">Senha Mestre Offline</label>
              <input
                type="password"
                required
                disabled={loading}
                placeholder="Insira sua senha mestre"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-950/80 border border-neutral-800 rounded-2xl text-white font-semibold font-mono text-center text-sm outline-none focus:border-amber-500/50 transition-all placeholder:text-neutral-600 focus:ring-1 focus:ring-amber-500/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-bold rounded-2xl transition-all flex items-center justify-center gap-2 text-xs shadow-md active:scale-95 duration-100"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-neutral-900" />
              ) : (
                <>
                  <Unlock className="w-4 h-4 text-neutral-900" />
                  Descriptografar Acesso
                </>
              )}
            </button>

            <div className="pt-2 text-center">
              <div className="inline-flex items-center gap-1.5 text-[10px] text-neutral-500 bg-neutral-950/50 px-2.5 py-1 rounded-full border border-neutral-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Criptografia Ponta-a-Ponta Ativada (AES-GCM)</span>
              </div>
            </div>
          </form>
        ) : (
          /* ================= INITIAL SETUP FORM ================= */
          <form onSubmit={handleSetupPassword} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">Nova Senha de Criptografia</label>
              <input
                type="password"
                required
                disabled={loading}
                placeholder="Mínimo 4 caracteres (Ex: 1234, tattoo, etc)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-950/80 border border-neutral-800 rounded-2xl text-white font-semibold font-mono text-center text-sm outline-none focus:border-emerald-500/50 transition-all placeholder:text-neutral-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">Confirme a Senha</label>
              <input
                type="password"
                required
                disabled={loading}
                placeholder="Repita a nova senha para confirmação"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-950/80 border border-neutral-800 rounded-2xl text-white font-semibold font-mono text-center text-sm outline-none focus:border-emerald-500/50 transition-all placeholder:text-neutral-700"
              />
            </div>

            <div className="flex items-center gap-2 py-1 text-left">
              <input
                type="checkbox"
                id="populateDemo"
                checked={populateDemo}
                onChange={(e) => setPopulateDemo(e.target.checked)}
                className="accent-emerald-500 rounded cursor-pointer w-4 h-4"
              />
              <label htmlFor="populateDemo" className="text-neutral-400 font-medium text-[11px] cursor-pointer select-none leading-snug">
                Preencher com dados demonstrativos de testes (módulos preenchidos)
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 text-xs shadow-lg shadow-emerald-950/20 active:scale-95 duration-100"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-white" />
                  Iniciar Banco Criptografado
                </>
              )}
            </button>

            <div className="p-3 bg-neutral-950/50 rounded-2xl border border-neutral-800/80 text-[10px] text-neutral-500 leading-relaxed text-center">
              ⚠️ Não perca esta senha! Por ser 100% offline e criptografada, não há como recuperar a senha se você esquecer.
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
