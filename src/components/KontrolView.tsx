/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Cpu, 
  Power, 
  Zap, 
  Layers, 
  Grid, 
  Clock, 
  Play, 
  AlertCircle 
} from 'lucide-react';
import { RelayState, MqttBrokerConfig } from '../types';

interface KontrolViewProps {
  relays: RelayState[];
  brokers: MqttBrokerConfig[];
  onTriggerRelay: (relayId: number, status: 'ON' | 'OFF') => void;
  onTriggerAllRelays: (status: 'ON' | 'OFF') => void;
  onTriggerVariation: (variationType: 'VARIASI1' | 'VARIASI2') => void;
}

export const KontrolView: React.FC<KontrolViewProps> = ({
  relays,
  brokers,
  onTriggerRelay,
  onTriggerAllRelays,
  onTriggerVariation,
}) => {
  const [runningLocalAnim, setRunningLocalAnim] = useState<string | null>(null);

  // Trigger variation block
  const handleVariationClick = (variation: 'VARIASI1' | 'VARIASI2') => {
    onTriggerVariation(variation);
    
    // Simulate frontend visual feedback for active action runs
    setRunningLocalAnim(variation);
    setTimeout(() => {
      setRunningLocalAnim(null);
    }, 4000); // 4 seconds visual feedback
  };

  const currentConnectedBrokers = brokers.filter(b => b.connected);

  return (
    <div className="space-y-6 font-sans">
      
      {/* Upper info panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80">
        <div>
          <h2 className="text-base font-semibold text-white">Panel Saklar & Aktuator (4 Relay)</h2>
          <p className="text-xs text-slate-400 mt-1">
            Kirim sinyal biner ON / OFF langsung ke mikrokontroler ESP32. Perintah dipublikasikan secara serempak ke 3 broker MQTT.
          </p>
        </div>

        {/* Action summaries */}
        <div className="flex gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => onTriggerAllRelays('ON')}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-slate-950 font-semibold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <Power className="w-3.5 h-3.5 fill-current" />
            Nyalakan Semua
          </button>
          
          <button
            type="button"
            onClick={() => onTriggerAllRelays('OFF')}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-rose-400 font-semibold text-xs border border-slate-700 rounded-xl transition-all cursor-pointer"
          >
            <Power className="w-3.5 h-3.5" />
            Matikan Semua
          </button>
        </div>
      </div>

      {/* Grid of 4 Relay cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {relays.map((relay) => {
          const isOn = relay.status === 'ON';
          
          return (
            <div 
              key={relay.id}
              className={`relative border rounded-2xl p-5 backdrop-blur-sm transition-all duration-300 flex flex-col justify-between h-[210px] ${
                isOn 
                  ? 'bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/30 shadow-lg shadow-emerald-500/5' 
                  : 'bg-slate-900/30 hover:bg-slate-900/40 border-slate-800/80'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Grup Aktuator</span>
                  <h3 className="text-sm font-semibold text-white">Relay {relay.id}</h3>
                  <span className="text-[10px] font-mono text-slate-400 block truncate" title={`topic: .../relay/${relay.id}/set`}>
                    relay/{relay.id}/set
                  </span>
                </div>

                {/* Status Indicator circle light */}
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg border ${
                  isOn 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-rose-500/5 text-rose-400 border-rose-500/10'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isOn ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                  {isOn ? 'NYALA (ON)' : 'MATI (OFF)'}
                </span>
              </div>

              {/* Glowing decorative effect when ON */}
              {isOn && (
                <div className="absolute inset-x-0 bottom-16 h-10 bg-gradient-to-t from-emerald-500/10 to-transparent blur-md pointer-events-none" />
              )}

              {/* Action ON / OFF double switch button */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onTriggerRelay(relay.id, 'ON')}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                    isOn
                      ? 'bg-emerald-500 text-slate-950 border-transparent shadow shadow-emerald-500/30'
                      : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  Saklar ON
                </button>
                
                <button
                  type="button"
                  onClick={() => onTriggerRelay(relay.id, 'OFF')}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                    !isOn
                      ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                      : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-rose-550 hover:bg-rose-500/5'
                  }`}
                >
                  Saklar OFF
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Microcontroller macro configurations & variations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        
        {/* Sequence Variation 1 & 2 */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-sm space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-200">Mode Variasi Animasi ESP32</h3>
          </div>
          <p className="text-xs text-slate-400">
            Jalankan skrip aksi makro bernomor yang didefinisikan secara internal di ESP32 firmware.
          </p>

          <div className="space-y-3 pt-1">
            {/* Variasi 1 card */}
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="max-w-[80%]">
                <span className="text-[10px] font-mono text-indigo-400 uppercase font-semibold block">Variasi 1</span>
                <span className="text-xs text-slate-200 font-semibold">Running Sequential Wave</span>
                <p className="text-[10px] text-slate-400 mt-0.5">Relay menyala bergantian kiri ke kanan (R1 → R2 → R3 → R4) secara intermiten.</p>
              </div>

              <button
                type="button"
                onClick={() => handleVariationClick('VARIASI1')}
                className={`w-full sm:w-auto px-4 py-2 text-xs font-bold font-mono rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  runningLocalAnim === 'VARIASI1'
                    ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-505/30 animate-pulse'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-slate-950 shadow shadow-indigo-600/10'
                }`}
              >
                <Play className="w-3 h-3 fill-current" />
                {runningLocalAnim === 'VARIASI1' ? 'Running' : 'Run V1'}
              </button>
            </div>

            {/* Variasi 2 card */}
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="max-w-[80%]">
                <span className="text-[10px] font-mono text-rose-400 uppercase font-semibold block">Variasi 2</span>
                <span className="text-xs text-slate-200 font-semibold">Strobe Flickering Flash</span>
                <p className="text-[10px] text-slate-400 mt-0.5">Semua relay berkedip serentak dengan pulsa berkecepatan tinggi secara bersamaan.</p>
              </div>

              <button
                type="button"
                onClick={() => handleVariationClick('VARIASI2')}
                className={`w-full sm:w-auto px-4 py-2 text-xs font-bold font-mono rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  runningLocalAnim === 'VARIASI2'
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-505/30 animate-pulse'
                    : 'bg-rose-600 hover:bg-rose-500 text-slate-950 shadow shadow-rose-600/10'
                }`}
              >
                <Play className="w-3 h-3 fill-current" />
                {runningLocalAnim === 'VARIASI2' ? 'Running' : 'Run V2'}
              </button>
            </div>
          </div>
        </div>

        {/* MQTT Connection validation warnings */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm font-semibold text-slate-200">Konektivitas Broker Aktif</h3>
            </div>
            
            <p className="text-xs text-slate-400">
              Setiap kali saklar relay ditekan di dashboard ini, instruksi akan langsung dipublikasikan serempak di ketiga broker MQTT berikut:
            </p>

            <div className="space-y-2">
              {brokers.map((broker) => (
                <div key={broker.name} className="flex justify-between items-center text-xs p-2 rounded-lg bg-slate-950/40 border border-slate-850 font-mono">
                  <span className="text-slate-300 font-medium">{broker.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                    broker.connected 
                      ? 'bg-emerald-500/10 text-emerald-400' 
                      : 'bg-rose-500/10 text-rose-400'
                  }`}>
                    {broker.connected ? 'KONEKSI AKTIF' : 'TERPUTUS / OFFLINE'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {currentConnectedBrokers.length === 0 && (
            <div className="mt-4 p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="font-sans text-[11px]">
                <strong>Warning:</strong> Belum ada broker aktif yang terhubung. Kontrol fisik relay tidak akan terkirim sampai setidaknya satu broker tersambung di menu Setting.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
