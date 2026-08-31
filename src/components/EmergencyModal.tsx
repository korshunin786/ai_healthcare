import React from "react";
import {
  AlertOctagon,
  PhoneCall,
  MapPin,
  HeartPulse,
  ShieldAlert,
  ArrowRight,
  X,
  Radio,
  Clock,
} from "lucide-react";

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
  onContinueToClinicBooking?: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  reason,
  onContinueToClinicBooking,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div
        id="emergency-redirection-modal"
        className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border-2 border-rose-500 overflow-hidden my-6"
      >
        {/* Urgent Header Banner */}
        <div className="bg-rose-600 text-white px-6 py-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-xs animate-bounce">
              <AlertOctagon className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-white text-rose-700 text-xs font-black px-2 py-0.5 rounded tracking-wide uppercase">
                  RED FLAG ALERT
                </span>
                <span className="flex items-center gap-1 text-xs text-rose-100 font-medium">
                  <Radio className="w-3.5 h-3.5 animate-pulse" /> Immediate Medical Intervention Needed
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">
                Potential Medical Emergency Detected
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-rose-100 hover:text-white p-1.5 rounded-lg hover:bg-rose-700/60 transition-colors"
            title="Dismiss Alert"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Reason Box */}
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-900 text-sm">
            <p className="font-semibold text-rose-950 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              Triage Protocol Halt:
            </p>
            <p className="mt-1 text-rose-800 leading-relaxed">
              {reason ||
                "Your reported symptoms (e.g., severe chest pressure, sudden dyspnea, stroke indicators, acute trauma, or allergic anaphylaxis) require immediate emergency room assessment rather than a routine clinic visit."}
            </p>
          </div>

          {/* Primary Action: Direct Dial Emergency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href="tel:911"
              id="emergency-call-911-btn"
              className="flex items-center justify-center gap-3 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold py-4 px-6 rounded-xl text-lg shadow-lg shadow-rose-600/30 transition-all text-center"
            >
              <PhoneCall className="w-6 h-6 animate-pulse" />
              <div>
                <div className="text-xs uppercase tracking-wider font-semibold text-rose-200">Call Dispatch Now</div>
                <div>DIAL 911 / 112</div>
              </div>
            </a>

            <div className="bg-slate-900 text-white p-4 rounded-xl flex flex-col justify-center">
              <div className="text-xs text-slate-400 uppercase font-semibold">Closest Hospital ER</div>
              <div className="font-bold text-slate-100 mt-0.5">St. Jude Trauma Center ER</div>
              <div className="flex items-center gap-3 mt-2 text-xs text-slate-300">
                <span className="flex items-center gap-1 text-emerald-400 font-medium">
                  <Clock className="w-3.5 h-3.5" /> 0 min wait for critical
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-sky-400" /> 1.2 miles away
                </span>
              </div>
            </div>
          </div>

          {/* Immediate First Aid Instructions */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <HeartPulse className="w-4 h-4 text-sky-600" /> While Emergency Responders Are En Route:
            </h4>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
              <li>
                <strong>Do NOT drive yourself</strong> to the hospital. Stay in a safe, comfortable seated position.
              </li>
              <li>
                <strong>Unlock front door</strong> so paramedics and emergency responders can enter swiftly.
              </li>
              <li>
                If experiencing <strong>chest pain</strong> and not allergic, chew one regular aspirin (325mg) if advised by dispatcher.
              </li>
              <li>
                Loosen tight clothing around neck, chest, and waist to facilitate clear breathing.
              </li>
              <li>
                Keep calm and stay on the phone line with the emergency operator until ambulance arrival.
              </li>
            </ul>
          </div>

          {/* Fallback / Override Option for Non-Emergency Confirmation */}
          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-[11px] text-slate-400 text-center sm:text-left">
              If this was a simulation or symptoms are mild and you wish to continue outpatient triage:
            </p>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Return to Chat
              </button>
              {onContinueToClinicBooking && (
                <button
                  onClick={() => {
                    onClose();
                    onContinueToClinicBooking();
                  }}
                  className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors flex items-center justify-center gap-1"
                >
                  <span>Book Clinic Slot Anyway</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
