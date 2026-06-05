/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Mic, 
  Thermometer, 
  Droplets, 
  Settings, 
  Database, 
  Cpu, 
  LogOut, 
  User, 
  ChevronRight, 
  Terminal,
  Grid
} from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  userEmail: string | null;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  activeTab,
  setActiveTab,
  userEmail,
  onLogout,
}) => {
  // Navigation mapping
  const navigationItems = [
    {
      group: "Dashboard",
      icon: <Grid className="w-5 h-5 text-blue-400" />,
      submenus: [
        { name: "Dashboard Utama", tab: "dashboard" as ActiveTab, icon: <Grid className="w-4 h-4" /> },
      ]
    },
    {
      group: "Setting",
      icon: <Settings className="w-5 h-5 text-indigo-400" />,
      submenus: [
        { name: "Konfigurasi MQTT", tab: "konfigurasi-mqtt" as ActiveTab, icon: <Settings className="w-4 h-4" /> },
      ]
    },
    {
      group: "Static Data",
      icon: <Database className="w-5 h-5 text-teal-400" />,
      submenus: [
        { name: "Data Suhu", tab: "data-suhu" as ActiveTab, icon: <Database className="w-4 h-4" /> },
        { name: "Data Kelembapan", tab: "data-kelembapan" as ActiveTab, icon: <Database className="w-4 h-4" /> },
        { name: "Log MQTT", tab: "log-mqtt" as ActiveTab, icon: <Terminal className="w-4 h-4" /> },
      ]
    },
    {
      group: "Kontrol",
      icon: <Cpu className="w-5 h-5 text-rose-400" />,
      submenus: [
        { name: "Kontrol Relay", tab: "kontrol-relay" as ActiveTab, icon: <Cpu className="w-4 h-4" /> },
      ]
    }
  ];

  return (
    <>
      {/* Mobile background overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-72 h-full bg-slate-900 border-r border-slate-800/80 transition-transform duration-300 ease-in-out transform lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header Brand */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <Cpu className="w-5 h-5 text-blue-500 animate-pulse" />
            </div>
            <span className="font-sans font-semibold text-sm tracking-tight text-white uppercase">
              IoT Multi-Broker
            </span>
          </div>
          <button 
            type="button"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            onClick={onClose}
          >
            <ChevronRight className="w-5 h-5 rotate-180" />
          </button>
        </div>

        {/* User Profile Summary */}
        <div className="p-5 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center border border-blue-400/30">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-400 font-mono">Authed User</p>
              <p className="text-sm font-medium text-white truncate" title={userEmail || ''}>
                {userEmail || 'Anonymous'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigations List */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
          {navigationItems.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1.5">
              <div className="flex items-center gap-2 px-3 mb-2">
                {group.icon}
                <span className="text-xs font-mono font-semibold tracking-wider text-slate-400 uppercase">
                  {group.group}
                </span>
              </div>
              
              <div className="space-y-1 pl-1">
                {group.submenus.map((sub, sIdx) => {
                  const isActive = activeTab === sub.tab;
                  return (
                    <button
                      key={sIdx}
                      type="button"
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        isActive 
                          ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500' 
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                      }`}
                      onClick={() => {
                        setActiveTab(sub.tab);
                        onClose(); // Auto close on mobile click
                      }}
                    >
                      {sub.icon}
                      <span className="truncate">{sub.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/30">
          <button
            type="button"
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 rounded-xl transition-all"
            onClick={onLogout}
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Keluar Akun (Logout)</span>
          </button>
        </div>
      </aside>
    </>
  );
};
