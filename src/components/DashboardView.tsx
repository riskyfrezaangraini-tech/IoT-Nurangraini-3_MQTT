/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Thermometer, 
  Droplets, 
  ChevronRight, 
  Play, 
  Square,
  Command,
  HelpCircle,
  TrendingUp
} from 'lucide-react';
import { ThreeSensorVisual } from './ThreeSensorVisual';
import { ThreeVoiceVisual } from './ThreeVoiceVisual';

interface DashboardViewProps {
  activeTab: 'dashboard' | 'voice' | 'suhu' | 'kelembapan';
  temperature: number;
  humidity: number;
  onVoiceCommandRecognized: (cmdText: string) => void;
  voiceLogs: string[];
}

// Global browser SpeechRecognition variable definitions
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export const DashboardView: React.FC<DashboardViewProps> = ({
  activeTab,
  temperature,
  humidity,
  onVoiceCommandRecognized,
  voiceLogs,
}) => {
  // Speech Recognition States
  const [isListening, setIsListening] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Fallback direct text execution
  const [typedCommand, setTypedCommand] = useState('');

  // Sample quick commands for testing
  const sampleCommands = [
    "nyalakan relay 1",
    "matikan relay 1",
    "nyalakan semua relay",
    "matikan semua relay",
    "jalankan variasi 1",
    "jalankan variasi 2",
    "baca suhu",
    "baca kelembapan"
  ];

  // Initialize Speech Recognition
  useEffect(() => {
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'id-ID'; // Indonesian as requested

      rec.onstart = () => {
        setIsListening(true);
        setRecognitionError(null);
      };

      rec.onresult = (event: any) => {
        const resultText = event.results[0][0].transcript;
        setTranscription(resultText);
        // Process normalized command
        onVoiceCommandRecognized(resultText);
        
        // Custom TTS Actions for telemetry reading
        const commandLower = resultText.toLowerCase();
        if (commandLower.includes('baca suhu') || commandLower.includes('baca temperature')) {
          speakText(`Suhu saat ini adalah ${temperature.toFixed(1)} derajat Celcius.`);
        } else if (commandLower.includes('baca kelembapan') || commandLower.includes('baca kelembaban')) {
          speakText(`Kelembapan saat ini adalah ${humidity.toFixed(1)} persen.`);
        }
      };

      rec.onerror = (event: any) => {
        console.error('Speech Recognition Error: ', event.error);
        if (event.error === 'not-allowed') {
          setRecognitionError('Izin mikrofon ditolak browser atau dibatasi oleh sandbox iframe.');
        } else if (event.error === 'no-speech') {
          setRecognitionError('Tidak terdeteksi suara aktivitas. Silakan coba lagi.');
        } else {
          setRecognitionError(`Gagal: ${event.error}`);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    } else {
      setRecognitionError('Web Speech API tidak didukung di browser ini. Gunakan simulator perintah di bawah.');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [temperature, humidity, onVoiceCommandRecognized]);

  // Command Speaking Text Synthesis Output
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      // Cancel active voice runs
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      
      utterance.onstart = () => setIsSynthesizing(true);
      utterance.onend = () => setIsSynthesizing(false);
      utterance.onerror = () => setIsSynthesizing(false);

      window.speechSynthesis.speak(utterance);
    } else {
      alert("TTS tidak didukung browser.");
    }
  };

  const startSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.warn(err);
      }
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  // Submit mock command via string injection
  const handleTypedCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedCommand.trim()) return;
    
    const cmd = typedCommand.trim();
    setTranscription(cmd);
    onVoiceCommandRecognized(cmd);
    setTypedCommand('');

    // Specific TTS synthesis matching
    const commandLower = cmd.toLowerCase();
    if (commandLower.includes('baca suhu')) {
      speakText(`Suhu saat ini adalah ${temperature.toFixed(1)} derajat Celcius.`);
    } else if (commandLower.includes('baca kelembapan')) {
      speakText(`Kelembapan saat ini adalah ${humidity.toFixed(1)} persen.`);
    }
  };

  const triggerMockCommand = (cmd: string) => {
    setTranscription(cmd);
    onVoiceCommandRecognized(cmd);

    // Specific TTS synthesis matching
    const commandLower = cmd.toLowerCase();
    if (commandLower.includes('baca suhu')) {
      speakText(`Suhu saat ini adalah ${temperature.toFixed(1)} derajat Celcius.`);
    } else if (commandLower.includes('baca kelembapan')) {
      speakText(`Kelembapan saat ini adalah ${humidity.toFixed(1)} persen.`);
    }
  };

  // Condition Logic displays helper descriptions
  const getTempConditionDetails = (temp: number) => {
    if (temp < 25) return { status: "Dingin", desc: "Model 3D bergetar gemetar, warna tubuh membiru.", color: "text-blue-400 bg-blue-500/10" };
    if (temp >= 25 && temp <= 30) return { status: "Normal", desc: "Model 3D tersenyum riang dan memutar perlahan, warna hijau zamrud.", color: "text-emerald-400 bg-emerald-500/10" };
    if (temp > 30 && temp <= 35) return { status: "Panas", desc: "Model 3D membuka mulut keheranan, berputar lebih giat, warna jingga.", color: "text-orange-400 bg-orange-500/10" };
    return { status: "Sangat Panas", desc: "Model 3D bervibrasi cepat bernapas terengah-engah, tubuh berwarna merah menyala.", color: "text-rose-400 bg-rose-500/10" };
  };

  const getHumConditionDetails = (hum: number) => {
    if (hum < 40) return { status: "Kering", desc: "Model 3D lesu bermulut datar kusam, warna kuning gading.", color: "text-amber-400 bg-amber-500/10" };
    if (hum >= 40 && hum <= 70) return { status: "Normal", desc: "Model 3D tersenyum stabil mengapung tenang, warna hijau teduh.", color: "text-emerald-400 bg-emerald-500/10" };
    return { status: "Lembap (Basah)", desc: "Model 3D bergoyang bergelombang cepat, air pelindung menetes deras, warna biru sian.", color: "text-cyan-400 bg-cyan-500/10" };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 0. MAIN UNIFIED DASHBOARD SECTION */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          
          {/* Greeting & Broker Status Summary Header */}
          <div className="relative overflow-hidden p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800/80 backdrop-blur-sm shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <h1 className="text-xl md:text-2xl font-sans font-bold text-white tracking-tight flex items-center gap-2">
                <span className="p-1 px-1.5 rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/20 text-xs font-mono select-none">LIVE</span>
                Dashboard Utama IoT
              </h1>
              <p className="text-xs text-slate-400 max-w-xl font-sans">
                Pemantauan telemetri ganda terintegrasi beranimasi 3D interaktif secara realtime serta pusat kendali perintah suara pintar.
              </p>
            </div>
            
            {/* Quick telemetry pills */}
            <div className="flex flex-wrap gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2 font-mono text-xs text-emerald-400 font-semibold shadow-inner">
                <Thermometer className="w-3.5 h-3.5" />
                <span>Suhu: {temperature.toFixed(1)}°C</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center gap-2 font-mono text-xs text-cyan-400 font-semibold shadow-inner">
                <Droplets className="w-3.5 h-3.5" />
                <span>Kelembapan: {humidity.toFixed(1)}% RH</span>
              </div>
            </div>
          </div>

          {/* Interactive 3D Telemetry cards side-by-side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Temperature Sub-Panel */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 md:p-6 backdrop-blur-sm flex flex-col justify-between hover:border-slate-700/60 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                      <Thermometer className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">Telemetri Suhu</h3>
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">DHT Telemetry Sensor</p>
                    </div>
                  </div>
                  
                  {/* Status Condition Badge */}
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider font-mono ${getTempConditionDetails(temperature).color}`}>
                    {getTempConditionDetails(temperature).status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 min-h-[32px] mt-1 mb-3">
                  {getTempConditionDetails(temperature).desc}
                </p>
              </div>

              {/* Responsive 3D Canvas */}
              <div className="bg-slate-950/15 rounded-xl border border-slate-800/40">
                <ThreeSensorVisual type="suhu" value={temperature} />
              </div>

              {/* Digital indicator block */}
              <div className="mt-4 p-4 rounded-xl bg-slate-950/40 border border-slate-800/60 relative overflow-hidden">
                <div className="flex justify-between items-center z-10 relative">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500">Nilai Realtime</span>
                    <p className="text-3xl md:text-4xl font-sans font-bold tracking-tight text-white mt-0.5 animate-pulse">
                      {temperature.toFixed(1)}<span className="text-xl font-semibold text-emerald-400 ml-1">°C</span>
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-500/5 text-emerald-500/60 font-mono text-[10px] text-right border border-emerald-500/10 flex items-center justify-center">
                    Celsius Scale
                  </div>
                </div>
                <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-emerald-500/5 to-transparent pointer-events-none" />
              </div>
            </div>

            {/* Humidity Sub-Panel */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 md:p-6 backdrop-blur-sm flex flex-col justify-between hover:border-slate-700/60 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                      <Droplets className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">Telemetri Kelembapan</h3>
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">DHT Telemetry Sensor</p>
                    </div>
                  </div>
                  
                  {/* Status Condition Badge */}
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider font-mono ${getHumConditionDetails(humidity).color}`}>
                    {getHumConditionDetails(humidity).status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 min-h-[32px] mt-1 mb-3">
                  {getHumConditionDetails(humidity).desc}
                </p>
              </div>

              {/* Responsive 3D Canvas */}
              <div className="bg-slate-950/15 rounded-xl border border-slate-800/40">
                <ThreeSensorVisual type="kelembapan" value={humidity} />
              </div>

              {/* Digital indicator block */}
              <div className="mt-4 p-4 rounded-xl bg-slate-950/40 border border-slate-800/60 relative overflow-hidden">
                <div className="flex justify-between items-center z-10 relative">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500">Nilai Realtime</span>
                    <p className="text-3xl md:text-4xl font-sans font-bold tracking-tight text-white mt-0.5 animate-pulse">
                      {humidity.toFixed(1)}<span className="text-xl font-semibold text-cyan-400 ml-1">% RH</span>
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-cyan-500/5 text-cyan-500/60 font-mono text-[10px] text-right border border-cyan-500/10 flex items-center justify-center">
                    Relative Humidity
                  </div>
                </div>
                <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-cyan-500/5 to-transparent pointer-events-none" />
              </div>
            </div>

          </div>

          {/* Unified Voice Command Center Section */}
          <div className="border border-slate-800/80 rounded-2xl p-5 md:p-6 bg-slate-900/40 relative overflow-hidden backdrop-blur-sm">
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-sans">Sistem Kendali Suara Pintar</h3>
                  <p className="text-xs text-slate-400 font-sans">Interaksi pengenalan suara instan untuk mengoperasikan aktuator relay secara instan.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* 3D Wave Spectrum visualizer card */}
                <div className="lg:col-span-7 bg-slate-950/40 border border-slate-800/60 rounded-2xl p-5 flex flex-col justify-between">
                  <div className="space-y-1.5 mb-4">
                    <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono text-left">Gelombang Suara (3D Spectrum)</h4>
                    <p className="text-[11px] text-slate-400 font-sans">
                      Visualisasi dinamik Three.js merespons modulasi frekuensi saat Anda berbicara.
                    </p>
                  </div>

                  {/* Render 3D Voice Spectrum */}
                  <ThreeVoiceVisual isActive={isListening} />

                  <div className="mt-4 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isListening ? 'bg-cyan-500/10 text-cyan-400 animate-pulse' : 'bg-slate-800 text-slate-400'}`}>
                      <Mic className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500">Hasil Transkripsi Suara Terakhir</span>
                      <p className="text-xs font-semibold text-slate-200 truncate">
                        {transcription ? `"${transcription}"` : 'Menunggu input suara atau teks simulator...'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Controller & simulation controls */}
                <div className="lg:col-span-5 flex flex-col gap-5">
                  
                  {/* Listening Controls Buttons */}
                  <div className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-5 space-y-4">
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">Perekam Mikrofon</h4>
                    
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className={`flex-1 flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                          isListening 
                            ? 'bg-cyan-500/20 text-cyan-300 pointer-events-none border border-cyan-500/30 font-sans' 
                            : 'bg-cyan-600 hover:bg-cyan-500 text-slate-900 border border-transparent shadow shadow-cyan-600/15 cursor-pointer font-sans'
                        }`}
                        onClick={startSpeechRecognition}
                        disabled={isListening}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Mulai Bicara
                      </button>

                      <button
                        type="button"
                        className={`flex-1 flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-bold rounded-xl border transition-all ${
                          isListening 
                            ? 'bg-rose-500/15 text-rose-400 border-rose-500/30 hover:bg-rose-500/25 cursor-pointer font-sans' 
                            : 'bg-slate-800 text-slate-500 border-slate-700/50 pointer-events-none font-sans'
                        }`}
                        onClick={stopSpeechRecognition}
                        disabled={!isListening}
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                        Hentikan
                      </button>
                    </div>

                    {isSynthesizing && (
                      <div className="flex items-center gap-2 text-[11px] text-yellow-500 font-mono bg-yellow-500/10 px-3 py-2 rounded-lg">
                        <Volume2 className="w-3.5 h-3.5 animate-bounce" />
                        <span>Membacakan telemetri via suara...</span>
                      </div>
                    )}

                    {recognitionError && (
                      <div className="p-3 text-[11px] leading-relaxed text-rose-400 bg-rose-500/10 rounded-xl border border-rose-500/20 flex gap-2">
                        <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <p>{recognitionError}</p>
                      </div>
                    )}
                  </div>

                  {/* Simulator Box */}
                  <div className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-5 space-y-3.5">
                    <div className="flex items-center gap-1.5">
                      <Command className="w-3.5 h-3.5 text-blue-400" />
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">Simulator Perintah</h4>
                    </div>

                    <form onSubmit={handleTypedCommandSubmit} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ketik perintah (e.g. nyalakan relay 1)"
                        value={typedCommand}
                        onChange={(e) => setTypedCommand(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs bg-slate-950/60 border border-slate-800 focus:border-blue-500 text-slate-100 rounded-xl outline-none transition-colors"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-xl transition-all font-sans cursor-pointer"
                      >
                        Kirim
                      </button>
                    </form>

                    <div className="space-y-1.5 pt-0.5">
                      <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block">Klik Perintah Instan:</span>
                      <div className="grid grid-cols-2 gap-1.5 max-h-[100px] overflow-y-auto pr-1">
                        {sampleCommands.map((cmd) => (
                          <button
                            key={cmd}
                            type="button"
                            onClick={() => triggerMockCommand(cmd)}
                            className="text-left text-[10px] font-mono text-slate-300 bg-slate-950/50 hover:bg-slate-800 border border-slate-800/40 hover:border-slate-700 rounded p-1.5 truncate transition-all cursor-pointer"
                          >
                            {cmd}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Voice Logs micro panel */}
                  <div className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-5 flex flex-col justify-between flex-1 min-h-[140px]">
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono mb-2">Riwayat Deteksi</h4>
                    <div className="flex-1 bg-slate-950 border border-slate-900 rounded-xl p-3 h-24 overflow-y-auto space-y-1.5 font-mono text-[10px]">
                      {voiceLogs.length === 0 ? (
                        <span className="text-slate-600 block italic">Belum ada perintah terdaftar.</span>
                      ) : (
                        voiceLogs.map((log, idx) => (
                          <div key={idx} className="flex gap-1 items-start text-emerald-400">
                            <ChevronRight className="w-3 h-3 mt-0.5 text-emerald-500 shrink-0" />
                            <span>{log}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. VOICE COMMAND SECTION */}
      {activeTab === 'voice' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* 3D Wave Spectrum visualizer card */}
          <div className="lg:col-span-7 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 md:p-6 backdrop-blur-sm flex flex-col justify-between">
            <div className="space-y-1.5 mb-4">
              <h2 className="text-base font-semibold text-white">Visual Spectrum Suara (3D)</h2>
              <p className="text-xs text-slate-400 font-sans">
                Gelombang interaktif Three.js mensimulasikan modulasi frekuensi vokal secara real-time saat perekam mendengarkan.
              </p>
            </div>

            {/* Render 3D component */}
            <ThreeVoiceVisual isActive={isListening} />

            <div className="mt-4 p-4 rounded-xl bg-slate-950/50 border border-slate-800/60 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isListening ? 'bg-cyan-500/10 text-cyan-400 animate-pulse' : 'bg-slate-800 text-slate-400'}`}>
                <Mic className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Hasil Ucapan Sekarang</span>
                <p className="text-sm font-medium text-slate-200 truncate">
                  {transcription ? `"${transcription}"` : 'Menunggu input perintah suara...'}
                </p>
              </div>
            </div>
          </div>

          {/* Voice Controls and command cheat sheet panel */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Listening Controls Buttons */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-sm space-y-4">
              <h3 className="text-sm font-semibold text-slate-200">Kendali Perekam Suara</h3>
              
              <div className="flex gap-3">
                <button
                  type="button"
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-xs md:text-sm font-semibold rounded-xl transition-all ${
                    isListening 
                      ? 'bg-cyan-500/20 text-cyan-300 pointer-events-none border border-cyan-500/30' 
                      : 'bg-cyan-600 hover:bg-cyan-500 text-slate-900 border border-transparent shadow-lg shadow-cyan-600/10'
                  }`}
                  onClick={startSpeechRecognition}
                  disabled={isListening}
                >
                  <Play className="w-4 h-4 fill-current" />
                  Mulai Bicara (id-ID)
                </button>

                <button
                  type="button"
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-xs md:text-sm font-semibold rounded-xl border transition-all ${
                    isListening 
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20' 
                      : 'bg-slate-800 text-slate-500 border-slate-700/50 pointer-events-none'
                  }`}
                  onClick={stopSpeechRecognition}
                  disabled={!isListening}
                >
                  <Square className="w-4 h-4 fill-current" />
                  Selesai / Berhenti
                </button>
              </div>

              {/* Status information speech feedback */}
              {isSynthesizing && (
                <div className="flex items-center gap-2 text-xs text-yellow-500 font-mono bg-yellow-500/10 px-3 py-2 rounded-lg">
                  <Volume2 className="w-3.5 h-3.5 animate-bounce" />
                  <span>Asisten sedang membacakan status sensor...</span>
                </div>
              )}

              {/* Display warnings / browser compatibility logs */}
              {recognitionError && (
                <div className="p-3 text-xs text-rose-400 bg-rose-500/10 rounded-xl border border-rose-500/20 flex gap-2">
                  <HelpCircle className="w-4.5 h-4.5 shrink-0" />
                  <p>{recognitionError}</p>
                </div>
              )}
            </div>

            {/* Quick Emulator / Typed Input (For robust QA in restricted frames) */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-sm space-y-4">
              <div className="flex items-center gap-1.5">
                <Command className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-semibold text-slate-200">Simulator Perintah IoT</h3>
              </div>
              <p className="text-xs text-slate-400">
                Gunakan simulator command di bawah jika mikrofon diblokir oleh kebijakan keamanan sandboxed iframe. Pasangkan kata lalu kirim!
              </p>

              {/* Input for commands */}
              <form onSubmit={handleTypedCommandSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Contoh: nyalakan semua relay"
                  value={typedCommand}
                  onChange={(e) => setTypedCommand(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs md:text-sm bg-slate-950/50 border border-slate-800 focus:border-blue-500 text-slate-100 rounded-xl outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-xl transition-all"
                >
                  Kirim
                </button>
              </form>

              {/* Command list quick buttons */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Ketuk Perintah Instan:</span>
                <div className="grid grid-cols-2 gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                  {sampleCommands.map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => triggerMockCommand(cmd)}
                      className="text-left text-[11px] font-mono text-slate-300 bg-slate-950/30 hover:bg-slate-800 border border-slate-800/40 hover:border-slate-700 rounded p-1.5 truncate transition-all"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Voice Command Execution Log */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-sm flex-1 min-h-[180px] flex flex-col justify-between">
              <h3 className="text-sm font-semibold text-slate-200 mb-2">Riwayat Deteksi Suara</h3>
              <div className="flex-1 bg-slate-950/40 border border-slate-800/60 rounded-xl p-3 h-32 overflow-y-auto space-y-1 font-mono text-[10px] md:text-xs">
                {voiceLogs.length === 0 ? (
                  <span className="text-slate-600 italic">Belum ada perintah tereksekusi.</span>
                ) : (
                  voiceLogs.map((log, idx) => (
                    <div key={idx} className="flex gap-1 items-start text-emerald-400">
                      <ChevronRight className="w-3.5 h-3.5 mt-0.5 text-emerald-500 shrink-0" />
                      <span>{log}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. REALTIME TEMPERATURE MONITORING SECTION */}
      {activeTab === 'suhu' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Main 3D canvas and description */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 backdrop-blur-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Thermometer className="w-5 h-5 text-emerald-400" />
                <h2 className="text-base font-semibold text-white">Ekspresi 3D Termal Sensus</h2>
              </div>
              <p className="text-xs text-slate-400 font-sans">
                Tampilan interaktif berbasis WebGL Three.js. Emoticon akan berubah raut wajah, getaran amplitudo, kecepatan putaran, dan rona gradien sesuai temperatur sensor DHT11/DHT22.
              </p>
            </div>

            <ThreeSensorVisual type="suhu" value={temperature} />
          </div>

          {/* Value card displays */}
          <div className="space-y-6 flex flex-col justify-between">
            {/* Direct Digital gauge card */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 backdrop-blur-sm relative overflow-hidden flex-1 flex flex-col justify-between min-h-[160px]">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500">Nilai Realtime Telemetri</span>
                <p className="text-slate-400 text-xs">Informasi derajat Celsius saat ini</p>
              </div>

              <div className="flex items-baseline gap-2 my-4">
                <span className="text-5xl md:text-6xl font-sans font-bold tracking-tight text-white">
                  {temperature.toFixed(1)}
                </span>
                <span className="text-3xl font-sans font-semibold text-emerald-400">°C</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="p-1 rounded bg-emerald-500/10">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <span className="text-[11px] font-semibold text-emerald-400 font-mono">
                  Suhu diperbarui via koneksi MQTT WebSocket
                </span>
              </div>

              {/* Ambient absolute thermal backdrop gradient */}
              <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-emerald-500/5 to-transparent pointer-events-none" />
            </div>

            {/* Range and animations specification explanation */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 backdrop-blur-sm space-y-4">
              <h3 className="text-sm font-semibold text-slate-200">Kondisi & Logika Emoticon</h3>
              
              <div className="space-y-3 font-sans">
                {/* Cold (<25) */}
                <div className={`p-2.5 rounded-xl border flex justify-between items-center text-xs ${temperature < 25 ? 'bg-blue-500/10 border-blue-500/30' : 'bg-slate-950/20 border-transparent text-slate-400'}`}>
                  <div className="space-y-0.5">
                    <span className="font-semibold block">Dingin (&lt; 25°C)</span>
                    <span className="text-[10px] text-slate-400">Model membiru gigit bibir bervibrasi pelan</span>
                  </div>
                  <span className={`px-2 py-1 text-[10px] uppercase font-mono font-bold rounded-lg ${temperature < 25 ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800 text-slate-600'}`}>Active</span>
                </div>

                {/* Normal (25-30) */}
                <div className={`p-2.5 rounded-xl border flex justify-between items-center text-xs ${temperature >= 25 && temperature <= 30 ? 'bg-emerald-500/10 border-emerald-500/30 font-medium' : 'bg-slate-950/20 border-transparent text-slate-400'}`}>
                  <div className="space-y-0.5">
                    <span className="font-semibold block">Normal (25°C - 30°C)</span>
                    <span className="text-[10px] text-slate-400">Model tersenyum lebar bersenang mutar rileks</span>
                  </div>
                  <span className={`px-2 py-1 text-[10px] uppercase font-mono font-bold rounded-lg ${temperature >= 25 && temperature <= 30 ? 'bg-emerald-500/20 text-emerald-400 font-bold' : 'bg-slate-800 text-slate-600'}`}>Active</span>
                </div>

                {/* Hot (30-35) */}
                <div className={`p-2.5 rounded-xl border flex justify-between items-center text-xs ${temperature > 30 && temperature <= 35 ? 'bg-orange-500/10 border-orange-500/30' : 'bg-slate-950/20 border-transparent text-slate-400'}`}>
                  <div className="space-y-0.5">
                    <span className="font-semibold block">Panas (30°C - 35°C)</span>
                    <span className="text-[10px] text-slate-400">Raut kaget takjub, frekuensi rota melesat</span>
                  </div>
                  <span className={`px-2 py-1 text-[10px] uppercase font-mono font-bold rounded-lg ${temperature > 30 && temperature <= 35 ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-800 text-slate-600'}`}>Active</span>
                </div>

                {/* Very Hot (>35) */}
                <div className={`p-2.5 rounded-xl border flex justify-between items-center text-xs ${temperature > 35 ? 'bg-rose-500/10 border-rose-500/30' : 'bg-slate-950/20 border-transparent text-slate-400'}`}>
                  <div className="space-y-0.5">
                    <span className="font-semibold block">Sangat Panas (&gt; 35°C)</span>
                    <span className="text-[10px] text-slate-400">Raut melotot memerah bervibrasi kencang kepanasan</span>
                  </div>
                  <span className={`px-2 py-1 text-[10px] uppercase font-mono font-bold rounded-lg ${temperature > 35 ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-600'}`}>Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. REALTIME HUMIDITY MONITORING SECTION */}
      {activeTab === 'kelembapan' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Main 3D Canvas */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 backdrop-blur-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Droplets className="w-5 h-5 text-cyan-400" />
                <h2 className="text-base font-semibold text-white">Simbol Dampak Kelembapan (3D)</h2>
              </div>
              <p className="text-xs text-slate-400 font-sans">
                Tampilan interaktif berbasis WebGL Three.js. Emoticon 3D akan melayang naik-turun lambat, beralih ekspresi wajah dan air melayang di sekitarnya mengikuti tingkat basah kelembaban sensor.
              </p>
            </div>

            <ThreeSensorVisual type="kelembapan" value={humidity} />
          </div>

          {/* Value Display and details */}
          <div className="space-y-6 flex flex-col justify-between">
            
            {/* Numeric display Card */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 backdrop-blur-sm relative overflow-hidden flex-1 flex flex-col justify-between min-h-[160px]">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500">Nilai Realtime Telemetri</span>
                <p className="text-slate-400 text-xs">Informasi tingkat Kelembapan Air saat ini</p>
              </div>

              <div className="flex items-baseline gap-2 my-4">
                <span className="text-5xl md:text-6xl font-sans font-bold tracking-tight text-white">
                  {humidity.toFixed(1)}
                </span>
                <span className="text-3xl font-sans font-semibold text-cyan-400">% RH</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="p-1 rounded bg-cyan-500/10">
                  <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <span className="text-[11px] font-semibold text-cyan-400 font-mono">
                  Persentase ditarik berkala melalui broker aktif
                </span>
              </div>

              <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-cyan-500/5 to-transparent pointer-events-none" />
            </div>

            {/* Logic details list */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 backdrop-blur-sm space-y-4">
              <h3 className="text-sm font-semibold text-slate-200">Kondisi & Logika Emoticon</h3>
              
              <div className="space-y-3 font-sans">
                {/* Dry (<40) */}
                <div className={`p-2.5 rounded-xl border flex justify-between items-center text-xs ${humidity < 40 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-slate-950/20 border-transparent text-slate-400'}`}>
                  <div className="space-y-0.5">
                    <span className="font-semibold block">Kering (&lt; 40%)</span>
                    <span className="text-[10px] text-slate-400">Raut lelah murung bermulut datar kusam, warna kuning</span>
                  </div>
                  <span className={`px-2 py-1 text-[10px] uppercase font-mono font-bold rounded-lg ${humidity < 40 ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-600'}`}>Active</span>
                </div>

                {/* Normal (40-70) */}
                <div className={`p-2.5 rounded-xl border flex justify-between items-center text-xs ${humidity >= 40 && humidity <= 70 ? 'bg-emerald-500/10 border-emerald-500/30 font-medium' : 'bg-slate-950/20 border-transparent text-slate-400'}`}>
                  <div className="space-y-0.5">
                    <span className="font-semibold block">Normal (40% - 70%)</span>
                    <span className="text-[10px] text-slate-400">Tersenyum gembira, melayang tenang, warna hijau zamrud</span>
                  </div>
                  <span className={`px-2 py-1 text-[10px] uppercase font-mono font-bold rounded-lg ${humidity >= 40 && humidity <= 70 ? 'bg-emerald-500/20 text-emerald-400 font-bold' : 'bg-slate-800 text-slate-600'}`}>Active</span>
                </div>

                {/* Wet (&gt;70) */}
                <div className={`p-2.5 rounded-xl border flex justify-between items-center text-xs ${humidity > 70 ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-slate-950/20 border-transparent text-slate-400'}`}>
                  <div className="space-y-0.5">
                    <span className="font-semibold block">Lembap (&gt; 70%)</span>
                    <span className="text-[10px] text-slate-400">Bergerak ombak naik-turun ekspresi terkejut, warna biru sian</span>
                  </div>
                  <span className={`px-2 py-1 text-[10px] uppercase font-mono font-bold rounded-lg ${humidity > 70 ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-600'}`}>Active</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
