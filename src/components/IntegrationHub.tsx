import React, { useState } from "react";
import {
  Globe,
  Share2,
  Code2,
  Copy,
  Check,
  Smartphone,
  ExternalLink,
  ShieldCheck,
  Terminal,
  Zap,
  Server,
  FileCode,
  Layers,
} from "lucide-react";
import { ChannelType } from "../types";

interface IntegrationHubProps {
  onSwitchChannel: (channel: ChannelType) => void;
}

export const IntegrationHub: React.FC<IntegrationHubProps> = ({ onSwitchChannel }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"website" | "whatsapp" | "facebook" | "fhir">("website");

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const websiteEmbedCode = `<!-- AegisHealth AI Patient Pre-Diagnosis Widget -->
<script
  src="https://cdn.aegishealth.ai/v3/widget.js"
  data-clinic-id="CLINIC_ST_JUDE_88"
  data-theme="clinical-sky"
  data-emergency-redirect="true"
  data-channels="web,whatsapp,messenger"
  async>
</script>
<div id="aegis-health-triage-root"></div>`;

  const whatsappWebhookPayload = `{
  "object": "whatsapp_business_account",
  "entry": [{
    "id": "WHATSAPP_BUSINESS_ID",
    "changes": [{
      "value": {
        "messaging_product": "whatsapp",
        "metadata": { "display_phone_number": "+18005550199", "phone_number_id": "10987654321" },
        "contacts": [{ "profile": { "name": "Patient User" }, "wa_id": "15554328921" }],
        "messages": [{
          "from": "15554328921",
          "id": "wamid.HBgLMTU1NTQzMjg5MjEVAgAS",
          "timestamp": "1725055200",
          "text": { "body": "I have had sharp right side abdominal pain for 6 hours" },
          "type": "text"
        }]
      },
      "field": "messages"
    }]
  }]
}`;

  const messengerWebhookPayload = `{
  "object": "page",
  "entry": [{
    "id": "PAGE_ID_1048572019",
    "time": 1725055200,
    "messaging": [{
      "sender": { "id": "USER_PSID_99214" },
      "recipient": { "id": "PAGE_ID_1048572019" },
      "timestamp": 1725055200,
      "message": {
        "mid": "mid.$cAAEvV8...",
        "text": "Need urgent doctor booking for fever and throat ache"
      }
    }]
  }]
}`;

  const fhirHandoffPayload = `{
  "resourceType": "Encounter",
  "id": "enc-triage-8821",
  "status": "planned",
  "class": { "system": "http://terminology.hl7.org/CodeSystem/v3-ActCode", "code": "AMB", "display": "ambulatory" },
  "priority": { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/v3-ActPriority", "code": "UR", "display": "urgent" }] },
  "reasonCode": [{ "text": "Acute right iliac fossa tenderness with low-grade fever" }],
  "diagnosis": [{
    "condition": { "display": "Suspected Acute Appendicitis / Acute Abdominal Pain" },
    "use": { "coding": [{ "code": "AD", "display": "Admission diagnosis" }] }
  }]
}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Omnichannel Integration Center
            </h2>
            <span className="bg-sky-100 text-sky-800 text-xs font-bold px-2 py-0.5 rounded-full border border-sky-300">
              API & Webhooks
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Connect the AI Pre-Diagnosis Triage Agent to your Clinic Website, WhatsApp Business, Facebook Messenger, and Hospital EMR.
          </p>
        </div>
      </div>

      {/* Integration Channels Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Website Widget Card */}
        <div
          onClick={() => {
            setActiveTab("website");
            onSwitchChannel("website");
          }}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            activeTab === "website"
              ? "border-sky-600 bg-sky-50/40 shadow-xs ring-1 ring-sky-600"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-sky-100 text-sky-800 px-2 py-0.5 rounded">
              Active Widget
            </span>
          </div>
          <h3 className="font-bold text-sm text-slate-900">1. Website Embed & Portal</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Drop a floating pre-triage widget or full-page booking portal onto any healthcare website or patient portal.
          </p>
        </div>

        {/* WhatsApp Business Card */}
        <div
          onClick={() => {
            setActiveTab("whatsapp");
            onSwitchChannel("whatsapp");
          }}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            activeTab === "whatsapp"
              ? "border-emerald-600 bg-emerald-50/40 shadow-xs ring-1 ring-emerald-600"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
              Meta Cloud API
            </span>
          </div>
          <h3 className="font-bold text-sm text-slate-900">2. WhatsApp Health Assistant</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Allow patients to message your clinic's WhatsApp number to triage symptoms, receive follow-ups, and book slots.
          </p>
        </div>

        {/* Facebook Messenger Card */}
        <div
          onClick={() => {
            setActiveTab("facebook");
            onSwitchChannel("facebook");
          }}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            activeTab === "facebook"
              ? "border-blue-600 bg-blue-50/40 shadow-xs ring-1 ring-blue-600"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
              Messenger Bot
            </span>
          </div>
          <h3 className="font-bold text-sm text-slate-900">3. Facebook Page Messenger</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Auto-respond to incoming patient inquiries from Facebook Page with dynamic triage and direct booking confirmation.
          </p>
        </div>
      </div>

      {/* Detailed Config & Code Block Area */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-sky-600" />
              {activeTab === "website" && "Website Embed Snippet & JavaScript SDK"}
              {activeTab === "whatsapp" && "WhatsApp Business Webhook Configuration"}
              {activeTab === "facebook" && "Facebook Messenger Webhook & Graph API"}
              {activeTab === "fhir" && "HL7 / FHIR Clinical SBAR EMR Protocol"}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Production-ready endpoint definitions and payload examples for clinic IT administrators.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const text =
                  activeTab === "website"
                    ? websiteEmbedCode
                    : activeTab === "whatsapp"
                    ? whatsappWebhookPayload
                    : activeTab === "facebook"
                    ? messengerWebhookPayload
                    : fhirHandoffPayload;
                copyToClipboard(text, activeTab);
              }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedKey === activeTab ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-600" />
                  <span>Copy Configuration</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Code Content Block */}
        <div className="bg-slate-950 text-slate-200 rounded-xl p-4 font-mono text-xs overflow-x-auto border border-slate-800 leading-relaxed max-h-80">
          <pre>
            {activeTab === "website" && websiteEmbedCode}
            {activeTab === "whatsapp" && whatsappWebhookPayload}
            {activeTab === "facebook" && messengerWebhookPayload}
            {activeTab === "fhir" && fhirHandoffPayload}
          </pre>
        </div>

        {/* Endpoint Details Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Webhook URL</span>
            <span className="font-mono text-slate-800 font-semibold truncate block mt-0.5">
              /api/triage/chat
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Security Protocol</span>
            <span className="font-semibold text-emerald-600 flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5" /> TLS 1.3 & HIPAA Token
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Average Response Time</span>
            <span className="font-semibold text-sky-700 block mt-0.5">&lt; 850ms Triage Latency</span>
          </div>
        </div>
      </div>
    </div>
  );
};
