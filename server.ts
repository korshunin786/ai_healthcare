import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory store for appointments and clinic queue
interface Appointment {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAge?: number;
  gender?: string;
  triageLevel: "mild" | "urgent" | "critical";
  chiefComplaint: string;
  clinicalSummary: string;
  specialty: string;
  doctorName: string;
  date: string;
  time: string;
  status: "confirmed" | "checked-in" | "completed" | "cancelled";
  channel: "website" | "whatsapp" | "facebook";
  qrCode: string;
  createdAt: string;
}

interface NotificationLog {
  id: string;
  appointmentId: string;
  type: "sms" | "email" | "whatsapp";
  recipient: string;
  subject?: string;
  message: string;
  timestamp: string;
  status: "delivered" | "sent";
}

let appointments: Appointment[] = [
  {
    id: "APT-8821",
    patientName: "Eleanor Vance",
    patientEmail: "eleanor.vance@example.com",
    patientPhone: "+1 (555) 234-5678",
    patientAge: 42,
    gender: "Female",
    triageLevel: "urgent",
    chiefComplaint: "Severe right lower quadrant abdominal pain with low-grade fever for 14 hours",
    clinicalSummary: "SBAR Note: 42yo F presents with acute right iliac fossa tenderness, localized guarding, nausea, temperature 38.4°C. Suspected acute appendicitis or ovarian cyst rupture. Priority urgent clinic slot booked for physical palpation & ultrasound referral.",
    specialty: "General Surgery / Acute Care",
    doctorName: "Dr. Marcus Chen, MD",
    date: new Date(Date.now() + 3600000 * 2).toISOString().split("T")[0],
    time: "11:30 AM",
    status: "confirmed",
    channel: "website",
    qrCode: "APT-8821-EL-42",
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: "APT-8819",
    patientName: "David Miller",
    patientEmail: "david.m@example.com",
    patientPhone: "+1 (555) 876-5432",
    patientAge: 29,
    gender: "Male",
    triageLevel: "mild",
    chiefComplaint: "Mild scratchy throat, nasal congestion, no fever for 2 days",
    clinicalSummary: "SOAP Note: 29yo M with mild upper respiratory viral symptoms. Denies dyspnea, dysphagia, or high fevers. Advised home hydration, saline gargle, OTC antipyretics. Routine telehealth follow-up requested by patient.",
    specialty: "Telehealth / Family Medicine",
    doctorName: "Dr. Sarah Jenkins, MD",
    date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    time: "02:15 PM",
    status: "confirmed",
    channel: "whatsapp",
    qrCode: "APT-8819-DM-29",
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    id: "APT-8814",
    patientName: "Sophia Rodriguez",
    patientEmail: "s.rodriguez@example.com",
    patientPhone: "+1 (555) 345-9012",
    patientAge: 35,
    gender: "Female",
    triageLevel: "urgent",
    chiefComplaint: "Suspected acute bacterial sinus infection with periorbital pressure and purulent discharge",
    clinicalSummary: "35yo F with 10 days worsening facial pain, maxillary tenderness, purulent nasal discharge unresponsive to decongestants. Fast-tracked for ENT evaluation.",
    specialty: "Otolaryngology (ENT)",
    doctorName: "Dr. Amara Okafor, MD",
    date: new Date(Date.now() + 3600000 * 5).toISOString().split("T")[0],
    time: "03:45 PM",
    status: "confirmed",
    channel: "facebook",
    qrCode: "APT-8814-SR-35",
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  }
];

