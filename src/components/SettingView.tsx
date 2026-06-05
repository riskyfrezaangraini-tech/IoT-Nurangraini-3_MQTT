/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Settings, 
  Save, 
  RotateCcw, 
  Network, 
  Check, 
  AlertCircle,
  HelpCircle,
  Wifi,
  Eye,
  EyeOff
} from 'lucide-react';
import { MqttBrokerConfig } from '../types';

interface SettingViewProps {
  brokers: MqttBrokerConfig[];
  onSaveConfig: (index: number, newConfig: Partial<MqttBrokerConfig>) => void;
  onResetConfigs: () => void;
  onTestConnection: (brokerName: string) => Promise<boolean>;
}

export const SettingView: React.FC<SettingViewProps> = ({
  brokers,
  onSaveConfig,
  onResetConfigs,
  onTestConnection,
}) => {
  // Local states for form editing to avoid constant MQTT re-renders during typings
  const [localBrokers, setLocalBrokers] = useState<MqttBrokerConfig[]>(() => JSON.parse(JSON.stringify(brokers)));
  const [activeBrokerIndex, setActiveBrokerIndex] = useState(0);
  const [testingStatus, setTestingStatus] = useState<Record<string, 'idle' | 'testing' | 'success' | 'failed'>>({});
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});

  // Triggered when form field is changed
  const handleFieldChange = (brokerIdx: number, field: keyof MqttBrokerConfig, value: any) => {
    const nextList = [...localBrokers];
    nextList[brokerIdx] = {
      ...nextList[brokerIdx],
      [field]: value
    };
    setLocalBrokers(nextList);
  };

  const handleSave = (brokerIdx: number) => {
    onSaveConfig(brokerIdx, localBrokers[brokerIdx]);
    alert(`Konfigurasi Broker ${localBrokers[brokerIdx].name} disimpan ke localStorage!`);
  };

  const handleReset = () => {
    if (confirm("Apakah Anda yakin ingin menyetel ulang konfigurasi 3 broker ke nilai default awal?")) {
      onResetConfigs();
      // Sync locally
      setTimeout(() => {
        window.location.reload();
      }, 300);
    }
  };

  const handleTest = async (brokerIdx: number) => {
    const broker = localBrokers[brokerIdx];
    const brokerName = broker.name;
    
    // Set status to testing
    setTestingStatus(prev => ({ ...prev, [brokerName]: 'testing' }));
    
    // Trigger test connection
    const success = await onTestConnection(brokerName);
    
    setTestingStatus(prev => ({ 
      ...prev, 
      [brokerName]: success ? 'success' : 'failed' 
    }));
  };

  const togglePasswordVisibility = (brokerName: string) => {
    setShowPassword(prev => ({ ...prev, [brokerName]: !prev[brokerName] }));
  };

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80">
        <div>
          <h2 className="text-base font-semibold text-white">Konfigurasi Pengendali MQTT Multi-Broker</h2>
          <p className="text-xs text-slate-400 mt-1">
            Sesuaikan alamat koneksi WebSocket (WSS), Port, Kredensial, dan Base Topic untuk masing-masing dari 3 MQTT broker.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/20 rounded-xl transition-all font-mono"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All Configs
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Select Broker Tabs */}
        <div className="lg:col-span-4 flex flex-col gap-2">
          {localBrokers.map((broker, idx) => {
            const isActive = activeBrokerIndex === idx;
            const liveState = brokers[idx]; // live connected status
            
            return (
              <button
                key={broker.name}
                type="button"
                onClick={() => setActiveBrokerIndex(idx)}
                className={`w-full flex items-center justify-between p-4 rounded-xl text-left border transition-all ${
                  isActive 
                    ? 'bg-blue-600/10 border-blue-500 text-white' 
                    : 'bg-slate-900/30 border-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-2 rounded-lg ${isActive ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800 text-slate-500'}`}>
                    <Network className="w-5 h-5" />
                  </div>
                  <div className="truncate">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">Broker #{idx + 1}</span>
                    <span className="text-sm font-semibold">{broker.name}</span>
                  </div>
                </div>

                {/* Show current actual state */}
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono font-semibold rounded-lg ${
                  liveState.connected 
                    ? 'bg-emerald-500/10 text-emerald-400' 
                    : 'bg-rose-500/10 text-rose-400'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${liveState.connected ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  {liveState.connected ? 'Online' : 'Offline'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Side: Tab Form details */}
        <div className="lg:col-span-8 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 md:p-6 backdrop-blur-sm">
          {localBrokers.map((broker, idx) => {
            if (activeBrokerIndex !== idx) return null;
            const bStatus = testingStatus[broker.name] || 'idle';
            const liveState = brokers[idx];

            return (
              <div key={broker.name} className="space-y-6">
                
                {/* Broker Info Head */}
                <div className="pb-4 border-b border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-xs uppercase font-mono text-blue-400 font-bold">Pengaturan Form Aktif</span>
                    <h3 className="text-base font-semibold text-white">{broker.name} Stack Settings</h3>
                  </div>

                  {liveState.error && (
                    <span className="text-xs text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-xl flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Error: {liveState.error}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* WebSocket URL */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-semibold text-slate-300">WebSocket URL (WSS / WS)</label>
                    <input
                      type="text"
                      value={broker.websocketUrl}
                      onChange={(e) => handleFieldChange(idx, 'websocketUrl', e.target.value)}
                      placeholder="wss://broker.hivemq.com/mqtt"
                      className="w-full px-3.5 py-2.5 text-xs md:text-sm bg-slate-950/60 border border-slate-800 focus:border-blue-500 text-slate-100 rounded-xl outline-none transition-colors font-mono"
                    />
                  </div>

                  {/* Port */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Port</label>
                    <input
                      type="number"
                      value={broker.port}
                      onChange={(e) => handleFieldChange(idx, 'port', parseInt(e.target.value) || 0)}
                      placeholder="8083"
                      className="w-full px-3.5 py-2.5 text-xs md:text-sm bg-slate-950/60 border border-slate-800 focus:border-blue-500 text-slate-100 rounded-xl outline-none transition-colors font-mono"
                    />
                  </div>

                  {/* Client ID */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Client ID</label>
                    <input
                      type="text"
                      value={broker.clientId}
                      onChange={(e) => handleFieldChange(idx, 'clientId', e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs md:text-sm bg-slate-950/60 border border-slate-800 focus:border-blue-500 text-slate-100 rounded-xl outline-none transition-colors font-mono"
                    />
                  </div>

                  {/* Username */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Username</label>
                    <input
                      type="text"
                      value={broker.username}
                      onChange={(e) => handleFieldChange(idx, 'username', e.target.value)}
                      placeholder="Input token username"
                      className="w-full px-3.5 py-2.5 text-xs md:text-sm bg-slate-950/60 border border-slate-800 focus:border-blue-500 text-slate-100 rounded-xl outline-none transition-colors font-mono"
                    />
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 font-sans">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword[broker.name] ? 'text' : 'password'}
                        value={broker.password || ''}
                        onChange={(e) => handleFieldChange(idx, 'password', e.target.value)}
                        placeholder="••••••••••••••"
                        className="w-full pl-3.5 pr-10 py-2.5 text-xs md:text-sm bg-slate-950/60 border border-slate-800 focus:border-blue-500 text-slate-100 rounded-xl outline-none transition-colors font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility(broker.name)}
                        className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-300"
                      >
                        {showPassword[broker.name] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Base Topic */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-semibold text-slate-300">Base Topic</label>
                    <input
                      type="text"
                      value={broker.baseTopic}
                      onChange={(e) => handleFieldChange(idx, 'baseTopic', e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs md:text-sm bg-slate-950/60 border border-slate-800 focus:border-blue-500 text-slate-100 rounded-xl outline-none transition-colors font-mono"
                    />
                    <span className="text-[10px] text-slate-500 block">
                      Subtopik sensor: <strong className="font-mono text-slate-400">{broker.baseTopic}/sensor</strong>
                    </span>
                  </div>
                </div>

                {/* Form Action triggers */}
                <div className="pt-4 border-t border-slate-800 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3">
                  
                  {/* Test Status feedback */}
                  <div className="flex items-center gap-2">
                    {bStatus === 'idle' && (
                      <span className="text-xs text-slate-500 font-mono">Belum ada tes koneksi dijalankan.</span>
                    )}
                    {bStatus === 'testing' && (
                      <span className="text-xs text-yellow-500 animate-pulse font-mono flex items-center gap-1.5">
                        <Wifi className="w-3.5 h-3.5 animate-spin" />
                        Sedang mencoba pinging WebSocket...
                      </span>
                    )}
                    {bStatus === 'success' && (
                      <span className="text-xs text-emerald-400 font-mono flex items-center gap-1.5 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
                        <Check className="w-3.5 h-3.5" />
                        Ping WSS Sukses Terhubung!
                      </span>
                    )}
                    {bStatus === 'failed' && (
                      <span className="text-xs text-rose-400 font-mono flex items-center gap-1.5 bg-rose-500/10 px-2 py-1 rounded-lg border border-rose-500/20 animate-shake">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Ping Gagal. Periksa URL / Kredensial.
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2.5 justify-end">
                    <button
                      type="button"
                      onClick={() => handleTest(idx)}
                      disabled={bStatus === 'testing'}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl text-slate-300 hover:text-white bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
                    >
                      <Wifi className="w-3.5 h-3.5" />
                      Test Koneksi Broker
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSave(idx)}
                      className="flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/10 transition-all cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Simpan Konfigurasi
                    </button>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
