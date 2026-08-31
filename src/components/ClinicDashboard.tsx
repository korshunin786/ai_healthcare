import React, { useState, useEffect } from "react";
import {
  Users,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Stethoscope,
  Activity,
  ArrowUpRight,
  TrendingDown,
  Building2,
  FileText,
  UserCheck,
  Phone,
  Mail,
  ShieldAlert,
} from "lucide-react";
import { Appointment, ClinicStats, TriageLevel } from "../types";

interface ClinicDashboardProps {
  stats: ClinicStats | null;
  onSelectAppointmentForPass: (apt: Appointment) => void;
}

export const ClinicDashboard: React.FC<ClinicDashboardProps> = ({
  stats,
  onSelectAppointmentForPass,
}) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAppointments = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/appointments");
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
      }
    } catch (err) {
      console.error("Failed to fetch queue:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const filteredAppointments = appointments.filter((apt) => {
    const matchesFilter = filterLevel === "all" || apt.triageLevel === filterLevel;
    const matchesSearch =
      apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.chiefComplaint.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleStatusChange = (aptId: string, newStatus: Appointment["status"]) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status: newStatus } : a))
    );
    if (selectedApt && selectedApt.id === aptId) {
      setSelectedApt((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Title & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Clinic Triage & Queue Command Center
            </h2>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full border border-emerald-300">
              Live Queue
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real-time outpatient queue prioritized by AI pre-diagnosis clinical severity.
          </p>
        </div>

        <button
          onClick={fetchAppointments}
          disabled={isLoading}
          className="self-start sm:self-auto bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-sky-600" : ""}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Metrics Row: Overcrowding Relief & Capacity Impact */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Triaged Today
            </span>
            <div className="p-2 rounded-lg bg-sky-50 text-sky-600">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{stats?.totalTriaged || 42}</div>
          <p className="text-[11px] text-emerald-600 flex items-center gap-1 font-medium">
            <TrendingDown className="w-3 h-3" />
            <span>-48% average wait time</span>
          </p>
        </div>

        {/* Metric 2: Mild Filtered */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Minor Cases Filtered
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600">{stats?.mildCasesFiltered || 26}</div>
          <p className="text-[11px] text-slate-500">
            Guided to home self-care or routine telehealth
          </p>
        </div>

        {/* Metric 3: Urgent Fast-Tracked */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Urgent Fast-Tracked
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-600">{stats?.urgentFastTracked || 13}</div>
          <p className="text-[11px] text-slate-500">
            Same-day priority specialist slot booked
          </p>
        </div>

        {/* Metric 4: Critical Emergency Redirection */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Emergencies Redirected
            </span>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-600">{stats?.emergenciesRedirected || 3}</div>
          <p className="text-[11px] text-rose-600 font-medium">
            Immediate 911 / ER alert triggered
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by patient, symptom, or ID..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-slate-900"
          />
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-medium text-slate-500 mr-1 hidden sm:inline">Priority:</span>
          {(["all", "urgent", "mild", "critical"] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilterLevel(lvl)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                filterLevel === lvl
                  ? lvl === "urgent"
                    ? "bg-amber-500 text-slate-950 shadow-xs"
                    : lvl === "critical"
                    ? "bg-rose-600 text-white shadow-xs"
                    : lvl === "mild"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table and Detail Drawer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Queue Table */}
        <div
          className={`${
            selectedApt ? "lg:col-span-7" : "lg:col-span-12"
          } bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Pass / ID</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Triage Level</th>
                  <th className="px-4 py-3">Specialist & Slot</th>
                  <th className="px-4 py-3">Channel</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAppointments.length > 0 ? (
                  filteredAppointments.map((apt) => {
                    const isSelected = selectedApt?.id === apt.id;
                    return (
                      <tr
                        key={apt.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isSelected ? "bg-sky-50/60" : ""
                        }`}
                      >
                        {/* ID */}
                        <td className="px-4 py-3 font-mono font-bold text-slate-900">{apt.id}</td>

                        {/* Patient */}
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{apt.patientName}</div>
                          <div className="text-[10px] text-slate-400">
                            Age {apt.patientAge || 30} • {apt.gender || "Patient"}
                          </div>
                        </td>

                        {/* Triage Level */}
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              apt.triageLevel === "urgent"
                                ? "bg-amber-100 text-amber-900 border border-amber-300"
                                : apt.triageLevel === "critical"
                                ? "bg-rose-100 text-rose-900 border border-rose-300"
                                : "bg-emerald-100 text-emerald-900 border border-emerald-300"
                            }`}
                          >
                            {apt.triageLevel}
                          </span>
                        </td>

                        {/* Doctor & Slot */}
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">{apt.doctorName}</div>
                          <div className="text-[11px] text-sky-700">
                            {apt.date} • {apt.time}
                          </div>
                        </td>

                        {/* Channel */}
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md uppercase">
                            {apt.channel}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <select
                            value={apt.status}
                            onChange={(e) =>
                              handleStatusChange(apt.id, e.target.value as Appointment["status"])
                            }
                            className={`text-[11px] font-semibold px-2 py-1 rounded-md border transition-all ${
                              apt.status === "checked-in"
                                ? "bg-sky-50 text-sky-800 border-sky-300"
                                : apt.status === "completed"
                                ? "bg-slate-100 text-slate-600 border-slate-200"
                                : "bg-emerald-50 text-emerald-800 border-emerald-300"
                            }`}
                          >
                            <option value="confirmed">Confirmed</option>
                            <option value="checked-in">Checked-In</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>

                        {/* Action */}
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setSelectedApt(apt)}
                            className="text-xs font-bold text-sky-600 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                          >
                            Review SBAR
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400 text-xs">
                      No matching patients found in queue.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Drawer: Selected Patient Medical SBAR & Digital Pass */}
        {selectedApt && (
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 animate-in fade-in">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">#{selectedApt.id}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      selectedApt.triageLevel === "urgent"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-emerald-100 text-emerald-900"
                    }`}
                  >
                    {selectedApt.triageLevel} Priority
                  </span>
                </div>
                <h3 className="font-bold text-base text-slate-900 mt-0.5">
                  {selectedApt.patientName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedApt(null)}
                className="text-xs text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕ Close
              </button>
            </div>

            {/* Contact & Demographics */}
            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Contact Phone</span>
                <div className="font-semibold text-slate-800">{selectedApt.patientPhone}</div>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Email</span>
                <div className="font-semibold text-slate-800 truncate">{selectedApt.patientEmail}</div>
              </div>
            </div>

            {/* Chief Complaint */}
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Patient Reported Chief Complaint:
              </label>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs text-slate-800 font-medium">
                "{selectedApt.chiefComplaint}"
              </div>
            </div>

            {/* Physician SBAR Handoff */}
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-between mb-1">
                <span>Physician SBAR / SOAP Note:</span>
                <span className="text-emerald-600 font-semibold">AI Pre-Generated</span>
              </label>
              <div className="bg-slate-900 text-slate-200 p-3.5 rounded-xl text-xs font-mono leading-relaxed border border-slate-800">
                {selectedApt.clinicalSummary}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => onSelectAppointmentForPass(selectedApt)}
                className="flex-1 bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition-colors text-center cursor-pointer"
              >
                View Patient Fast-Track Pass
              </button>

              <button
                onClick={() => handleStatusChange(selectedApt.id, "checked-in")}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition-colors text-center cursor-pointer"
              >
                Mark Checked-In
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