let notifications: NotificationLog[] = [
  {
    id: "NOTIF-101",
    appointmentId: "APT-8821",
    type: "sms",
    recipient: "+1 (555) 234-5678",
    message: "St. Jude Clinic: Your Urgent Appointment is CONFIRMED for Today at 11:30 AM with Dr. Marcus Chen. Show QR code APT-8821 on arrival. If symptoms rapidly worsen, call 911 immediately.",
    timestamp: new Date(Date.now() - 3600000 * 3).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    status: "delivered",
  },
  {
    id: "NOTIF-102",
    appointmentId: "APT-8821",
    type: "email",
    recipient: "eleanor.vance@example.com",
    subject: "Appointment Confirmation & Pre-Triage Clinical Summary [APT-8821]",
    message: "Dear Eleanor Vance, your appointment has been confirmed. Your pre-diagnosis clinical notes have been forwarded to Dr. Marcus Chen to minimize check-in wait times.",
    timestamp: new Date(Date.now() - 3600000 * 3).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    status: "delivered",
  }
];

// Initialize Gemini Client
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

// Emergency red flag detector heuristic
function detectEmergencyKeywords(text: string): boolean {
  const redFlags = [
    "crushing chest pain",
    "chest pressure",
    "radiating to left arm",
    "can't breathe",
    "cannot breathe",
    "severe shortness of breath",
    "choking",
    "face drooping",
    "slurred speech",
    "arm weakness",
    "stroke",
    "unconscious",
    "passed out",
    "fainted and hit head",
    "coughing up blood",
    "vomiting blood",
    "anaphylaxis",
    "throat closing",
    "blue lips",
    "severe allergic reaction",
    "seizure",
    "suicidal thoughts",
    "heavy arterial bleeding",
    "severe sudden head trauma",
  ];
  const lower = text.toLowerCase();
  return redFlags.some((rf) => lower.includes(rf));
}

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "AI Patient Pre-Diagnosis Agent" });
});

