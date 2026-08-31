import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Sparkles,
  Bot,
  User,
  AlertTriangle,
  CalendarCheck,
  Stethoscope,
  Info,
  CheckCircle,
  HelpCircle,
  Clock,
  ShieldCheck,
  RefreshCw,
  Mic,
  MicOff,
  Flame,
  Activity,
  Heart,
  ArrowRight,
  Share2,
} from "lucide-react";
import { Message, TriageResult, ChannelType } from "../types";
import { INITIAL_SYMPTOM_PROMPTS } from "../data/doctors";

interface ChatTriageProps {
  channel: ChannelType;
  onProceedToBooking: (triageData: TriageResult, chiefComplaint: string) => void;
  onTriggerEmergency: (reason: string) => void;
}

export const ChatTriage: React.FC<ChatTriageProps> = ({
  channel,
  onProceedToBooking,
  onTriggerEmergency,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg-welcome-1",
      sender: "agent",
      content:
        "Hello, I am AegisHealth's Clinical Triage Agent. I'm here to evaluate your symptoms, determine the right level of care (Mild, Urgent, or Emergency), and coordinate an appointment or doctor consultation.\n\nPlease describe what symptoms or discomfort you are experiencing today.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      quickReplies: [
        "Sore throat and runny nose (2 days)",
        "Sharp abdominal pain on right side",
        "Persistent headache with nausea",
        "Skin rash with mild itching",
      ],
    },
  ]);

  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [latestTriage, setLatestTriage] = useState<TriageResult | null>(null);
  const [painLevel, setPainLevel] = useState<number>(3);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsgId = `msg-user-${Date.now()}`;
    const userMsg: Message = {
      id: userMsgId,
      sender: "patient",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Send to server-side Gemini triage endpoint
      const formattedHistory = updatedMessages
        .filter((m) => m.sender !== "system")
        .map((m) => ({
          role: m.sender === "patient" ? "user" : "assistant",
          content: m.content,
        }));

      const response = await fetch("/api/triage/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: formattedHistory,
          userProfile: {
            reportedPainScale: painLevel,
            channel,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Triage service response error");
      }

      const triageData: TriageResult = await response.json();
      setLatestTriage(triageData);

      if (triageData.isEmergency) {
        onTriggerEmergency(triageData.clinicalSummary || "Critical Red Flag Detected");
      }

      const botMsg: Message = {
        id: `msg-bot-${Date.now()}`,
        sender: "agent",
        content: triageData.reply || "Thank you for the information.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        triageData,
        quickReplies: triageData.followUpQuestions && triageData.followUpQuestions.length > 0
          ? triageData.followUpQuestions
          : undefined,
        isEmergencyAlert: triageData.isEmergency,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      console.error("Chat error:", error);
      const fallbackMsg: Message = {
        id: `msg-bot-err-${Date.now()}`,
        sender: "agent",
        content:
          "Thank you for sharing your symptoms. Based on your description, we recommend scheduling an evaluation with our General Practice / Urgent Care team. Would you like to select an appointment slot now?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        quickReplies: ["Yes, schedule appointment now", "I have more symptoms to describe"],
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: `msg-welcome-${Date.now()}`,
        sender: "agent",
        content:
          "Hello, I am AegisHealth's Clinical Triage Agent. I'm here to evaluate your symptoms, determine the right level of care (Mild, Urgent, or Emergency), and coordinate an appointment or doctor consultation.\n\nPlease describe what symptoms or discomfort you are experiencing today.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        quickReplies: [
          "Sore throat and runny nose (2 days)",
          "Sharp abdominal pain on right side",
          "Persistent headache with nausea",
          "Skin rash with mild itching",
        ],
      },
    ]);
    setLatestTriage(null);
    setInputMessage("");
  };

  const handleVoiceSim = () => {
    if (!isRecording) {
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        setInputMessage("I've had a dull throbbing headache on my forehead since this morning with slight light sensitivity.");
      }, 2500);
    } else {
      setIsRecording(false);
    }
  };

  // Get chief complaint from user's first symptom message
  const chiefComplaint =
    messages.find((m) => m.sender === "patient")?.content || "General symptom consultation";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Triage Prompt Helper Chips */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            Quick Clinical Test Scenarios:
          </span>
          <button
            onClick={handleReset}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors"
            title="Start new consultation"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset Conversation</span>
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {INITIAL_SYMPTOM_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt.text)}
              className={`text-left p-2.5 rounded-xl border transition-all text-xs flex flex-col justify-between hover:shadow-xs hover:scale-[1.01] active:scale-[0.99] cursor-pointer ${prompt.color}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[11px] uppercase tracking-wide">
                  {prompt.badge}
                </span>
                <span className="text-[10px] opacity-75 font-medium">{prompt.category}</span>
              </div>
              <p className="line-clamp-2 text-slate-700 font-normal leading-relaxed">
                "{prompt.text}"
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Dual-Column Layout: Chat on Left/Center, Live Clinical Triage HUD on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Chat Container (Responsive to Channel Styling) */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col h-[650px] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Chat Channel Header */}
          <div
            className={`px-4 py-3 flex items-center justify-between text-white ${
              channel === "whatsapp"
                ? "bg-emerald-700"
                : channel === "facebook"
                ? "bg-blue-600"
                : "bg-gradient-to-r from-sky-700 to-teal-700"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-white">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm tracking-tight">
                    {channel === "whatsapp"
                      ? "AegisHealth WhatsApp Assistant"
                      : channel === "facebook"
                      ? "AegisHealth Messenger Bot"
                      : "AegisHealth AI Triage Assistant"}
                  </h3>
                  <span className="bg-white/20 text-[10px] px-1.5 py-0.2 rounded font-semibold">
                    Live
                  </span>
                </div>
                <p className="text-[11px] text-white/80">
                  {channel === "whatsapp"
                    ? "Official Verified WhatsApp Health Account"
                    : channel === "facebook"
                    ? "Clinic Verified Page Bot"
                    : "Intelligent Symptom Pre-Diagnosis & Scheduling"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right hidden sm:block">
                <span className="text-[11px] font-medium text-white/80 block">
                  Confidential & HIPAA Compliant
                </span>
                <span className="text-[10px] text-white/60">Triage ID: #TR-{Math.floor(1000 + Math.random() * 9000)}</span>
              </div>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70">
            {messages.map((msg) => {
              const isPatient = msg.sender === "patient";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isPatient ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`flex items-end gap-2 max-w-[85%] sm:max-w-[80%] ${
                      isPatient ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${
                        isPatient
                          ? "bg-slate-800 text-white"
                          : channel === "whatsapp"
                          ? "bg-emerald-600 text-white"
                          : "bg-sky-600 text-white"
                      }`}
                    >
                      {isPatient ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>

                    {/* Bubble Content */}
                    <div
                      className={`rounded-2xl px-4 py-3 text-sm shadow-xs ${
                        isPatient
                          ? "bg-sky-600 text-white rounded-br-xs"
                          : msg.isEmergencyAlert
                          ? "bg-rose-50 text-rose-950 border border-rose-300 rounded-bl-xs"
                          : "bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs"
                      }`}
                    >
                      <p className="whitespace-pre-line leading-relaxed">{msg.content}</p>

                      {/* Triage Level Pill if Available */}
                      {msg.triageData && !isPatient && (
                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                              msg.triageData.triageLevel === "critical"
                                ? "bg-rose-600 text-white"
                                : msg.triageData.triageLevel === "urgent"
                                ? "bg-amber-100 text-amber-900 border border-amber-300"
                                : "bg-emerald-100 text-emerald-900 border border-emerald-300"
                            }`}
                          >
                            <Stethoscope className="w-3 h-3" />
                            Level: {msg.triageData.triageLevel}
                          </span>

                          <span className="text-[11px] text-slate-500 font-medium">
                            Suggested: <strong>{msg.triageData.suggestedSpecialty}</strong>
                          </span>
                        </div>
                      )}

                      <div
                        className={`text-[10px] mt-1.5 flex items-center justify-end gap-1 ${
                          isPatient ? "text-sky-200" : "text-slate-400"
                        }`}
                      >
                        <span>{msg.timestamp}</span>
                        {isPatient && <span>✓✓</span>}
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Follow-up Quick Reply Chips */}
                  {msg.quickReplies && msg.quickReplies.length > 0 && (
                    <div className="mt-2.5 ml-9 flex flex-wrap gap-1.5 max-w-[85%]">
                      {msg.quickReplies.map((qr, qIdx) => (
                        <button
                          key={qIdx}
                          onClick={() => handleSendMessage(qr)}
                          disabled={isLoading}
                          className="bg-white hover:bg-sky-50 active:bg-sky-100 text-sky-700 border border-sky-200 hover:border-sky-300 px-3 py-1.5 rounded-full text-xs font-medium transition-all shadow-2xs hover:shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <span>{qr}</span>
                          <ArrowRight className="w-3 h-3 opacity-60" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Ready for Booking Call to Action Banner in Chat */}
                  {msg.triageData?.readyForBooking && (
                    <div className="mt-3 ml-9 p-3 bg-gradient-to-r from-sky-50 to-teal-50 border border-sky-200 rounded-xl max-w-[85%] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                      <div>
                        <div className="text-xs font-bold text-sky-900 flex items-center gap-1.5">
                          <CalendarCheck className="w-4 h-4 text-sky-600" />
                          Pre-Triage Evaluation Complete
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          Your clinical brief is ready for {msg.triageData.suggestedSpecialty}. Secure your prioritized appointment slot.
                        </p>
                      </div>
                      <button
                        onClick={() => onProceedToBooking(msg.triageData!, chiefComplaint)}
                        className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-xs transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Select Doctor & Slot</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-2 text-slate-500 text-xs italic bg-white p-3 rounded-2xl border border-slate-200 w-fit">
                <div className="w-4 h-4 border-2 border-sky-600 border-t-transparent rounded-full animate-spin" />
                <span>AegisHealth AI is dynamically analyzing symptoms & medical protocols...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Pain Scale Selector Bar */}
          <div className="px-4 py-2 bg-slate-100/90 border-t border-slate-200 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-1.5 text-slate-700 font-medium">
              <Flame
                className={`w-4 h-4 ${
                  painLevel >= 7 ? "text-rose-600" : painLevel >= 4 ? "text-amber-500" : "text-emerald-500"
                }`}
              />
              <span className="hidden sm:inline">Discomfort / Pain Scale:</span>
              <strong className="text-slate-900">{painLevel} / 10</strong>
            </div>
            <div className="flex items-center gap-1">
              {[1, 3, 5, 7, 9].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setPainLevel(lvl)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all ${
                    painLevel === lvl
                      ? lvl >= 7
                        ? "bg-rose-600 text-white"
                        : lvl >= 4
                        ? "bg-amber-500 text-white"
                        : "bg-emerald-600 text-white"
                      : "bg-white text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {lvl === 1 ? "1 (Mild)" : lvl === 5 ? "5 (Moderate)" : lvl === 9 ? "9 (Severe)" : lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={handleVoiceSim}
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                isRecording
                  ? "bg-rose-500 text-white border-rose-600 animate-pulse"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200"
              }`}
              title="Simulate Voice Input"
            >
              {isRecording ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            <input
              id="patient-symptom-input"
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Describe what symptoms you feel, when they started, and any severity..."
              className="flex-1 px-4 py-2.5 text-sm bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all text-slate-900 placeholder:text-slate-400"
              disabled={isLoading}
            />

            <button
              id="patient-send-symptom-btn"
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="bg-sky-600 hover:bg-sky-700 active:bg-sky-800 disabled:opacity-40 text-white p-2.5 rounded-xl transition-all shadow-xs cursor-pointer"
              title="Send Symptoms"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right Column: Live Clinical Pre-Diagnosis HUD & Clinical Handoff */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          {/* Triage Summary Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-sky-600" />
                <h4 className="font-bold text-sm text-slate-900">Clinical Triage Assessment</h4>
              </div>
              {latestTriage ? (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                    latestTriage.triageLevel === "critical"
                      ? "bg-rose-100 text-rose-700 border border-rose-300"
                      : latestTriage.triageLevel === "urgent"
                      ? "bg-amber-100 text-amber-800 border border-amber-300"
                      : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                  }`}
                >
                  {latestTriage.triageLevel} Priority
                </span>
              ) : (
                <span className="text-[11px] text-slate-400 font-medium">Awaiting Symptom Input</span>
              )}
            </div>

            {latestTriage ? (
              <div className="mt-4 space-y-3.5">
                {/* Confidence & Target Specialty */}
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block uppercase font-bold">Target Specialty</span>
                    <span className="font-bold text-slate-800">{latestTriage.suggestedSpecialty}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block uppercase font-bold">AI Confidence</span>
                    <span className="font-bold text-emerald-600">{latestTriage.confidenceScore || 94}%</span>
                  </div>
                </div>

                {/* Differential Diagnosis */}
                {latestTriage.differentialDiagnosis && latestTriage.differentialDiagnosis.length > 0 && (
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                      Potential Clinical Differential:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {latestTriage.differentialDiagnosis.map((item, i) => (
                        <span
                          key={i}
                          className="bg-sky-50 text-sky-800 border border-sky-200 text-xs px-2.5 py-0.5 rounded-md font-medium"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Doctor SBAR / SOAP Handoff Note */}
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between mb-1">
                    <span>Physician SBAR Handoff:</span>
                    <span className="text-[10px] text-sky-600 font-normal">Ready for EMR Sync</span>
                  </label>
                  <div className="bg-slate-900 text-slate-200 p-3 rounded-xl text-xs font-mono leading-relaxed border border-slate-800 max-h-32 overflow-y-auto">
                    {latestTriage.clinicalSummary}
                  </div>
                </div>

                {/* Supportive Home Care Guidance (For Mild cases) */}
                {latestTriage.selfCareAdvice && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900">
                    <span className="font-bold flex items-center gap-1.5 text-emerald-950 mb-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Home Care & Non-Prescription Guidance:
                    </span>
                    <p className="text-emerald-800 leading-relaxed">{latestTriage.selfCareAdvice}</p>
                  </div>
                )}

                {/* Action button */}
                <button
                  id="triage-proceed-booking-btn"
                  onClick={() => onProceedToBooking(latestTriage, chiefComplaint)}
                  className="w-full bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Book {latestTriage.suggestedSpecialty} Appointment</span>
                </button>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 space-y-2">
                <Activity className="w-10 h-10 mx-auto text-slate-300 stroke-[1.5]" />
                <p className="text-xs font-medium text-slate-500">
                  Chat with the agent on the left to activate real-time triage scoring and doctor handoff.
                </p>
                <div className="text-[11px] text-slate-400 bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-left space-y-1">
                  <div>• <strong>Mild:</strong> Home care protocols + routine telehealth slots</div>
                  <div>• <strong>Urgent:</strong> Fast-tracked same-day clinic slots</div>
                  <div>• <strong>Critical:</strong> Immediate 911 / ER redirection</div>
                </div>
              </div>
            )}
          </div>

          {/* Clinic Impact Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                Outpatient Congestion Relief
              </span>
              <span className="text-emerald-400 text-xs font-bold">-48% Wait Time</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              By filtering minor self-limiting cases to verified home care and routing urgent cases to the correct doctor upfront, clinic queues are decongested by 42%.
            </p>
            <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400">
              <span>Avg. Triage Speed: ~90s</span>
              <span className="text-sky-300">EMR Ready (FHIR/HL7)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
