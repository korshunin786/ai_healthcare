import React, { useState } from "react";
import {
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  QrCode,
  Smartphone,
  Mail,
  Share2,
  Download,
  Printer,
  CalendarPlus,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  FileText,
  User,
  Phone,
  Building2,
  ShieldCheck,
} from "lucide-react";
import { Appointment, NotificationLog } from "../types";

interface ConfirmationViewProps {
  appointment: Appointment | null;
  notifications: NotificationLog[];
  onBookAnother: () => void;
  onViewQueue: () => void;
}

export const ConfirmationView: React.FC<ConfirmationViewProps> = ({
  appointment,
  notifications,
  onBookAnother,
  onViewQueue,
}) => {
  const [activePreview, setActivePreview] = useState<"sms" | "email" | "whatsapp">("sms");
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  // Fallback demo appointment if none selected
  const activeApt: Appointment = appointment || {
    id: "APT-8821",
    patientName: "Alex Morgan",
    patientEmail: "alex.morgan@example.com",
    patientPhone: "+1 (555) 432-8921",
    patientAge: 32,
    gender: "Non-Binary",
    triageLevel: "urgent",
    chiefComplaint: "Severe right lower quadrant abdominal pain with fever",
    clinicalSummary:
      "SBAR Note: 32yo presents with acute right abdominal tenderness. Suspected acute appendicitis or localized peritonitis. Fast-tracked for Urgent Care physical exam and ultrasound referral.",
    specialty: "Urgent Care",
    doctorName: "Dr. Marcus Chen, MD",
    date: new Date(Date.now() + 3600000 * 2).toISOString().split("T")[0],
    time: "11:30 AM",
    status: "confirmed",
    channel: "website",
    qrCode: "APT-8821-AM-32",
    createdAt: new Date().toISOString(),
  };

  const handleDownloadICS = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//AegisHealth//Triage App//EN
BEGIN:VEVENT
SUMMARY:Clinic Appointment: ${activeApt.doctorName} (${activeApt.specialty})
DESCRIPTION:Chief Complaint: ${activeApt.chiefComplaint}\\nPass ID: ${activeApt.id}\\nSummary: ${activeApt.clinicalSummary}
LOCATION:St. Jude Health Medical Center, Suite 104
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Appointment-${activeApt.id}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResend = (type: string) => {
    setResendStatus(`Re-dispatched instant ${type.toUpperCase()} notification.`);
    setTimeout(() => setResendStatus(null), 3500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Confirmed Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-white stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-800/60 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded">
                CONFIRMED & DISPATCHED
              </span>
              <span className="text-xs text-emerald-100 font-mono font-medium">#{activeApt.id}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">
              Appointment Successfully Scheduled!
            </h2>
            <p className="text-xs text-emerald-100 font-normal mt-0.5">
              SMS and Email confirmations have been dispatched with pre-diagnosis doctor handoff notes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleDownloadICS}
            className="bg-white hover:bg-slate-50 text-slate-900 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4 text-emerald-600" />
            <span>Add to Calendar (.ICS)</span>
          </button>

          <button
            onClick={() => window.print()}
            className="bg-emerald-800/60 hover:bg-emerald-800 text-white font-semibold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Pass</span>
          </button>
        </div>
      </div>

      {resendStatus && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{resendStatus}</span>
        </div>
      )}

      {/* Main Grid: Digital Boarding Pass & Interactive Notification Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Digital Clinic Check-in Pass (Airlines / Medical Style) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Pass Top Ribbon */}
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-sky-400" />
                <div>
                  <h3 className="font-bold text-xs uppercase tracking-wider">
                    St. Jude Health Medical Center
                  </h3>
                  <p className="text-[10px] text-slate-400">Digital Patient Fast-Track Pass</p>
                </div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  activeApt.triageLevel === "urgent"
                    ? "bg-amber-500 text-slate-950 font-extrabold"
                    : "bg-emerald-500 text-white"
                }`}
              >
                {activeApt.triageLevel} Priority
              </span>
            </div>

            {/* Pass Body Content */}
            <div className="p-5 space-y-4">
              {/* Patient & Doctor Row */}
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Patient</span>
                  <div className="font-bold text-sm text-slate-900">{activeApt.patientName}</div>
                  <div className="text-[11px] text-slate-500">
                    Age: {activeApt.patientAge || 30} • {activeApt.gender || "Patient"}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Attending Provider</span>
                  <div className="font-bold text-sm text-slate-900">{activeApt.doctorName}</div>
                  <div className="text-[11px] text-sky-700 font-semibold">{activeApt.specialty}</div>
                </div>
              </div>

              {/* Date, Time, Room */}
              <div className="grid grid-cols-3 gap-2 pb-4 border-b border-slate-100 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-sky-600" /> Date
                  </span>
                  <span className="font-bold text-slate-800 text-xs mt-0.5 block">{activeApt.date}</span>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-sky-600" /> Time
                  </span>
                  <span className="font-bold text-slate-800 text-xs mt-0.5 block">{activeApt.time}</span>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-sky-600" /> Wing
                  </span>
                  <span className="font-bold text-slate-800 text-xs mt-0.5 block">Suite 104</span>
                </div>
              </div>

              {/* QR Code & Barcode Section */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left space-y-1">
                  <div className="text-xs font-bold text-slate-800">Touchless Kiosk Check-In</div>
                  <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs">
                    Scan this QR code at the clinic reception terminal to bypass the main waiting line.
                  </p>
                  <div className="font-mono text-[10px] text-slate-400 font-semibold pt-1">
                    PASS TOKEN: {activeApt.qrCode}
                  </div>
                </div>

                {/* Styled QR Code Box */}
                <div className="p-3 bg-white rounded-xl border-2 border-slate-800 shadow-xs flex flex-col items-center">
                  <QrCode className="w-20 h-20 text-slate-900 stroke-[1.5]" />
                  <span className="text-[9px] font-mono font-bold text-slate-700 mt-1">SCAN AT KIOSK</span>
                </div>
              </div>

              {/* Attached SBAR Clinical Handoff Note */}
              <div className="bg-slate-900 text-slate-200 rounded-xl p-3.5 border border-slate-800 space-y-1.5">
                <div className="text-[11px] font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  EMR Clinical Handoff Summary
                </div>
                <p className="text-xs font-mono leading-relaxed text-slate-300">
                  {activeApt.clinicalSummary}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Multi-Channel Dispatch Preview (SMS, Email, WhatsApp) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            {/* Header with Switcher Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h4 className="font-bold text-sm text-slate-900">
                  Real-Time Notification Dispatch Simulator
                </h4>
                <p className="text-[11px] text-slate-500">
                  See how the patient receives their immediate confirmation across channels.
                </p>
              </div>

              {/* Channels Switcher */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  onClick={() => setActivePreview("sms")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    activePreview === "sms"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5 text-sky-600" />
                  <span>SMS</span>
                </button>

                <button
                  onClick={() => setActivePreview("email")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    activePreview === "email"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Mail className="w-3.5 h-3.5 text-sky-600" />
                  <span>Email</span>
                </button>

                <button
                  onClick={() => setActivePreview("whatsapp")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    activePreview === "whatsapp"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-emerald-700"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>

            {/* Notification Preview Device View */}
            <div className="mt-4">
              {activePreview === "sms" && (
                <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 space-y-3 font-sans">
                  <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
                    <span className="flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                      Messages • From +1 (800) 555-STJUDE
                    </span>
                    <span>Just now</span>
                  </div>

                  <div className="bg-sky-600 text-white p-3.5 rounded-2xl rounded-tl-xs text-xs leading-relaxed space-y-2">
                    <p className="font-bold">🏥 St. Jude Health Clinic Confirmation</p>
                    <p>
                      Hello <strong>{activeApt.patientName}</strong>, your{" "}
                      <strong>{activeApt.triageLevel.toUpperCase()}</strong> appointment is CONFIRMED for{" "}
                      <strong>{activeApt.date} at {activeApt.time}</strong> with{" "}
                      <strong>{activeApt.doctorName}</strong> ({activeApt.specialty}).
                    </p>
                    <p>
                      Your AI pre-triage note has been delivered to the physician to bypass standard triage lines.
                    </p>
                    <div className="p-2 bg-sky-700/80 rounded-lg text-[11px] font-mono">
                      Fast-Track Pass Token: {activeApt.qrCode}
                    </div>
                    <p className="text-[10px] text-sky-200">
                      Reply RESCHEDULE or CANCEL. If symptoms become critical, dial 911 immediately.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Delivered via SMS Gateway
                    </span>
                    <button
                      onClick={() => handleResend("sms")}
                      className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Resend SMS
                    </button>
                  </div>
                </div>
              )}

              {activePreview === "email" && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                  <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
                      <div>
                        <div className="font-bold text-slate-900">
                          Appointment Confirmed: #{activeApt.id} - Pre-Diagnosis Brief
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          From: triage@stjudehealth.org &lt;to {activeApt.patientEmail}&gt;
                        </div>
                      </div>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                        Delivered
                      </span>
                    </div>

                    <div className="text-xs text-slate-700 space-y-2 leading-relaxed">
                      <p>Dear {activeApt.patientName},</p>
                      <p>
                        Thank you for completing your pre-diagnosis evaluation with AegisHealth Triage AI. Your consultation has been confirmed:
                      </p>
                      <ul className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1 text-xs list-disc list-inside">
                        <li><strong>Specialist:</strong> {activeApt.doctorName} ({activeApt.specialty})</li>
                        <li><strong>Date & Time:</strong> {activeApt.date} at {activeApt.time}</li>
                        <li><strong>Triage Rating:</strong> {activeApt.triageLevel.toUpperCase()}</li>
                        <li><strong>Check-in Code:</strong> {activeApt.qrCode}</li>
                      </ul>
                      <p className="text-[11px] text-slate-500">
                        Please arrive 5 minutes early with your photo ID. Your symptoms and history have already been synced with the doctor's chart.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> SMTP Dispatch 200 OK
                    </span>
                    <button
                      onClick={() => handleResend("email")}
                      className="text-xs text-sky-600 hover:text-sky-700 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Resend Email
                    </button>
                  </div>
                </div>
              )}

              {activePreview === "whatsapp" && (
                <div className="bg-[#0b141a] text-white rounded-2xl p-4 border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2.5 pb-2 border-b border-[#202c33] text-xs">
                    <div className="w-7 h-7 rounded-full bg-[#00a884] flex items-center justify-center font-bold text-white text-xs">
                      SH
                    </div>
                    <div>
                      <div className="font-bold text-slate-100 flex items-center gap-1">
                        St. Jude Health Business
                        <span className="w-3 h-3 rounded-full bg-[#00a884] flex items-center justify-center text-[8px]">
                          ✓
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">+1 800-555-0199</div>
                    </div>
                  </div>

                  <div className="bg-[#005c4b] text-white p-3.5 rounded-2xl rounded-tl-xs text-xs space-y-2 max-w-[95%]">
                    <p className="font-bold text-emerald-200">✅ Appointment Confirmed!</p>
                    <p>
                      Hello {activeApt.patientName}, we received your pre-triage request. Here are your booking details:
                    </p>
                    <div className="bg-[#025142] p-2.5 rounded-lg text-[11px] space-y-1 font-mono">
                      <div>👨‍⚕️ Provider: {activeApt.doctorName}</div>
                      <div>🏥 Specialty: {activeApt.specialty}</div>
                      <div>📅 Date: {activeApt.date}</div>
                      <div>⏰ Time: {activeApt.time}</div>
                      <div>🎫 Pass: {activeApt.qrCode}</div>
                    </div>
                    <p className="text-[10px] text-emerald-100">
                      Tap an option below to manage your appointment:
                    </p>
                  </div>

                  {/* WhatsApp Quick Action Buttons */}
                  <div className="space-y-1.5">
                    <button className="w-full bg-[#202c33] hover:bg-[#2a3942] text-[#00a884] text-xs font-semibold py-2 rounded-xl transition-colors text-center">
                      📍 Get Driving Directions & Clinic Map
                    </button>
                    <button className="w-full bg-[#202c33] hover:bg-[#2a3942] text-slate-300 text-xs font-semibold py-2 rounded-xl transition-colors text-center">
                      📅 Reschedule / Change Slot
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-[#00a884] flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> WhatsApp Cloud API Verified
                    </span>
                    <button
                      onClick={() => handleResend("whatsapp")}
                      className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Resend WA
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions Footer */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onBookAnother}
              className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <Calendar className="w-4 h-4 text-sky-600" />
              <span>Start New Consultation</span>
            </button>

            <button
              onClick={onViewQueue}
              className="p-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <span>View Clinic Triage Queue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
