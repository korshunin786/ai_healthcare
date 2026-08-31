import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { ChatTriage } from "./components/ChatTriage";
import { BookingView } from "./components/BookingView";
import { ConfirmationView } from "./components/ConfirmationView";
import { ClinicDashboard } from "./components/ClinicDashboard";
import { IntegrationHub } from "./components/IntegrationHub";
import { EmergencyModal } from "./components/EmergencyModal";
import { ChannelType, TriageResult, Appointment, NotificationLog, ClinicStats } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<"chat" | "booking" | "confirmation" | "dashboard" | "integrations">("chat");
  const [channel, setChannel] = useState<ChannelType>("website");
  const [triageData, setTriageData] = useState<TriageResult | null>(null);
  const [chiefComplaint, setChiefComplaint] = useState<string>("General symptom consultation");
  const [latestAppointment, setLatestAppointment] = useState<Appointment | null>(null);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [stats, setStats] = useState<ClinicStats | null>(null);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [emergencyReason, setEmergencyReason] = useState("");
  const [confirmedCount, setConfirmedCount] = useState(1);

  // Fetch initial clinic stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (e) {
        console.error("Failed to load stats:", e);
      }
    };
    fetchStats();
  }, []);

  const handleProceedToBooking = (triage: TriageResult, complaint: string) => {
    setTriageData(triage);
    setChiefComplaint(complaint);
    setActiveTab("booking");
  };

  const handleBookingSuccess = (appointment: Appointment) => {
    setLatestAppointment(appointment);
    setConfirmedCount((prev) => prev + 1);
    setActiveTab("confirmation");
  };

  const handleTriggerEmergency = (reason: string) => {
    setEmergencyReason(reason);
    setIsEmergencyModalOpen(true);
  };

  const handleSelectAppointmentForPass = (apt: Appointment) => {
    setLatestAppointment(apt);
    setActiveTab("confirmation");
  };

  return (
    <div className="min-h-screen bg-slate-100/70 flex flex-col font-sans antialiased text-slate-900 selection:bg-sky-500 selection:text-white">
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        channel={channel}
        setChannel={setChannel}
        stats={stats}
        onEmergencyTrigger={() =>
          handleTriggerEmergency("User activated SOS emergency protocol manually.")
        }
        confirmedCount={confirmedCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-12">
        {activeTab === "chat" && (
          <ChatTriage
            channel={channel}
            onProceedToBooking={handleProceedToBooking}
            onTriggerEmergency={handleTriggerEmergency}
          />
        )}

        {activeTab === "booking" && (
          <BookingView
            initialTriage={triageData}
            chiefComplaint={chiefComplaint}
            channel={channel}
            onBookingSuccess={handleBookingSuccess}
            onBackToChat={() => setActiveTab("chat")}
          />
        )}

        {activeTab === "confirmation" && (
          <ConfirmationView
            appointment={latestAppointment}
            notifications={notifications}
            onBookAnother={() => {
              setTriageData(null);
              setActiveTab("chat");
            }}
            onViewQueue={() => setActiveTab("dashboard")}
          />
        )}

        {activeTab === "dashboard" && (
          <ClinicDashboard
            stats={stats}
            onSelectAppointmentForPass={handleSelectAppointmentForPass}
          />
        )}

        {activeTab === "integrations" && (
          <IntegrationHub
            onSwitchChannel={(ch) => {
              setChannel(ch);
              setActiveTab("chat");
            }}
          />
        )}
      </main>

      {/* Emergency Redirection Modal */}
      <EmergencyModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        reason={emergencyReason}
        onContinueToClinicBooking={() => {
          setIsEmergencyModalOpen(false);
          setActiveTab("booking");
        }}
      />

      {/* Persistent Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">AegisHealth AI Triage Platform</span>
            <span>•</span>
            <span>Solving Outpatient Overcrowding</span>
          </div>
          <p className="text-[11px] text-slate-400">
            For life-threatening emergencies, always dial 911 or visit your nearest Emergency Department immediately.
          </p>
        </div>
      </footer>
    </div>
  );
}
