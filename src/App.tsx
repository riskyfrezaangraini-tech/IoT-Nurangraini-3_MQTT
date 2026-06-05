/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  Cpu, 
  Lock, 
  Mail, 
  UserPlus, 
  ArrowRight,
  RefreshCw,
  LogOut,
  AlertCircle,
  Clock,
  Play,
  Grid
} from 'lucide-react';
import { auth } from './firebase';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DashboardView } from './components/DashboardView';
import { SettingView } from './components/SettingView';
import { StaticView } from './components/StaticView';
import { KontrolView } from './components/KontrolView';
import { MqttBrokerConfig, RelayState, SensorHistoryEntry, MqttLogEntry, ActiveTab } from './types';

export default function App() {
  // --- AUTH STATES ---
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authInitialized, setAuthInitialized] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // --- LAYOUT STATES ---
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // --- TELEMETRY STATES ---
  const [temperature, setTemperature] = useState(() => {
    const saved = localStorage.getItem('last_temp');
    return saved ? parseFloat(saved) : 26.5;
  });
  
  const [humidity, setHumidity] = useState(() => {
    const saved = localStorage.getItem('last_hum');
    return saved ? parseFloat(saved) : 58.0;
  });

  const [relays, setRelays] = useState<RelayState[]>(() => {
    const saved = localStorage.getItem('relay_states');
    if (saved) return JSON.parse(saved);
    return [
      { id: 1, status: 'OFF' },
      { id: 2, status: 'OFF' },
      { id: 3, status: 'OFF' },
      { id: 4, status: 'OFF' },
    ];
  });

  const [temperatureHistory, setTemperatureHistory] = useState<SensorHistoryEntry[]>(() => {
    const saved = localStorage.getItem('temp_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [humidityHistory, setHumidityHistory] = useState<SensorHistoryEntry[]>(() => {
    const saved = localStorage.getItem('hum_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [mqttLogs, setMqttLogs] = useState<MqttLogEntry[]>(() => {
    const saved = localStorage.getItem('mqtt_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [voiceLogs, setVoiceLogs] = useState<string[]>(() => {
    const saved = localStorage.getItem('voice_logs');
    return saved ? JSON.parse(saved) : [];
  });

  // --- MQTT BROKERS STATE ---
  const [brokers, setBrokers] = useState<MqttBrokerConfig[]>(() => {
    const stored = localStorage.getItem('mqtt_brokers');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        let changed = false;
        const migrated = parsed.map((b: any) => {
          const lowerName = (b.name || '').toLowerCase();
          
          if (lowerName.includes('flespi')) {
            if (b.username !== "8V697IXAa1zzvvbXsSXnYtvIxTUu39R9B8cVtr8ts" || b.websocketUrl !== "wss://mqtt.flespi.io") {
              changed = true;
              return {
                ...b,
                name: "flespi",
                websocketUrl: "wss://mqtt.flespi.io",
                port: 443,
                username: "8V697IXAa1zzvvbXsSXnYtvIxTUu39R9B8cVtr8ts",
                password: ""
              };
            }
          }
          else if (lowerName.includes('cedalo') || lowerName.includes('cadelo') || b.websocketUrl?.includes('cedalo')) {
            if (b.username !== "nur-web-client" || b.websocketUrl !== "wss://pf-9wudaiy80tsf164grgwl.cedalo.cloud/mqtt" || b.password !== "12345678" || b.clientId !== "nur-web-01") {
              changed = true;
              return {
                ...b,
                name: "Cedalo MQTT",
                websocketUrl: "wss://pf-9wudaiy80tsf164grgwl.cedalo.cloud/mqtt",
                port: 443,
                username: "nur-web-client",
                password: "12345678",
                clientId: "nur-web-01"
              };
            }
          }
          else if (lowerName.includes('shiftr') || b.websocketUrl?.includes('shiftr')) {
            if (b.username !== "nurrr" || b.websocketUrl !== "wss://nurrr.cloud.shiftr.io" || b.password !== "Abangaba11") {
              changed = true;
              return {
                ...b,
                name: "shiftr.io",
                websocketUrl: "wss://nurrr.cloud.shiftr.io",
                port: 443,
                username: "nurrr",
                password: "Abangaba11",
                clientId: `web_shiftr_${Math.floor(Math.random() * 90000 + 10000)}`
              };
            }
          }
          return b;
        });
        if (changed) {
          localStorage.setItem('mqtt_brokers', JSON.stringify(migrated));
          return migrated;
        }
        return parsed;
      } catch (e) {
        // Fallback to default
      }
    }
    
    // Default placeholder-friendly configurations
    return [
      {
        name: "flespi",
        websocketUrl: "wss://mqtt.flespi.io",
        port: 443,
        username: "8V697IXAa1zzvvbXsSXnYtvIxTUu39R9B8cVtr8ts",
        password: "",
        clientId: `web_flespi_${Math.floor(Math.random() * 90000 + 10000)}`,
        baseTopic: "gusliyanza/iot-multibroker",
        connected: false
      },
      {
        name: "Cedalo MQTT",
        websocketUrl: "wss://pf-9wudaiy80tsf164grgwl.cedalo.cloud/mqtt",
        port: 443,
        username: "nur-web-client",
        password: "12345678",
        clientId: "nur-web-01",
        baseTopic: "gusliyanza/iot-multibroker",
        connected: false
      },
      {
        name: "shiftr.io",
        websocketUrl: "wss://nurrr.cloud.shiftr.io",
        port: 443,
        username: "nurrr",
        password: "Abangaba11",
        clientId: `web_shiftr_${Math.floor(Math.random() * 90000 + 10000)}`,
        baseTopic: "gusliyanza/iot-multibroker",
        connected: false
      }
    ];
  });

  // Keep ref of MQTT clients to close on unmount/reconnects
  const currentClientsRef = useRef<Record<string, any>>({});

  // --- PERSISTENCE WRAPPERS ---
  const saveRelays = (nextRelays: RelayState[]) => {
    setRelays(nextRelays);
    localStorage.setItem('relay_states', JSON.stringify(nextRelays));
  };

  const addMqttLog = (broker: string, type: MqttLogEntry['type'], message: string) => {
    const newEntry: MqttLogEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString('id-ID'),
      broker,
      type,
      message,
    };
    setMqttLogs((prev) => {
      const updated = [newEntry, ...prev].slice(0, 150); // limit 150 log records
      localStorage.setItem('mqtt_logs', JSON.stringify(updated));
      return updated;
    });
  };

  const addTempHistory = (broker: string, val: number) => {
    const newEntry: SensorHistoryEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleString('id-ID'),
      broker,
      value: val,
    };
    setTemperatureHistory((prev) => {
      const updated = [newEntry, ...prev].slice(0, 100); // limit 100 records
      localStorage.setItem('temp_history', JSON.stringify(updated));
      return updated;
    });
  };

  const addHumHistory = (broker: string, val: number) => {
    const newEntry: SensorHistoryEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleString('id-ID'),
      broker,
      value: val,
    };
    setHumidityHistory((prev) => {
      const updated = [newEntry, ...prev].slice(0, 100); // limit 100 records
      localStorage.setItem('hum_history', JSON.stringify(updated));
      return updated;
    });
  };

  // --- FIREBASE AUTHENTICATION FLOWS ---
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthInitialized(true);
    });
    return () => unsub();
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    
    // Blank validation
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError("Lengkapi data email dan password untuk login atau register.");
      return;
    }
    
    setAuthLoading(true);
    try {
      if (isRegisterMode) {
        // Registering a new account
        await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        alert("Pendaftaran akun berhasil! Mengarahkan ke dashboard...");
      } else {
        // Sign in
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/invalid-credential') {
        setAuthError("Kredensial salah. Silakan coba kembali dengan kata sandi yang sesuai.");
      } else if (err.code === 'auth/email-already-in-use') {
        setAuthError("Email sudah terdaftar. Gunakan email lain atau langsung log in.");
      } else if (err.code === 'auth/weak-password') {
        setAuthError("Kata sandi terlalu lemah. Minimal di atas 6 karakter.");
      } else {
        setAuthError(err.message || "Gagal mengotentikasi akun Anda.");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (confirm("Apakah Anda yakin ingin keluar dari dashboad IoT?")) {
      try {
        await signOut(auth);
        setActiveTab('voice'); // reset tab index
      } catch (err) {
        console.error(err);
      }
    }
  };

  // --- MQTT CONNECT MODULES ---
  const connectAllBrokers = async () => {
    // Dynamic import to prevent SSR/bundle loading issues
    const mqttModule = await import('mqtt');
    const mqtt = mqttModule.default;

    // Disconnect existing clients
    Object.values(currentClientsRef.current).forEach((client) => {
      try {
        (client as any).end();
      } catch (e) {
        console.warn(e);
      }
    });
    currentClientsRef.current = {};

    brokers.forEach((brokerConfig, idx) => {
      const { name, websocketUrl, port, username, password, clientId, baseTopic } = brokerConfig;
      
      if (!websocketUrl) return;

      addMqttLog(name, 'INFO', `Membuka jembatan WebSocket ke ${websocketUrl}:${port}...`);

      try {
        // Setup connection option objects
        const options: any = {
          clientId: clientId || `client_${Math.random().toString(16).slice(2,8)}`,
          clean: true,
          reconnectPeriod: 10000,
          connectTimeout: 7000,
          rejectUnauthorized: false
        };

        if (username) options.username = username;
        if (password) options.password = password;

        // Force exact path specification if present in WebSocket URL (essential for Cedalo broker /mqtt path)
        if (websocketUrl.startsWith('ws://') || websocketUrl.startsWith('wss://')) {
          try {
            const parsedUrl = new URL(websocketUrl);
            if (parsedUrl.pathname && parsedUrl.pathname !== '/') {
              options.path = parsedUrl.pathname;
            }
          } catch (e) {
            if (websocketUrl.includes('/mqtt')) {
              options.path = '/mqtt';
            }
          }
        } else {
          options.port = port;
        }

        const client = mqtt.connect(websocketUrl, options);

        client.on('connect', () => {
          // Update connected state
          setBrokers((prev) => {
            const next = [...prev];
            next[idx] = { ...next[idx], connected: true, error: undefined };
            localStorage.setItem('mqtt_brokers', JSON.stringify(next));
            return next;
          });

          addMqttLog(name, 'CONNECT', `Koneksi sukses! Tersambung ke broker.`);

          // Subscribe to sensor and relay state topics
          const sensorTopic = `${baseTopic}/sensor`;
          const relayStateTopicPattern = `${baseTopic}/relay/+/state`;
          const voiceCmdTopic = `${baseTopic}/voice/cmd`;
          const logTopic = `${baseTopic}/log`;

          client.subscribe([sensorTopic, relayStateTopicPattern, voiceCmdTopic, logTopic], (err) => {
            if (err) {
              addMqttLog(name, 'ERROR', `Gagal subscribe topik utama: ${err.message}`);
            } else {
              addMqttLog(name, 'SUBSCRIBE', `Selesai subscribe topik data sensor, relay, log & suara.`);
            }
          });
        });

        client.on('message', (topic, payload) => {
          const payloadString = payload.toString();
          
          if (topic.endsWith('/sensor')) {
            try {
              const parsed = JSON.parse(payloadString);
              if (typeof parsed.temperature === 'number' && typeof parsed.humidity === 'number') {
                setTemperature(parsed.temperature);
                setHumidity(parsed.humidity);
                localStorage.setItem('last_temp', String(parsed.temperature));
                localStorage.setItem('last_hum', String(parsed.humidity));
                
                addTempHistory(name, parsed.temperature);
                addHumHistory(name, parsed.humidity);
                addMqttLog(name, 'INFO', `Data Sensor Masuk: Temp ${parsed.temperature}°C, Humidity ${parsed.humidity}%`);
              }
            } catch (err) {
              // Not structured as JSON, parse values roughly
              addMqttLog(name, 'INFO', `Raw Data Sensor: ${payloadString}`);
            }
          } 
          else if (topic.includes('/relay/') && topic.endsWith('/state')) {
            const match = topic.match(/\/relay\/(\d+)\/state/);
            if (match) {
              const relayId = parseInt(match[1]);
              const stateValue = payloadString === 'ON' ? 'ON' : 'OFF';

              setRelays((prev) => {
                const next = prev.map((r) => r.id === relayId ? { ...r, status: stateValue } : r);
                localStorage.setItem('relay_states', JSON.stringify(next));
                return next;
              });

              addMqttLog(name, 'RELAY', `Status Relay ${relayId} berubah menjadi ${stateValue} dari Broker.`);
            }
          }
          else if (topic.endsWith('/voice/cmd')) {
            addMqttLog(name, 'VOICE', `Perintah suara diterima: "${payloadString}"`);
          }
          else if (topic.endsWith('/log')) {
            addMqttLog(name, 'INFO', `Remote Log: ${payloadString}`);
          }
        });

        client.on('error', (err) => {
          addMqttLog(name, 'ERROR', `Gagal terkoneksi: ${err.message}`);
          setBrokers((prev) => {
            const next = [...prev];
            next[idx] = { ...next[idx], connected: false, error: err.message };
            return next;
          });
        });

        client.on('close', () => {
          setBrokers((prev) => {
            const next = [...prev];
            if (next[idx].connected) {
              next[idx] = { ...next[idx], connected: false };
              addMqttLog(name, 'DISCONNECT', `Koneksi broker ditutup oleh host server.`);
            }
            return next;
          });
        });

        currentClientsRef.current[name] = client;
      } catch (err: any) {
        addMqttLog(name, 'ERROR', `Eksepsi setup: ${err.message || err}`);
      }
    });
  };

  // Trigger setup on login
  useEffect(() => {
    if (currentUser) {
      connectAllBrokers();
    }
    return () => {
      Object.values(currentClientsRef.current).forEach((client) => {
        try {
          (client as any).end();
        } catch (e) {
          console.warn(e);
        }
      });
    };
  }, [currentUser]);

  // --- RECONNECT ACTION ---
  const handleReconnectAll = () => {
    addMqttLog('System', 'INFO', 'Memicu penyambungan ulang massal untuk semua jaringan broker...');
    connectAllBrokers();
  };

  // --- SAVE INDIVIDUAL BROKER FROM SETTINGS ---
  const handleSaveConfig = (index: number, newConfig: Partial<MqttBrokerConfig>) => {
    const nextList = [...brokers];
    nextList[index] = {
      ...nextList[index],
      ...newConfig,
      connected: false // reset connection trigger state
    };
    setBrokers(nextList);
    localStorage.setItem('mqtt_brokers', JSON.stringify(nextList));
    
    // Trigger reconnection
    setTimeout(() => {
      connectAllBrokers();
    }, 400);
  };

  // --- RESET TO ORIGINAL PLACEHOLDERS ---
  const handleResetConfigs = () => {
    localStorage.removeItem('mqtt_brokers');
    localStorage.removeItem('relay_states');
    localStorage.removeItem('temp_history');
    localStorage.removeItem('hum_history');
    localStorage.removeItem('mqtt_logs');
    localStorage.removeItem('voice_logs');
    localStorage.removeItem('last_temp');
    localStorage.removeItem('last_hum');
  };

  // --- TEST CONNECTION (PING PING) ---
  const handleTestConnection = async (brokerName: string): Promise<boolean> => {
    const broker = brokers.find((b) => b.name === brokerName);
    if (!broker || !broker.websocketUrl) return false;

    const mqttModule = await import('mqtt');
    const mqtt = mqttModule.default;

    return new Promise((resolve) => {
      let tempClient: any = null;
      let resolved = false;

      const finish = (result: boolean) => {
        if (resolved) return;
        resolved = true;
        if (tempClient) {
          try { tempClient.end(); } catch(e){}
        }
        resolve(result);
      };

      try {
        tempClient = mqtt.connect(broker.websocketUrl, {
          port: broker.port,
          clientId: `test_${Math.floor(Math.random() * 1000)}`,
          username: broker.username,
          password: broker.password,
          connectTimeout: 5000,
          reconnectPeriod: 0, // do not reconnect
          rejectUnauthorized: false
        });

        tempClient.on('connect', () => {
          finish(true);
        });

        tempClient.on('error', () => {
          finish(false);
        });

        tempClient.on('close', () => {
          finish(false);
        });

        // Timeout fallback
        setTimeout(() => {
          finish(false);
        }, 5500);

      } catch (err) {
        finish(false);
      }
    });
  };

  // --- PUBLISH BROADCASTER UTILITY (Kirim Ke Semua Broker) ---
  const publishToAllBrokers = (subTopic: string, payload: string) => {
    const totalClients = Object.keys(currentClientsRef.current).length;
    addMqttLog('Multi-Publisher', 'PUBLISH', `Broadcast pesan "${payload}" ke subtopik ".../${subTopic}"`);

    // Loop client and publish
    brokers.forEach((broker) => {
      const client = currentClientsRef.current[broker.name];
      const fullTopic = `${broker.baseTopic}/${subTopic}`;
      
      if (client && broker.connected) {
        client.publish(fullTopic, payload, { qos: 0 }, (err: any) => {
          if (err) {
            addMqttLog(broker.name, 'ERROR', `Gagal publish ke ${fullTopic}: ${err.message}`);
          } else {
            addMqttLog(broker.name, 'INFO', `Publish OK: [${fullTopic}] → "${payload}"`);
          }
        });
      } else {
        // Log client simulation fallback of communication
        addMqttLog(`Local Simulation [${broker.name}]`, 'INFO', `Payload simulasi terkirim [${fullTopic}] → "${payload}"`);
      }
    });
  };

  // --- REALTIME ACTUATOR HANDLERS ---
  const handleTriggerRelay = (relayId: number, status: 'ON' | 'OFF') => {
    const subTopic = `relay/${relayId}/set`;
    publishToAllBrokers(subTopic, status);

    // Prompt states update locally immediately to ensure instant feel
    const nextRelays = relays.map((r) => r.id === relayId ? { ...r, status } : r);
    saveRelays(nextRelays);
  };

  const handleTriggerAllRelays = (status: 'ON' | 'OFF') => {
    addMqttLog('Macro Control', 'INFO', `Memicu aksi total: Ubah semua relay ke ${status}`);
    
    // Publish to all separate relay topics
    for (let i = 1; i <= 4; i++) {
      const subTopic = `relay/${i}/set`;
      publishToAllBrokers(subTopic, status);
    }

    // Force updates visually
    const nextRelays = relays.map((r) => ({ ...r, status: status }));
    saveRelays(nextRelays);
  };

  const handleTriggerVariation = (variationType: 'VARIASI1' | 'VARIASI2') => {
    publishToAllBrokers('mode/set', variationType);
    addMqttLog('Macro Control', 'PUBLISH', `Mode animasi "${variationType}" diaktifkan.`);

    // Perform gorgeous visual blinking simulation for UI relays!
    if (variationType === 'VARIASI1') {
      // Wave sequence: turn ON 1 by 1
      handleTriggerAllRelays('OFF');
      const sequence = [1, 2, 3, 4];
      sequence.forEach((id, index) => {
        setTimeout(() => {
          // Turn and save state
          setRelays((prev) => {
            const next = prev.map((r) => r.id === id ? { ...r, status: 'ON' } : r);
            localStorage.setItem('relay_states', JSON.stringify(next));
            return next;
          });
          addMqttLog('Simulation Wave', 'INFO', `Relay ${id} menyala gaul.`);
        }, (index + 1) * 800);
      });
    } else {
      // Strobe flickering: flicker together
      let toggle = false;
      const interval = setInterval(() => {
        toggle = !toggle;
        const stateStr = toggle ? 'ON' as 'ON' | 'OFF' : 'OFF' as 'ON' | 'OFF';
        setRelays((prev) => prev.map((r) => ({ ...r, status: stateStr })));
      }, 400);

      setTimeout(() => {
        clearInterval(interval);
        handleTriggerAllRelays('OFF');
      }, 3500);
    }
  };

  // --- WEB SPEECH PARSER / COMMAND TRANSLATION ---
  const handleVoiceCommandRecognized = (rawCmd: string) => {
    const cmd = rawCmd.toLowerCase().trim();
    
    // Save to voice logs
    setVoiceLogs((prev) => {
      const next = [rawCmd, ...prev].slice(0, 30);
      localStorage.setItem('voice_logs', JSON.stringify(next));
      return next;
    });

    // Broadcast raw text on voice cmd topic
    publishToAllBrokers('voice/cmd', rawCmd);

    // Match patterns
    if (cmd.includes('nyalakan relay 1')) {
      handleTriggerRelay(1, 'ON');
    } else if (cmd.includes('matikan relay 1')) {
      handleTriggerRelay(1, 'OFF');
    } else if (cmd.includes('nyalakan relay 2')) {
      handleTriggerRelay(2, 'ON');
    } else if (cmd.includes('matikan relay 2')) {
      handleTriggerRelay(2, 'OFF');
    } else if (cmd.includes('nyalakan relay 3')) {
      handleTriggerRelay(3, 'ON');
    } else if (cmd.includes('matikan relay 3')) {
      handleTriggerRelay(3, 'OFF');
    } else if (cmd.includes('nyalakan relay 4')) {
      handleTriggerRelay(4, 'ON');
    } else if (cmd.includes('matikan relay 4')) {
      handleTriggerRelay(4, 'OFF');
    } else if (cmd.includes('nyalakan semua dll') || cmd.includes('nyalakan semua relay') || cmd.includes('hidupkan semua')) {
      handleTriggerAllRelays('ON');
    } else if (cmd.includes('matikan semua dll') || cmd.includes('matikan semua relay') || cmd.includes('padamkan semua')) {
      handleTriggerAllRelays('OFF');
    } else if (cmd.includes('jalankan variasi 1') || cmd.includes('variasi satu') || cmd.includes('mulai variasi 1')) {
      handleTriggerVariation('VARIASI1');
    } else if (cmd.includes('jalankan variasi 2') || cmd.includes('variasi dua') || cmd.includes('mulai variasi 2')) {
      handleTriggerVariation('VARIASI2');
    } else if (cmd.includes('baca suhu') || cmd.includes('baca temperature')) {
      // verbal read is handled directly in DashboardView via synthesis
      addMqttLog('Voice Service', 'INFO', `Aksi: Membacakan Nilai Suhu (${temperature.toFixed(1)}°C)`);
    } else if (cmd.includes('baca kelembapan') || cmd.includes('baca kelembaban')) {
      // verbal read in DashboardView
      addMqttLog('Voice Service', 'INFO', `Aksi: Membacakan Nilai Kelembapan (${humidity.toFixed(1)}%)`);
    } else {
      addMqttLog('Voice Service', 'INFO', `Kalimat "${rawCmd}" dikenali tetapi belum terdaftar dalam command mapping.`);
    }
  };

  // --- SENSOR SIMULATION TIMER ---
  useEffect(() => {
    let timer: any = null;
    
    // Only run simulator if logged in
    if (currentUser) {
      timer = setInterval(() => {
        // Toggle simulator values subtly
        const deltaTemp = (Math.random() - 0.5) * 0.8;
        const deltaHum = (Math.random() - 0.5) * 1.5;

        setTemperature((prev) => {
          const next = Math.max(16, Math.min(42, prev + deltaTemp));
          localStorage.setItem('last_temp', String(next));
          
          // periodic random log mimicking sensor push from a broker
          const randomBroker = brokers[Math.floor(Math.random() * brokers.length)].name;
          addTempHistory(randomBroker, next);
          return next;
        });

        setHumidity((prev) => {
          const next = Math.max(20, Math.min(98, prev + deltaHum));
          localStorage.setItem('last_hum', String(next));

          // periodic random log
          const randomBroker = brokers[Math.floor(Math.random() * brokers.length)].name;
          addHumHistory(randomBroker, next);
          
          // Push mimicking logs
          addMqttLog(randomBroker, 'INFO', `Telemetri sensor masuk berkala: Suhu ${temperature.toFixed(1)}°C, Kelembapan ${next.toFixed(1)}%`);
          return next;
        });

      }, 10000); // Feed every 10 seconds
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [currentUser, brokers, temperature, humidity]);

  // --- STATS PURGES ACTIONS ---
  const handleClearData = (dataType: 'suhu' | 'kelembapan' | 'logs') => {
    if (dataType === 'suhu') {
      setTemperatureHistory([]);
      localStorage.removeItem('temp_history');
      addMqttLog('System', 'INFO', 'Mengosongkan history sensor Suhu lokal.');
    } else if (dataType === 'kelembapan') {
      setHumidityHistory([]);
      localStorage.removeItem('hum_history');
      addMqttLog('System', 'INFO', 'Mengosongkan history sensor Kelembapan lokal.');
    } else {
      setMqttLogs([]);
      localStorage.removeItem('mqtt_logs');
    }
  };

  // --- EARLY LOADING BOUNDARY ---
  if (!authInitialized) {
    return (
      <div className="min-h-screen bg-[#070b13] flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
          <p className="text-slate-400 text-xs font-mono">Menginisialisasi Firebase Auth...</p>
        </div>
      </div>
    );
  }

  // --- SCREEN 1: LOGIN WRAPPER CARD ---
  if (!currentUser) {
    return (
      <main className="min-h-screen relative bg-[#06090f] flex items-center justify-center p-4 overflow-hidden font-sans">
        {/* Subtle decorative glowing background light filters */}
        <div className="absolute top-1/4 left-1/4 w-[280px] h-[280px] bg-blue-500/10 rounded-full filter blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[340px] h-[340px] bg-indigo-500/10 rounded-full filter blur-[120px]" />

        <div className="w-full max-w-md relative z-10 space-y-6">
          
          {/* Brand header */}
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-500 shadow-inner">
              <Cpu className="w-8 h-8 animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight leading-snug">
              IoT Multi-Broker Control
            </h1>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Dashboard modern monitoring suhu/kelembapan dan kendali multi-broker ESP32 DevKit.
            </p>
          </div>

          {/* Form container */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 backdrop-blur-md shadow-2xl relative overflow-hidden">
            
            <div className="mb-4">
              <h2 className="text-lg font-bold text-white">
                {isRegisterMode ? 'Pendaftaran Akun Baru' : 'Masuk ke Dashboard'}
              </h2>
              <p className="text-xs text-slate-400">
                {isRegisterMode ? 'Lengkapi data untuk mendaftar Firebase Auth' : 'Masukkan email & password akun terdaftar'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-semibold block">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-950/40 border border-slate-800 focus:border-blue-500 text-slate-100 rounded-xl outline-none text-xs md:text-sm transition-colors"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-semibold block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-950/40 border border-slate-800 focus:border-blue-500 text-slate-100 rounded-xl outline-none text-xs md:text-sm transition-colors"
                  />
                </div>
              </div>

              {/* Display errors cleanly */}
              {authError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{authError}</p>
                </div>
              )}

              {/* Action buttons */}
              <div className="space-y-3 pt-2">
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold text-xs md:text-sm rounded-xl transition-all shadow-lg shadow-blue-600/15 cursor-pointer"
                >
                  {authLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>{isRegisterMode ? 'Daftar Sekarang' : 'Masuk Dashboard'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Switch Login / Sign up screens */}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(!isRegisterMode);
                    setAuthError(null);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 text-xs text-slate-400 hover:text-slate-300 transition-colors bg-transparent border-none outline-none cursor-pointer"
                >
                  {isRegisterMode ? (
                    <>
                      <span>Sudah punya akun?</span>
                      <span className="text-blue-400 font-semibold">Tinggal Log In</span>
                    </>
                  ) : (
                    <>
                      <span>Belum punya akun?</span>
                      <span className="text-blue-400 font-semibold">Daftar Baru Berkas</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick credentials helper for development testing comfort */}
            <div className="mt-4 pt-4 border-t border-slate-800/80 text-[10px] font-mono text-slate-500 flex flex-col gap-1 text-center bg-slate-950/20 p-2.5 rounded-lg">
              <span className="text-slate-400 font-sans block font-semibold">Credential Pintasan Tes:</span>
              <span>Email: <strong className="text-slate-300">iot@admin.com</strong></span>
              <span>Sandi: <strong className="text-slate-300">123456</strong></span>
            </div>

          </div>

          {/* Secure lock summary footer */}
          <p className="text-[10px] text-center text-slate-600 font-mono">
            Firebase Authentication Secured Protocol
          </p>
        </div>
      </main>
    );
  }

  // --- SCREEN 2: MAIN DASHBOARD ROUTER ---
  return (
    <div className="min-h-screen bg-[#06090f] text-slate-100 flex font-sans">
      
      {/* 1. Sidebar Panel Nav Panel */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userEmail={currentUser.email}
        onLogout={handleLogout}
      />

      {/* 2. Main content area blocks */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        
        {/* Top Header details */}
        <Topbar
          onToggleSidebar={() => setSidebarOpen(true)}
          userEmail={currentUser.email}
          brokers={brokers}
          onReconnectAll={handleReconnectAll}
        />

        {/* Content canvas scrolling panels */}
        <main className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto max-w-7xl w-full mx-auto">
          {/* A. Dynamic Dashboard Voice / Temperature / Humidity tab view router */}
          {(activeTab === 'dashboard' || activeTab === 'voice' || activeTab === 'suhu' || activeTab === 'kelembapan') && (
            <DashboardView
              activeTab={activeTab}
              temperature={temperature}
              humidity={humidity}
              onVoiceCommandRecognized={handleVoiceCommandRecognized}
              voiceLogs={voiceLogs}
            />
          )}

          {/* B. Settings Broker configurations views */}
          {activeTab === 'konfigurasi-mqtt' && (
            <SettingView
              brokers={brokers}
              onSaveConfig={handleSaveConfig}
              onResetConfigs={handleResetConfigs}
              onTestConnection={handleTestConnection}
            />
          )}

          {/* C. Data History logs grids */}
          {(activeTab === 'data-suhu' || activeTab === 'data-kelembapan' || activeTab === 'log-mqtt') && (
            <StaticView
              activeTab={activeTab}
              temperatureHistory={temperatureHistory}
              humidityHistory={humidityHistory}
              mqttLogs={mqttLogs}
              onClearData={handleClearData}
            />
          )}

          {/* D. Actuators controlling grids */}
          {activeTab === 'kontrol-relay' && (
            <KontrolView
              relays={relays}
              brokers={brokers}
              onTriggerRelay={handleTriggerRelay}
              onTriggerAllRelays={handleTriggerAllRelays}
              onTriggerVariation={handleTriggerVariation}
            />
          )}
        </main>
      </div>
    </div>
  );
}
