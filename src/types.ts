/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MqttBrokerConfig {
  name: string; // flespi, Cedalo MQTT, shiftr.io
  websocketUrl: string;
  port: number;
  username: string;
  password?: string; // Not hardcoded, can be configured in UI and saved in localStorage
  clientId: string;
  baseTopic: string;
  connected: boolean;
  error?: string;
}

export interface RelayState {
  id: number; // 1, 2, 3, 4
  status: 'ON' | 'OFF';
}

export interface SensorData {
  temperature: number;
  humidity: number;
  timestamp: string;
}

export interface SensorHistoryEntry {
  id: string;
  timestamp: string;
  broker: string;
  value: number;
}

export interface MqttLogEntry {
  id: string;
  timestamp: string;
  broker: string;
  type: 'CONNECT' | 'DISCONNECT' | 'ERROR' | 'PUBLISH' | 'SUBSCRIBE' | 'VOICE' | 'RELAY' | 'INFO';
  message: string;
}

export type ActiveTab = 
  | 'dashboard'
  | 'voice' 
  | 'suhu' 
  | 'kelembapan' 
  | 'konfigurasi-mqtt' 
  | 'data-suhu' 
  | 'data-kelembapan' 
  | 'log-mqtt' 
  | 'kontrol-relay';
