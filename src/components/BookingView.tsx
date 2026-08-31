import React, { useState } from "react";
import {
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Stethoscope,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Video,
  Building2,
  Star,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { Doctor, TriageResult, ChannelType, Appointment } from "../types";
import { CLINIC_DOCTORS } from "../data/doctors";

interface BookingViewProps {
  initialTriage: TriageResult | null;
  chiefComplaint: string;
  channel: ChannelType;
  onBookingSuccess: (appointment: Appointment) => void;
  onBackToChat: () => void;
}

export const BookingView: React.FC<BookingViewProps> = ({
  initialTriage,
  chiefComplaint,
  channel,
  onBookingSuccess,
  onBackToChat,
}) => {
  // Select recommended doctor or first doctor
  const defaultDoctor =
    CLINIC_DOCTORS.find(
      (d) =>
        initialTriage?.suggestedSpecialty &&
        d.specialty.toLowerCase().includes(initialTriage.suggestedSpecialty.toLowerCase())
    ) || CLINIC_DOCTORS[0];

  const [selectedDoctor, setSelectedDoctor] = useState<Doctor>(defaultDoctor);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date(Date.now() + (initialTriage?.triageLevel === "urgent" ? 3600000 * 2 : 86400000))
      .toISOString()
      .split("T")[0]
  );
  const [selectedTime, setSelectedTime] = useState<string>(defaultDoctor.slots[0] || "10:00 AM");
  const [consultType, setConsultType] = useState<"clinic" | "telehealth">("clinic");

  // Patient Details
  const [patientName, setPatientName] = useState("Alex Morgan");
  const [patientEmail, setPatientEmail] = useState("alex.morgan@example.com");
  const [patientPhone, setPatientPhone] = useState("+1 (555) 432-8921");
  const [patientAge, setPatientAge] = useState("32");
  const [gender, setGender] = useState("Non-Binary");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !patientEmail || !patientPhone) {
      setErrorMsg("Please provide patient name, email, and phone number.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/appointments/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName,
          patientEmail,
          patientPhone,
          patientAge: Number(patientAge) || 30,
          gender,
          triageLevel: initialTriage?.triageLevel || "mild",
          chiefComplaint: chiefComplaint || "General consultation",
          clinicalSummary:
            initialTriage?.clinicalSummary ||
            `Pre-triage note: Patient scheduled ${selectedDoctor.specialty} consultation for ${chiefComplaint}. Additional note: ${notes}`,
          specialty: selectedDoctor.specialty,
          doctorName: selectedDoctor.name,
          date: selectedDate,
          time: selectedTime,
          channel,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create booking");
      }

      const data = await response.json();
      if (data.success && data.appointment) {
        onBookingSuccess(data.appointment);
      }
    } catch (err: any) {
      console.error("Booking error:", err);
      setErrorMsg("Network or booking error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <button
            onClick={onBackToChat}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to AI Triage Chat</span>
          </button>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Schedule Clinical Appointment
          </h2>
          <p className="text-xs text-slate-500">
            Confirm your physician consultation slot with pre-triage data attached for instant check-in.
          </p>
        </div>

        {/* Triage summary badge */}
        {initialTriage && (
          <div
            className={`p-3 rounded-xl border flex items-center gap-3 ${
              initialTriage.triageLevel === "urgent"
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : "bg-emerald-50 border-emerald-200 text-emerald-900"
            }`}
          >
            <Stethoscope className="w-5 h-5 shrink-0" />
            <div className="text-xs">
              <div className="font-bold uppercase tracking-wider">
                Triage Priority: {initialTriage.triageLevel}
              </div>
              <div className="text-[11px] opacity-80">
                Recommended: <strong>{initialTriage.suggestedSpecialty}</strong>
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleBook} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Doctor Selection & Time Slot */}
        <div className="lg:col-span-7 space-y-6">
          {/* Doctor Selection */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h3 className="font-bold text-sm text-slate-900 mb-3 flex items-center justify-between">
              <span>1. Select Attending Specialist</span>
              <span className="text-xs text-slate-400 font-normal">
                {CLINIC_DOCTORS.length} Specialists Available
              </span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CLINIC_DOCTORS.map((doc) => {
                const isSelected = selectedDoctor.id === doc.id;
                const isRecommended =
                  initialTriage?.suggestedSpecialty &&
                  doc.specialty.toLowerCase().includes(initialTriage.suggestedSpecialty.toLowerCase());

                return (
                  <div
                    key={doc.id}
                    onClick={() => {
                      setSelectedDoctor(doc);
                      setSelectedTime(doc.slots[0]);
                    }}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                      isSelected
                        ? "border-sky-600 bg-sky-50/60 shadow-xs ring-1 ring-sky-600"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                    }`}
                  >
                    {isRecommended && (
                      <span className="absolute top-2 right-2 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                        AI Recommended
                      </span>
                    )}

                    <div className="flex items-start gap-3">
                      <img
                        src={doc.avatar}
                        alt={doc.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-xs text-slate-900 truncate">{doc.name}</h4>
                        <p className="text-[11px] text-sky-700 font-semibold">{doc.specialty}</p>
                        <p className="text-[10px] text-slate-500 truncate mt-0.5">{doc.room}</p>

                        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-600">
                          <span className="flex items-center text-amber-500 font-bold">
                            <Star className="w-3 h-3 fill-amber-400 mr-0.5" />
                            {doc.rating}
                          </span>
                          <span>({doc.reviewsCount} reviews)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Consultation Type & Date/Time Slots */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">
              2. Appointment Date & Consultation Mode
            </h3>

            {/* In-Clinic vs Telehealth Toggle */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConsultType("clinic")}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  consultType === "clinic"
                    ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>In-Clinic Visit</span>
              </button>

              <button
                type="button"
                onClick={() => setConsultType("telehealth")}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  consultType === "telehealth"
                    ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Video className="w-4 h-4" />
                <span>Virtual Telehealth</span>
              </button>
            </div>

            {/* Date Picker */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block mb-1.5">
                Select Date:
              </label>
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2, 3].map((offset) => {
                  const d = new Date(Date.now() + offset * 86400000);
                  const dateStr = d.toISOString().split("T")[0];
                  const dayName =
                    offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "short" });
                  const dateLabel = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                  const isSelected = selectedDate === dateStr;

                  return (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => setSelectedDate(dateStr)}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-medium transition-all text-center flex-1 min-w-[100px] cursor-pointer ${
                        isSelected
                          ? "bg-sky-600 text-white border-sky-600 shadow-xs font-bold"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <div className="text-[10px] uppercase opacity-80">{dayName}</div>
                      <div className="text-xs font-bold mt-0.5">{dateLabel}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slot Picker */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block mb-1.5">
                Select Available Slot:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {selectedDoctor.slots.map((slot) => {
                  const isSelected = selectedTime === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        isSelected
                          ? "bg-sky-600 text-white border-sky-600 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      <span>{slot}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Patient Contact Details & Confirmation Dispatch Settings */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">
              3. Patient Details & Notification Preferences
            </h3>

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Patient Name */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Patient Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="booking-patient-name"
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Email for Confirmation */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Email Address (for Digital Clinical Brief & Pass) *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="booking-patient-email"
                  type="email"
                  required
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Phone for SMS / WhatsApp */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Mobile / WhatsApp Number (for SMS Confirmations) *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="booking-patient-phone"
                  type="tel"
                  required
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Age & Gender */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Age</label>
                <input
                  id="booking-patient-age"
                  type="number"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-slate-900"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-Binary">Non-Binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            {/* Patient Notes */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Additional Notes or Insurance Info (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Allergies to penicillin, BlueCross policy #..."
                rows={2}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-slate-900 resize-none"
              />
            </div>

            {/* Attached AI Triage SBAR Note preview */}
            {initialTriage && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-bold text-slate-700 flex items-center gap-1.5 text-[11px] uppercase tracking-wide">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Attached Pre-Triage Clinical Brief:
                </div>
                <p className="text-slate-600 text-[11px] line-clamp-3 leading-relaxed font-mono">
                  {initialTriage.clinicalSummary}
                </p>
              </div>
            )}

            {/* Submit & Dispatch Button */}
            <button
              id="booking-confirm-submit-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Dispatching Instant Confirmations...</span>
                </div>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Appointment & Send SMS/Email</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-slate-400">
              Instant SMS & Email with QR Check-In Pass will be generated immediately.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
