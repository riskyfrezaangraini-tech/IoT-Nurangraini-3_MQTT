/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Menu, User, RefreshCw, AlertCircle } from 'lucide-react';
import { MqttBrokerConfig } from '../types';

interface TopbarProps {
  onToggleSidebar: () => void;
  userEmail: string | null;
  brokers: MqttBrokerConfig[];
  onReconnectAll?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  onToggleSidebar,
  userEmail,
  brokers,
  onReconnectAll,
}) => {
  // Count connected brokers
  const connectedCount = brokers.filter(b => b.connected).length;
  const isAllConnected = connectedCount === brokers.length;
  const isPartiallyConnected = connectedCount > 0 && connectedCount < brokers.length;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-6 bg-slate-900/60 backdrop-blur-md border-b border-slate-800/80">
      <div className="flex items-center gap-3">
        {/* Mobile Toggle Button */}
        <button
          type="button"
          className="p-2 -ml-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden focus:outline-none"
          onClick={onToggleSidebar}
        >
          <Menu className="w-5.5 h-5.5" />
        </button>

        {/* Project Title */}
        <div className="flex flex-col">
          <h1 className="text-sm font-semibold text-slate-100 md:text-base tracking-tight truncate max-w-[180px] sm:max-w-[320px] md:max-w-none">
            Sistem IoT Multi-Broker
          </h1>
          <span className="hidden sm:inline-block text-[10px] font-mono text-slate-400">
            ESP32 DevKit • Suara & Sensor 3D
          </span>
        </div>
      </div>

      {/* Connection & Auth Actions */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Multi-Broker Hub Status Indicator */}
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
          <span className="relative flex h-2 w-2">
            {isAllConnected ? (
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            ) : isPartiallyConnected ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </>
            ) : (
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500 animate-pulse"></span>
            )}
          </span>

          {/* Sinks micro dots of each status */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 pr-1 border-r border-slate-800/50 mr-1 font-mono">
            <span>Broker:</span>
            {brokers.map((b) => (
              <span 
                key={b.name} 
                className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                  b.connected 
                    ? 'bg-emerald-500/10 text-emerald-400' 
                    : 'bg-rose-500/10 text-rose-400'
                }`}
                title={`${b.name}: ${b.connected ? 'Koneksi Sukses' : 'Belum Terhubung'}`}
              >
                {b.name.split(' ')[0]}
              </span>
            ))}
          </div>

          <span className="text-[11px] font-semibold text-slate-300 font-mono">
            {connectedCount}/{brokers.length} Online
          </span>

          {onReconnectAll && (
            <button
              type="button"
              className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
              onClick={onReconnectAll}
              title="Koneksikan Ulang Semua Broker"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* User Info Micro card */}
        <div className="hidden sm:flex items-center gap-2 text-xs">
          <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-slate-300" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-[9px] text-slate-500 uppercase font-mono">Aktif</span>
            <span className="text-slate-300 font-medium truncate max-w-[120px]" title={userEmail || ''}>
              {userEmail ? userEmail.split('@')[0] : 'Guest'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
