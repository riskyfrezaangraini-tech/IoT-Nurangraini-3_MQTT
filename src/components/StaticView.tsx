/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Database, 
  Trash2, 
  Terminal, 
  Calendar, 
  Cpu, 
  Activity,
  ArrowDown,
  ArrowUp,
  LineChart,
  FileSpreadsheet
} from 'lucide-react';
import { SensorHistoryEntry, MqttLogEntry, ActiveTab } from '../types';

interface StaticViewProps {
  activeTab: ActiveTab;
  temperatureHistory: SensorHistoryEntry[];
  humidityHistory: SensorHistoryEntry[];
  mqttLogs: MqttLogEntry[];
  onClearData: (dataType: 'suhu' | 'kelembapan' | 'logs') => void;
}

export const StaticView: React.FC<StaticViewProps> = ({
  activeTab,
  temperatureHistory,
  humidityHistory,
  mqttLogs,
  onClearData,
}) => {
  
  // Calculate handy helper stats to enrich the user tables
  const getTempStats = () => {
    if (temperatureHistory.length === 0) return { avg: 0, min: 0, max: 0 };
    const values = temperatureHistory.map(h => h.value);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    return {
      avg: parseFloat(avg.toFixed(1)),
      min: Math.min(...values),
      max: Math.max(...values)
    };
  };

  const getHumStats = () => {
    if (humidityHistory.length === 0) return { avg: 0, min: 0, max: 0 };
    const values = humidityHistory.map(h => h.value);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    return {
      avg: parseFloat(avg.toFixed(1)),
      min: Math.min(...values),
      max: Math.max(...values)
    };
  };

  const tempStats = getTempStats();
  const humStats = getHumStats();

  return (
    <div className="space-y-6">
      
      {/* 1. DATA SUHU TABLE VIEW */}
      {activeTab === 'data-suhu' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-400" />
                <h2 className="text-base font-semibold text-white">Riwayat Telemetri Suhu</h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Tabel log data suhu (°C) yang disimpan secara berkala dari pesan subskripsi sensor di brokers.
              </p>
            </div>
            
            <button
              type="button"
              disabled={temperatureHistory.length === 0}
              onClick={() => {
                if(confirm("Apakah Anda yakin ingin menghapus seluruh riwayat data Suhu lokal?")) {
                  onClearData('suhu');
                }
              }}
              className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 disabled:text-slate-600 hover:bg-rose-500/10 disabled:bg-transparent border border-slate-800 hover:border-rose-500/20 disabled:border-slate-850 rounded-xl transition-all font-mono"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Data Suhu
            </button>
          </div>

          {/* Spark telemetry statistics */}
          {temperatureHistory.length > 0 && (
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/60 text-center font-sans">
                <span className="text-[10px] text-slate-500 font-mono uppercase">Rata-rata</span>
                <p className="text-xl md:text-2xl font-bold text-slate-200 mt-1">{tempStats.avg}°C</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/60 text-center font-sans">
                <span className="text-[10px] text-slate-400 font-mono uppercase flex items-center justify-center gap-1">
                  <ArrowDown className="w-3 h-3 text-blue-400" /> Terendah
                </span>
                <p className="text-xl md:text-2xl font-bold text-slate-200 mt-1">{tempStats.min}°C</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/60 text-center font-sans">
                <span className="text-[10px] text-slate-400 font-mono uppercase flex items-center justify-center gap-1">
                  <ArrowUp className="w-3 h-3 text-rose-400" /> Tertinggi
                </span>
                <p className="text-xl md:text-2xl font-bold text-slate-200 mt-1">{tempStats.max}°C</p>
              </div>
            </div>
          )}

          {/* Main Table view */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden backdrop-blur-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="text-[10px] text-slate-500 font-mono uppercase border-b border-slate-800 bg-slate-950/20">
                  <tr>
                    <th className="px-5 py-3.5">Waktu Diterima</th>
                    <th className="px-5 py-3.5">Broker Kontributor</th>
                    <th className="px-5 py-3.5">Nilai Suhu</th>
                    <th className="px-5 py-3.5 text-right">Status Sensus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {temperatureHistory.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-slate-500 italic font-sans text-sm">
                        <FileSpreadsheet className="w-8 h-8 mx-auto text-slate-700 mb-2" />
                        Belum ada riwayat data suhu yang tersimpan. Hubungkan broker untuk mendengarkan telemetri.
                      </td>
                    </tr>
                  ) : (
                    temperatureHistory.map((item) => {
                      let tagColor = 'bg-emerald-500/10 text-emerald-400';
                      let label = 'Normal';
                      if(item.value < 25) { tagColor = 'bg-blue-500/10 text-blue-400'; label = 'Dingin'; }
                      else if(item.value > 30 && item.value <= 35) { tagColor = 'bg-orange-500/10 text-orange-400'; label = 'Panas'; }
                      else if(item.value > 35) { tagColor = 'bg-rose-500/10 text-rose-400'; label = 'Sgt Panas'; }
                      
                      return (
                        <tr key={item.id} className="hover:bg-slate-800/20 transition-colors">
                          <td className="px-5 py-3 text-slate-400 text-[11px] md:text-xs">
                            {item.timestamp}
                          </td>
                          <td className="px-5 py-3 font-semibold text-slate-200">
                            {item.broker}
                          </td>
                          <td className="px-5 py-3 text-emerald-400 font-bold font-sans text-sm">
                            {item.value.toFixed(1)}°C
                          </td>
                          <td className="px-5 py-3 text-right">
                            <span className={`inline-block text-[9px] px-2 py-0.5 rounded font-semibold uppercase ${tagColor}`}>
                              {label}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="p-3.5 border-t border-slate-800/60 bg-slate-950/10 flex justify-between text-[11px] text-slate-500 font-sans">
              <span>Total Rekaman: {temperatureHistory.length} Baris</span>
              <span>Kapasitas penyimpanan aman di localStorage</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. DATA KELEMBAPAN TABLE VIEW */}
      {activeTab === 'data-kelembapan' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-cyan-400" />
                <h2 className="text-base font-semibold text-white">Riwayat Telemetri Kelembapan</h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Tabel log persentase kelembaban (% RH) yang disimpan secara berkala dari subskripsi MQTT di broker.
              </p>
            </div>
            
            <button
              type="button"
              disabled={humidityHistory.length === 0}
              onClick={() => {
                if(confirm("Apakah Anda yakin ingin menghapus seluruh riwayat data Kelembapan lokal?")) {
                  onClearData('kelembapan');
                }
              }}
              className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 disabled:text-slate-600 hover:bg-rose-500/10 disabled:bg-transparent border border-slate-800 hover:border-rose-500/20 disabled:border-slate-850 rounded-xl transition-all font-mono"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Data Kelembapan
            </button>
          </div>

          {/* Spark telemetry statistics */}
          {humidityHistory.length > 0 && (
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/60 text-center font-sans">
                <span className="text-[10px] text-slate-500 font-mono uppercase">Rata-rata</span>
                <p className="text-xl md:text-2xl font-bold text-slate-200 mt-1">{humStats.avg}%</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/60 text-center font-sans">
                <span className="text-[10px] text-slate-400 font-mono uppercase flex items-center justify-center gap-1">
                  <ArrowDown className="w-3 h-3 text-amber-400" /> Terendah
                </span>
                <p className="text-xl md:text-2xl font-bold text-slate-200 mt-1">{humStats.min}%</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/60 text-center font-sans">
                <span className="text-[10px] text-slate-400 font-mono uppercase flex items-center justify-center gap-1">
                  <ArrowUp className="w-3 h-3 text-cyan-400" /> Tertinggi
                </span>
                <p className="text-xl md:text-2xl font-bold text-slate-200 mt-1">{humStats.max}%</p>
              </div>
            </div>
          )}

          {/* Main Table view */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden backdrop-blur-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="text-[10px] text-slate-500 font-mono uppercase border-b border-slate-800 bg-slate-950/20">
                  <tr>
                    <th className="px-5 py-3.5">Waktu Diterima</th>
                    <th className="px-5 py-3.5">Broker Kontributor</th>
                    <th className="px-5 py-3.5">Kelembapan</th>
                    <th className="px-5 py-3.5 text-right">Status Kelembapan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {humidityHistory.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-slate-500 italic font-sans text-sm">
                        <FileSpreadsheet className="w-8 h-8 mx-auto text-slate-700 mb-2" />
                        Belum ada riwayat kelembapan yang tersimpan. Hubungkan broker untuk merekam telemetri.
                      </td>
                    </tr>
                  ) : (
                    humidityHistory.map((item) => {
                      let tagColor = 'bg-emerald-500/10 text-emerald-400';
                      let label = 'Normal';
                      if(item.value < 40) { tagColor = 'bg-amber-500/10 text-amber-400'; label = 'Kering'; }
                      else if(item.value > 70) { tagColor = 'bg-cyan-500/10 text-cyan-400'; label = 'Lembap'; }
                      
                      return (
                        <tr key={item.id} className="hover:bg-slate-800/20 transition-colors">
                          <td className="px-5 py-3 text-slate-400 text-[11px] md:text-xs">
                            {item.timestamp}
                          </td>
                          <td className="px-5 py-3 font-semibold text-slate-200">
                            {item.broker}
                          </td>
                          <td className="px-5 py-3 text-cyan-400 font-bold font-sans text-sm">
                            {item.value.toFixed(1)}% RH
                          </td>
                          <td className="px-5 py-3 text-right">
                            <span className={`inline-block text-[9px] px-2 py-0.5 rounded font-semibold uppercase ${tagColor}`}>
                              {label}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="p-3.5 border-t border-slate-800/60 bg-slate-950/10 flex justify-between text-[11px] text-slate-500 font-sans">
              <span>Total Rekaman: {humidityHistory.length} Baris</span>
              <span>Kapasitas penyimpanan aman di localStorage</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. LOG MQTT ACTIVITIES VIEW */}
      {activeTab === 'log-mqtt' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80">
            <div>
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-blue-400" />
                <h2 className="text-base font-semibold text-white">Log Aktivitas MQTT</h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Rekaman semua subskripsi, publikasi relay / mode, kontrol suara, koneksi, serta kendala error multi-broker.
              </p>
            </div>
            
            <button
              type="button"
              disabled={mqttLogs.length === 0}
              onClick={() => {
                onClearData('logs');
              }}
              className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 disabled:text-slate-600 hover:bg-rose-500/10 disabled:bg-transparent border border-slate-800 hover:border-rose-500/20 disabled:border-slate-850 rounded-xl transition-all font-mono"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Terminal Log
            </button>
          </div>

          {/* Responsive Log activity feed */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl overflow-hidden backdrop-blur-sm shadow-xl flex flex-col h-[520px] font-mono text-xs">
            {/* Header row details */}
            <div className="p-3 bg-slate-900 border-b border-slate-800/85 flex items-center justify-between font-sans text-[11px] text-slate-400">
              <div className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                <span className="font-semibold text-xs text-white">Console Terminal Output</span>
              </div>
              <span>Total logs: {mqttLogs.length} Baris</span>
            </div>

            {/* Simulated monitor output */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 text-[11px] md:text-xs">
              {mqttLogs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 font-sans italic text-sm space-y-1">
                  <Terminal className="w-10 h-10 text-slate-800 mb-1" />
                  <span>Terminal siap. Belum ada aktivitas data tertangkap.</span>
                  <span className="text-xs text-slate-700">Koneksikan broker untuk memulai streaming.</span>
                </div>
              ) : (
                mqttLogs.map((log) => {
                  let badgeColor = 'text-blue-400 border-blue-500/20 bg-blue-500/5';
                  if (log.type === 'ERROR') badgeColor = 'text-rose-400 border-rose-500/20 bg-rose-500/5';
                  else if (log.type === 'PUBLISH') badgeColor = 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5';
                  else if (log.type === 'CONNECT') badgeColor = 'text-emerald-400 border-emerald-500/10 bg-emerald-500/5';
                  else if (log.type === 'RELAY') badgeColor = 'text-rose-400 border-rose-500/10 bg-rose-500/5';
                  else if (log.type === 'VOICE') badgeColor = 'text-cyan-400 border-cyan-500/10 bg-cyan-500/5';

                  return (
                    <div key={log.id} className="p-2 rounded border border-slate-900/60 hover:bg-slate-900/20 transition-all flex items-start gap-3">
                      <span className="text-[10px] text-slate-500 whitespace-nowrap pt-0.5">{log.timestamp}</span>
                      
                      <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded border uppercase shrink-0 ${badgeColor}`}>
                        {log.type}
                      </span>

                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 mr-2">[{log.broker}]</span>
                        <span className="text-slate-300 break-words">{log.message}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            
            {/* Command-prompt fake input line */}
            <div className="p-3 bg-slate-950 border-t border-slate-900 border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 gap-2">
              <span className="text-[11px] text-emerald-500">$ iot-agent --listen --all-brokers</span>
              <span className="text-xs text-slate-600">Secure Live Stream</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
