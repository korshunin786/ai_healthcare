import React from "react";
import {
  Activity,
  AlertTriangle,
  PhoneCall,
  CalendarCheck,
  LayoutDashboard,
  Share2,
  MessageSquare,
  QrCode,
  Globe,
  CheckCircle2,
} from "lucide-react";
import { ChannelType, ClinicStats } from "../types";

interface HeaderProps {
  activeTab: "chat" | "booking" | "confirmation" | "dashboard" | "integrations";
  setActiveTab: (tab: "chat" | "booking" | "confirmation" | "dashboard" | "integrations") => void;
  channel: ChannelType;
  setChannel: (channel: ChannelType) => void;
  stats: ClinicStats | null;
  onEmergencyTrigger: () => void;
  confirmedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  channel,
  setChannel,
  stats,
  onEmergencyTrigger,
  confirmedCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      {/* Top Emergency & Clinic Banner */}
      <div className="bg-slate-900 text-slate-100 text-xs px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 bg-rose-500/20 text-rose-300 font-semibold px-2 py-0.5 rounded-full border border-rose-500/30 text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
            LIVE TRIAGE ACTIVE
          </span>
          <span className="text-slate-300 hidden sm:inline">
            Solving clinic overcrowding with AI dynamic triage, urgent fast-tracking & 911 redirection
          </span>
        </div>

        <div className="flex items-center gap-3">
          {stats && (
            <div className="hidden md:flex items-center gap-2 text-slate-300">
              <span className="text-emerald-400 font-medium">-{stats.clinicCapacityRelief} Unnecessary Walk-ins</span>
              <span className="text-slate-600">|</span>
              <span className="text-sky-300 font-medium">{stats.totalTriaged} Triaged Today</span>
            </div>
          )}
          <button
            onClick={onEmergencyTrigger}
            id="header-emergency-hotline-btn"
            className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white px-2.5 py-0.5 rounded-md font-medium text-[11px] transition-colors shadow-xs cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-white" />
            <span>Emergency SOS Protocol</span>
          </button>
        </div>
      </div>

      {/* Main Header Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Logo & Clinical Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 flex items-center justify-center text-white shadow-sm shadow-sky-500/20">
                <Activity className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold tracking-tight text-slate-900">
                    AegisHealth <span className="text-sky-600 font-extrabold">Triage AI</span>
                  </h1>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                    Clinical Grade v3.7
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-normal">
                  Intelligent Patient Pre-Diagnosis • Dynamic Follow-up • Multi-Channel Scheduling
                </p>
              </div>
            </div>

            {/* Mobile Channel Badge */}
            <div className="md:hidden">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md bg-slate-100 text-slate-700">
                {channel === "website" && <Globe className="w-3 h-3 text-sky-600" />}
                {channel === "whatsapp" && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
                {channel === "facebook" && <span className="w-2 h-2 rounded-full bg-blue-500" />}
                {channel.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Center / Right: Channel Switcher & Navigation */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Channel Switcher (Website / WhatsApp / Facebook) */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <span className="text-[11px] font-medium text-slate-500 px-2 hidden lg:inline">
                Channel:
              </span>
              <button
                id="channel-website-btn"
                onClick={() => setChannel("website")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  channel === "website"
                    ? "bg-white text-sky-700 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="Website & Widget Chat"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Web Portal</span>
              </button>
              <button
                id="channel-whatsapp-btn"
                onClick={() => setChannel("whatsapp")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  channel === "whatsapp"
                    ? "bg-emerald-600 text-white shadow-xs font-semibold"
                    : "text-slate-600 hover:text-emerald-700"
                }`}
                title="WhatsApp Business Assistant"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                <span>WhatsApp</span>
              </button>
              <button
                id="channel-facebook-btn"
                onClick={() => setChannel("facebook")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  channel === "facebook"
                    ? "bg-blue-600 text-white shadow-xs font-semibold"
                    : "text-slate-600 hover:text-blue-700"
                }`}
                title="Facebook Messenger Bot"
              >
                <span className="w-2 h-2 rounded-full bg-blue-300" />
                <span>Messenger</span>
              </button>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                id="nav-chat-btn"
                onClick={() => setActiveTab("chat")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === "chat"
                    ? "bg-sky-600 text-white shadow-xs"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>AI Triage</span>
              </button>

              <button
                id="nav-booking-btn"
                onClick={() => setActiveTab("booking")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === "booking"
                    ? "bg-sky-600 text-white shadow-xs"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>Book Slot</span>
              </button>

              <button
                id="nav-confirmation-btn"
                onClick={() => setActiveTab("confirmation")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all relative ${
                  activeTab === "confirmation"
                    ? "bg-sky-600 text-white shadow-xs"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Pass & SMS</span>
                {confirmedCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-teal-500 text-white text-[10px] flex items-center justify-center font-bold">
                    {confirmedCount}
                  </span>
                )}
              </button>

              <button
                id="nav-dashboard-btn"
                onClick={() => setActiveTab("dashboard")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === "dashboard"
                    ? "bg-sky-600 text-white shadow-xs"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Clinic Queue</span>
              </button>

              <button
                id="nav-integrations-btn"
                onClick={() => setActiveTab("integrations")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === "integrations"
                    ? "bg-sky-600 text-white shadow-xs"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Integrations</span>
              </button>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};