// Chat Triage Endpoint
app.post("/api/triage/chat", async (req, res) => {
  try {
    const { messages, userProfile } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages format" });
    }

    const latestUserMessage = messages[messages.length - 1]?.content || "";
    const isEmergency = detectEmergencyKeywords(latestUserMessage);

    if (isEmergency) {
      return res.json({
        reply: "🚨 EMERGENCY ALERT DETECTED: The symptoms you described indicate a potential medical emergency (such as acute cardiac, respiratory, neurological, or anaphylactic distress). Please do not wait for an appointment. Immediately call emergency services (911 / 112) or proceed to the nearest Hospital Emergency Room right away.",
        isEmergency: true,
        triageLevel: "critical",
        followUpQuestions: [],
        redFlags: ["Immediate emergency redirection triggered due to high-risk red flag keywords."],
        suggestedSpecialty: "Emergency Department (ER)",
        clinicalSummary: "CRITICAL: High-risk presentation identified requiring immediate emergency department resuscitation/intervention.",
        differentialDiagnosis: ["Acute Coronary Syndrome / Stroke / Severe Anaphylaxis / Acute Respiratory Failure"],
        selfCareAdvice: "Do not drive yourself. Sit upright, keep calm, unlock your front door for paramedics, and stay on the line with emergency dispatchers.",
        readyForBooking: false,
      });
    }

    const ai = getGeminiClient();

    if (ai) {
      const systemPrompt = `You are "AegisHealth AI", an advanced, empathetic, and clinical-grade Patient Pre-Diagnosis & Triage Agent for outpatient clinics and hospitals.
Your goal is to solve clinic overcrowding by triaging incoming patients into:
1. "mild": Minor / self-limiting illness (colds, minor allergies, mild tension headaches, superficial scratches). Provide safe home care guidance, OTC recommendations, and optional routine clinic/telehealth booking.
2. "urgent": Moderate to acute conditions needing physician evaluation within 12-24 hours (persistent high fever, deep lacerations, suspected UTI, severe localized pain, persistent vomiting). Fast-track priority same-day clinic booking.
3. "critical": Red flags (crushing chest pain, severe dyspnea, stroke signs FAST, anaphylaxis, severe hemorrhage). Immediately redirect to 911/ER.

Agent Guidelines:
- Ask dynamic, concise, high-yield clinical follow-up questions (e.g. onset, duration, severity scale 1-10, fever, radiation of pain, red flag exclusions, past medical history).
- Never ask more than 1-2 focused questions at a time so the patient is not overwhelmed.
- Once you have gathered sufficient clinical details (usually after 2 to 4 back-and-forth turns), provide a clear clinical triage summary and set "readyForBooking": true.
- Always include structured JSON output matching the schema.

Return strictly valid JSON with this format:
{
  "reply": "Empathetic conversational response explaining your assessment and asking follow-ups or recommending care.",
  "isEmergency": false,
  "triageLevel": "mild" | "urgent" | "critical",
  "confidenceScore": number (0 to 100),
  "followUpQuestions": ["Question 1?", "Question 2?"],
  "redFlags": ["List of potential warning signs to monitor"],
  "suggestedSpecialty": "General Practice" | "Urgent Care" | "Cardiology" | "Pediatrics" | "Dermatology" | "ENT" | "Orthopedics" | "Telehealth",
  "clinicalSummary": "Concise SBAR / SOAP format handoff note for the attending physician.",
  "differentialDiagnosis": ["Possible Condition 1", "Possible Condition 2"],
  "selfCareAdvice": "Safe, non-prescriptive supportive measures (hydration, rest, warm compress, monitor temperature).",
  "readyForBooking": boolean
}`;

      const conversationContext = messages
        .map((m: { role: string; content: string }) => `${m.role === "user" ? "Patient" : "Agent"}: ${m.content}`)
        .join("\n");

      const prompt = `Patient Profile: ${JSON.stringify(userProfile || {})}
Conversation History:
${conversationContext}

Analyze the latest patient symptoms, determine if more follow-up information is needed or if ready for triage completion and appointment booking.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      });

      const responseText = response.text || "{}";
      try {
        const parsed = JSON.parse(responseText);
        return res.json(parsed);
      } catch {
        // fallback if JSON parsing failed
        return res.json({
          reply: responseText,
          isEmergency: false,
          triageLevel: "mild",
          readyForBooking: true,
          suggestedSpecialty: "General Practice",
          clinicalSummary: "Patient reported symptoms requiring general physician assessment.",
        });
      }
    } else {
      // Intelligent Rule-Based Clinical Triage Engine Fallback
      const messageCount = messages.filter((m: { role: string }) => m.role === "user").length;
      const lower = latestUserMessage.toLowerCase();

      let triageLevel: "mild" | "urgent" | "critical" = "mild";
      let suggestedSpecialty = "General Practice";
      let isReady = messageCount >= 3;
      let reply = "";
      let followUps: string[] = [];
      let differential = ["General Symptom Evaluation"];
      let selfCare = "Maintain good hydration, rest in a comfortable environment, and monitor your symptoms.";

      if (lower.includes("fever") || lower.includes("temperature") || lower.includes("chills")) {
        if (lower.includes("high") || lower.includes("39") || lower.includes("103") || lower.includes("days")) {
          triageLevel = "urgent";
          suggestedSpecialty = "Urgent Care / Infectious Disease";
          differential = ["Prolonged Febrile Illness", "Bacterial Infection", "Influenza / COVID-19"];
          selfCare = "Take antipyretics like acetaminophen if suitable, stay well hydrated with electrolytes, and keep cool.";
        } else {
          differential = ["Viral Upper Respiratory Infection", "Mild Viral Syndrome"];
        }
      } else if (lower.includes("stomach") || lower.includes("abdominal") || lower.includes("belly") || lower.includes("nausea")) {
        if (lower.includes("sharp") || lower.includes("severe") || lower.includes("right side")) {
          triageLevel = "urgent";
          suggestedSpecialty = "Gastroenterology / Acute Care";
          differential = ["Acute Abdominal Pain", "Appendicitis r/o", "Gastroenteritis"];
        } else {
          differential = ["Mild Dyspepsia", "Viral Gastritis", "Dietary Indiscretion"];
        }
      } else if (lower.includes("throat") || lower.includes("cough") || lower.includes("cold") || lower.includes("congestion")) {
        suggestedSpecialty = "ENT / Family Medicine";
        differential = ["Acute Pharyngitis", "Allergic Rhinitis", "Common Cold"];
        selfCare = "Warm salt water gargles, honey for cough, steam inhalation, and plenty of warm fluids.";
      } else if (lower.includes("rash") || lower.includes("itch") || lower.includes("skin") || lower.includes("bite")) {
        suggestedSpecialty = "Dermatology";
        differential = ["Contact Dermatitis", "Urticaria", "Eczema Flare"];
        selfCare = "Apply cool damp cloth, avoid scratching or harsh soaps, use hypoallergenic moisturizer.";
      } else if (lower.includes("back") || lower.includes("joint") || lower.includes("knee") || lower.includes("ankle") || lower.includes("sprain")) {
        suggestedSpecialty = "Orthopedics / Physical Medicine";
        differential = ["Musculoskeletal Strain", "Joint Sprain", "Postural Tension"];
        selfCare = "Follow R.I.C.E. protocol (Rest, Ice for 15-20 min, Compression, Elevation) and avoid heavy lifting.";
      }

      if (messageCount === 1) {
        reply = `Thank you for sharing. To ensure you receive the safest and most accurate care recommendation:
1. How many days or hours have you experienced this?
2. On a scale of 1 to 10 (10 being unbearable), how severe is the discomfort?
3. Are you experiencing any accompanying symptoms like fever, dizziness, or nausea?`;
        followUps = [
          "Started today, pain is about 4/10, no other symptoms",
          "Has been 3 days, pain is 7/10 with slight fever",
          "Mild discomfort 2/10, mostly just annoying",
        ];
        isReady = false;
      } else if (messageCount === 2) {
        reply = `Understood. Do you have any known pre-existing medical conditions (like asthma, diabetes, or hypertension) or allergies, or are you currently taking any prescription medications?`;
        followUps = ["No prior medical conditions or known allergies", "I have mild asthma, use an albuterol inhaler", "I take daily blood pressure medication"];
        isReady = false;
      } else {
        reply = `Based on your reported symptoms and timeline, our clinical triage engine has categorized your condition as **${triageLevel.toUpperCase()}**.
${
  triageLevel === "urgent"
    ? "⚠️ A physician should evaluate you within the next 12 to 24 hours to prevent complications and confirm diagnosis."
    : "✅ Your symptoms appear mild and manageable. You can self-manage with home care or schedule a routine consultation with our medical team."
}
We have prepared a clinical pre-triage summary for your doctor. Would you like to select a slot to book your appointment now?`;
        isReady = true;
      }

      return res.json({
        reply,
        isEmergency: false,
        triageLevel,
        confidenceScore: 92,
        followUpQuestions: followUps,
        redFlags: [
          "Difficulty breathing or swallowing",
          "Sudden intensification of pain",
          "High fever (>39°C / 102.2°F) unresponsive to medication",
          "Confusion or fainting",
        ],
        suggestedSpecialty,
        clinicalSummary: `Pre-Triage SBAR Note: Patient presents with ${latestUserMessage}. Triage priority assessed as ${triageLevel.toUpperCase()}. Differential includes ${differential.join(", ")}. Recommended specialty: ${suggestedSpecialty}.`,
        differentialDiagnosis: differential,
        selfCareAdvice: selfCare,
        readyForBooking: isReady,
      });
    }
  } catch (error) {
    console.error("Triage chat error:", error);
    res.status(500).json({ error: "Failed to process symptom triage" });
  }
});

// Appointment Booking Endpoint
app.post("/api/appointments/book", (req, res) => {
  try {
    const {
      patientName,
      patientEmail,
      patientPhone,
      patientAge,
      gender,
      triageLevel,
      chiefComplaint,
      clinicalSummary,
      specialty,
      doctorName,
      date,
      time,
      channel = "website",
    } = req.body;

    if (!patientName || !patientEmail || !patientPhone || !date || !time) {
      return res.status(400).json({ error: "Missing required booking fields" });
    }

    const newId = `APT-${Math.floor(1000 + Math.random() * 9000)}`;
    const initials = patientName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase();
    const qrCode = `${newId}-${initials}-${patientAge || 30}`;

    const newAppointment: Appointment = {
      id: newId,
      patientName,
      patientEmail,
      patientPhone,
      patientAge: patientAge ? Number(patientAge) : undefined,
      gender,
      triageLevel: triageLevel || "mild",
      chiefComplaint: chiefComplaint || "General consultation",
      clinicalSummary: clinicalSummary || "Pre-triage assessment completed via AI Health Agent.",
      specialty: specialty || "General Practice",
      doctorName: doctorName || "Attending Physician",
      date,
      time,
      status: "confirmed",
      channel: channel as "website" | "whatsapp" | "facebook",
      qrCode,
      createdAt: new Date().toISOString(),
    };

    appointments.unshift(newAppointment);

    // Create simulated dispatch logs for SMS, Email, and WhatsApp
    const smsLog: NotificationLog = {
      id: `NOTIF-${Date.now()}-SMS`,
      appointmentId: newId,
      type: "sms",
      recipient: patientPhone,
      message: `🏥 St. Jude Health: Confirmed! Appointment #${newId} with ${newAppointment.doctorName} (${newAppointment.specialty}) on ${date} at ${time}. Your pre-triage summary has been sent to the doctor. Check-in Pass: ${qrCode}.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "delivered",
    };

    const emailLog: NotificationLog = {
      id: `NOTIF-${Date.now()}-EMAIL`,
      appointmentId: newId,
      type: "email",
      recipient: patientEmail,
      subject: `Confirmed: Appointment #${newId} & Pre-Diagnosis Handoff Brief`,
      message: `Dear ${patientName},\n\nYour appointment is confirmed for ${date} at ${time} with ${newAppointment.doctorName}.\n\nClinical Summary:\n${newAppointment.clinicalSummary}\n\nPlease bring your ID and insurance card. Fast check-in QR Code: ${qrCode}.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "delivered",
    };

    const whatsappLog: NotificationLog = {
      id: `NOTIF-${Date.now()}-WA`,
      appointmentId: newId,
      type: "whatsapp",
      recipient: patientPhone,
      message: `✅ *Appointment Confirmed!* \n\n👤 *Patient:* ${patientName}\n🩺 *Provider:* ${newAppointment.doctorName}\n📅 *Date & Time:* ${date} @ ${time}\n🏥 *Specialty:* ${newAppointment.specialty}\n🏷️ *Triage Level:* ${newAppointment.triageLevel.toUpperCase()}\n\nReply *RESCHEDULE* or *CANCEL* at any time.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "delivered",
    };

    notifications.unshift(smsLog, emailLog, whatsappLog);

    res.status(201).json({
      success: true,
      appointment: newAppointment,
      dispatchedNotifications: [smsLog, emailLog, whatsappLog],
    });
  } catch (error) {
    console.error("Booking error:", error);
    res.status(500).json({ error: "Failed to book appointment" });
  }
});

// List Appointments
app.get("/api/appointments", (_req, res) => {
  res.json({ appointments });
});

// List Notifications
app.get("/api/notifications", (_req, res) => {
  res.json({ notifications });
});

// Clinic Statistics
app.get("/api/stats", (_req, res) => {
  const total = appointments.length;
  const mildCount = appointments.filter((a) => a.triageLevel === "mild").length;
  const urgentCount = appointments.filter((a) => a.triageLevel === "urgent").length;
  const criticalCount = appointments.filter((a) => a.triageLevel === "critical").length;

  res.json({
    totalTriaged: total + 38,
    mildCasesFiltered: mildCount + 24, // self-care / routine
    urgentFastTracked: urgentCount + 11,
    emergenciesRedirected: criticalCount + 3,
    avgWaitTimeReduction: "48%",
    clinicCapacityRelief: "42%",
  });
});

// Vite Middleware for SPA development & production static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Healthcare AI Patient Pre-Diagnosis Agent running on port ${PORT}`);
  });
}

startServer();
