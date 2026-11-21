"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "en" | "te";

const en = {
  brand: "Hasta Rekha",
  tagline: "Your destiny, written in your hands.",
  taglineTe: "మీ చేతిలోనే మీ భవిష్యత్తు",
  nav: {
    about: "About",
    services: "Services",
    how: "How it works",
    testimonials: "Testimonials",
    faq: "FAQ",
    book: "Book now",
    myBookings: "My bookings",
    admin: "Admin",
    signIn: "Sign in",
  },
  hero: {
    title: "Read the lines of your destiny",
    subtitle:
      "A personal phone consultation with a trusted astrologer. Share your birth details, pick a time, and get guidance rooted in your Jathakam.",
    cta: "Book a consultation",
    price: "Only ₹9 for 10 minutes",
    trust: "UPI • Cards • Net banking • Instant confirmation",
  },
  about: {
    title: "About the astrologer",
    body: "With over 15 years of experience in Vedic astrology and palmistry, our astrologer has guided thousands of seekers through marriage, career, health and life decisions. Every reading is personal, compassionate and rooted in classical texts.",
    points: ["15+ years of practice", "Telugu & English", "Phone consultations"],
  },
  services: {
    title: "Services",
    items: [
      { name: "Jathakam Reading", desc: "Birth-chart based guidance for your biggest questions." },
      { name: "Palmistry", desc: "Life, head, heart and fate lines decoded over the phone." },
      { name: "Match Making", desc: "Compatibility guidance for marriage decisions." },
      { name: "Career & Timing", desc: "Muhurtham and timing advice for important moves." },
    ],
  },
  how: {
    title: "How it works",
    steps: [
      { title: "Pick a slot", desc: "Choose a 30-minute slot in the next 14 days." },
      { title: "Share birth details", desc: "Enter your date, time and place of birth." },
      { title: "Pay ₹9 & get a call", desc: "Pay securely by UPI. The astrologer calls you at your slot." },
    ],
  },
  testimonials: {
    title: "What seekers say",
    items: [
      { name: "Lakshmi R.", text: "The call was on time and the guidance about my career timing was spot on. Worth every rupee." },
      { name: "Suresh K.", text: "I was skeptical about paying ₹9 for astrology, but the reading was detailed and personal." },
      { name: "Anitha P.", text: "Booking took less than two minutes. The astrologer called exactly at the scheduled time." },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      { q: "How does the consultation work?", a: "You book a 30-minute slot and pay ₹9 online. At your slot time, the astrologer calls your phone for a 10-minute personal reading." },
      { q: "What payment methods are accepted?", a: "UPI, credit/debit cards and net banking through Razorpay." },
      { q: "What if I miss the call?", a: "Please keep your phone reachable. If the astrologer cannot reach you, contact us and we will reschedule or refund as per our refund policy." },
      { q: "Is my birth data safe?", a: "Yes. Your details are used only to prepare your reading and are never shared. See our Privacy Policy." },
      { q: "Can I cancel my booking?", a: "Cancellations are handled manually. Please contact us at least 2 hours before your slot." },
    ],
  },
  disclaimer:
    "Astrology guidance is for guidance and entertainment purposes and is not a substitute for medical, legal or financial advice.",
  footer: {
    rights: "All rights reserved.",
    links: { terms: "Terms", privacy: "Privacy", refund: "Refund Policy", contact: "Contact" },
  },
  book: {
    title: "Book your consultation",
    stepSlot: "Choose a slot",
    stepDetails: "Your details",
    stepPay: "Payment",
    available: "Available",
    held: "Held",
    booked: "Booked",
    blocked: "Blocked",
    past: "Past",
    name: "Full name",
    phone: "Phone number",
    dob: "Date of birth",
    tob: "Time of birth",
    tobUnknown: "I don't know",
    pob: "Place of birth",
    question: "Your question (optional)",
    questionPh: "e.g. marriage, career, health...",
    continue: "Continue",
    payNow: "Pay ₹9",
    processing: "Processing payment...",
    holdNote: "Your slot is held for 10 minutes while you pay.",
    signInNote: "Demo mode — sign-in is simulated. In production, Clerk handles phone OTP & Google sign-in.",
  },
  confirmation: {
    title: "Booking confirmed",
    willCall: "The astrologer will call you on",
    at: "at",
    bookingId: "Booking ID",
    note: "Please keep your phone reachable. The consultation lasts about 10 minutes.",
    viewBookings: "My bookings",
    bookAnother: "Book another slot",
    sendWhatsApp: "Send booking details on WhatsApp",
    whatsappHint: "Tap Send in WhatsApp so the astrologer can recognise your booking.",
    copyId: "Copy",
    copied: "Copied!",
  },
  myBookings: {
    title: "My bookings",
    upcoming: "Upcoming",
    past: "Past",
    empty: "No bookings yet.",
    sendWhatsApp: "Send details on WhatsApp",
    status: {
      pending: "Pending",
      confirmed: "Confirmed",
      completed: "Completed",
      missed: "Missed",
      cancelled: "Cancelled",
      expired: "Expired",
    },
  },
  admin: {
    title: "Admin dashboard",
    today: "Today",
    calendar: "Calendar",
    earnings: "Earnings",
    name: "Name",
    phone: "Phone",
    birth: "Birth details",
    question: "Question",
    status: "Status",
    actions: "Actions",
    markCompleted: "Mark completed",
    markMissed: "Mark missed",
    blockSlot: "Block slot",
    unblock: "Unblock",
    noBookings: "No bookings for this day.",
    notifyFailed: "Notification failed — call this customer",
    chatWhatsApp: "Chat on WhatsApp",
    demoNote: "Demo mode — in production this page is restricted to the astrologer's account.",
  },
  legal: {
    termsTitle: "Terms of Service",
    privacyTitle: "Privacy Policy",
    refundTitle: "Refund & Cancellation Policy",
    contactTitle: "Contact Us",
    lastUpdated: "Last updated",
  },
};

export type Dict = typeof en;

const te: Dict = {
  brand: "హస్త రేఖ",
  tagline: "మీ చేతిలోనే మీ భవిష్యత్తు",
  taglineTe: "Your destiny, written in your hands.",
  nav: {
    about: "మా గురించి",
    services: "సేవలు",
    how: "ఎలా పని చేస్తుంది",
    testimonials: "అభిప్రాయాలు",
    faq: "సాధారణ ప్రశ్నలు",
    book: "బుకింగ్ చేయండి",
    myBookings: "నా బుకింగ్‌లు",
    admin: "అడ్మిన్",
    signIn: "సైన్ ఇన్",
  },
  hero: {
    title: "మీ దినచర్య రేఖలను చదవండి",
    subtitle:
      "నమ్మకమైన జ్యోతిష్యుడితో వ్యక్తిగత ఫోన్ సంప్రదింపు. మీ జన్మ వివరాలను పంచుకోండి, సమయాన్ని ఎంచుకోండి, మీ జాతకంపై ఆధారపడి మార్గదర్శకత్వం పొందండి.",
    cta: "సంప్రదింపు బుకింగ్ చేయండి",
    price: "10 నిమిషాలకు కేవలం ₹9",
    trust: "UPI • కార్డులు • నెట్ బ్యాంకింగ్ • తక్షణ నిర్ధారణ",
  },
  about: {
    title: "జ్యోతిష్యుడి గురించి",
    body: "15 సంవత్సరాల వేద జ్యోతిష్యం మరియు హస్త రేఖా శాస్త్ర అనుభవంతో, మా జ్యోతిష్యుడు వివాహం, కెరీర్, ఆరోగ్యం మరియు జీవిత నిర్ణయాల్లో వేలాది మంది మార్గదర్శకత్వం చేశారు. ప్రతి పఠనం వ్యక్తిగతం, కరుణామయమైనది మరియు శాస్త్రీయ గ్రంథాలపై ఆధారపడి ఉంటుంది.",
    points: ["15+ సంవత్సరాల అనుభవం", "తెలుగు & ఇంగ్లీష్", "ఫోన్ సంప్రదింపులు"],
  },
  services: {
    title: "సేవలు",
    items: [
      { name: "జాతక పఠనం", desc: "మీ అతిపెద్ద ప్రశ్నలకు జన్మ రాశి ఆధారిత మార్గదర్శకత్వం." },
      { name: "హస్త రేఖా శాస్త్రం", desc: "జీవన, శిరస్రేఖ, హృదయ, నిత్య రేఖలను ఫోన్‌లో అర్థం చేసుకుంటాం." },
      { name: "కుళిక శాస్త్రం", desc: "వివాహ నిర్ణయాలకు అనుకూలత మార్గదర్శకత్వం." },
      { name: "కెరీర్ & సమయం", desc: "ముఖ్యమైన నిర్ణయాలకు ముహూర్తం మరియు సమయ సలహా." },
    ],
  },
  how: {
    title: "ఎలా పని చేస్తుంది",
    steps: [
      { title: "స్లాట్ ఎంచుకోండి", desc: "తదుపరి 14 రోజుల్లో 30 నిమిషాల స్లాట్ ఎంచుకోండి." },
      { title: "జన్మ వివరాలు ఇవ్వండి", desc: "మీ జన్మ తేదీ, సమయం, స్థలం నమోదు చేయండి." },
      { title: "₹9 చెల్లించండి & కాల్ పొందండి", desc: "UPI ద్వారా సురక్షితంగా చెల్లించండి. జ్యోతిష్యుడు మీ స్లాట్ సమయానికి కాల్ చేస్తారు." },
    ],
  },
  testimonials: {
    title: "వెతకేవారు చెబుతున్నది",
    items: [
      { name: "లక్ష్మి R.", text: "కాల్ సమయానికి వచ్చింది, నా కెరీర్ సమయం గురించి మార్గదర్శకత్వం ఖచ్చితంగా ఉంది. ప్రతి రూపాయికి విలువ ఉంది." },
      { name: "సురేష్ K.", text: "జ్యోతిష్యం కోసం ₹9 చెల్లించడంలో సందేహం ఉంది, కానీ పఠనం వివరంగా, వ్యక్తిగతంగా ఉంది." },
      { name: "అనిత P.", text: "బుకింగ్ రెండు నిమిషాల్లో అయింది. జ్యోతిష్యుడు షెడ్యూల్ చేసిన సమయానికి ఖచ్చితంగా కాల్ చేశారు." },
    ],
  },
  faq: {
    title: "సాధారణ ప్రశ్నలు",
    items: [
      { q: "సంప్రదింపు ఎలా జరుగుతుంది?", a: "మీరు 30 నిమిషాల స్లాట్ బుకింగ్ చేసి ₹9 ఆన్‌లైన్‌లో చెల్లిస్తారు. మీ స్లాట్ సమయానికి జ్యోతిష్యుడు మీ ఫోన్‌కు 10 నిమిషాల వ్యక్తిగత పఠనం కోసం కాల్ చేస్తారు." },
      { q: "ఏ చెల్లింపు పద్ధతులు ఆమోదయోగ్యమైనవి?", a: "Razorpay ద్వారా UPI, క్రెడిట్/డెబిట్ కార్డులు మరియు నెట్ బ్యాంకింగ్." },
      { q: "నేను కాల్ మిస్ చేస్తే ఏమవుతుంది?", a: "మీ ఫోన్ అందుబాటులో ఉంచండి. జ్యోతిష్యుడు మిమ్మల్ని చేరుకోలేకపోతే, మమ్మల్ని సంప్రదించండి — రీఫండ్ విధానం ప్రకారం రీషెడ్యూల్ లేదా రీఫండ్ చేస్తాం." },
      { q: "నా జన్మ సమాచారం సురక్షితంగా ఉందా?", a: "అవును. మీ వివరాలు మీ పఠనానికి మాత్రమే ఉపయోగిస్తారు, ఎప్పుడూ పంచబడవు. మా గోప్యతా విధానం చూడండి." },
      { q: "నా బుకింగ్ రద్దు చేయవచ్చా?", a: "రద్దులు మాన్యువల్‌గా నిర్వహిస్తాం. దయచేసి మీ స్లాట్‌కు కనీసం 2 గంటల ముందు మమ్మల్ని సంప్రదించండి." },
    ],
  },
  disclaimer:
    "జ్యోతిష్య మార్గదర్శకత్వం మార్గదర్శకత్వం మరియు వినోద ప్రయోజనాల కోసం మాత్రమే, వైద్య, చట్టపరమైన లేదా ఆర్థిక సలహాకు ప్రత్యామ్నాయం కాదు.",
  footer: {
    rights: "సర్వ హక్కులు రిజర్వ్ చేయబడ్డాయి.",
    links: { terms: "నియమాలు", privacy: "గోప్యత", refund: "రీఫండ్ విధానం", contact: "సంప్రదించండి" },
  },
  book: {
    title: "మీ సంప్రదింపు బుకింగ్ చేయండి",
    stepSlot: "స్లాట్ ఎంచుకోండి",
    stepDetails: "మీ వివరాలు",
    stepPay: "చెల్లింపు",
    available: "అందుబాటులో ఉంది",
    held: "కేటాయించబడింది",
    booked: "బుకింగ్ అయింది",
    blocked: "బ్లాక్ చేయబడింది",
    past: "గతమైంది",
    name: "పూర్తి పేరు",
    phone: "ఫోన్ నంబర్",
    dob: "జన్మ తేదీ",
    tob: "జన్మ సమయం",
    tobUnknown: "నాకు తెలియదు",
    pob: "జన్మ స్థలం",
    question: "మీ ప్రశ్న (ఐచ్ఛికం)",
    questionPh: "ఉదా. వివాహం, కెరీర్, ఆరోగ్యం...",
    continue: "కొనసాగించండి",
    payNow: "₹9 చెల్లించండి",
    processing: "చెల్లింపు ప్రాసెస్ అవుతోంది...",
    holdNote: "మీరు చెల్లించే వరకు మీ స్లాట్ 10 నిమిషాలు కేటాయించబడుతుంది.",
    signInNote: "డెమో మోడ్ — సైన్-ఇన్ అనుకరించబడింది. ప్రొడక్షన్‌లో Clerk ఫోన్ OTP & Google సైన్-ఇన్ నిర్వహిస్తుంది.",
  },
  confirmation: {
    title: "బుకింగ్ నిర్ధారించబడింది",
    willCall: "జ్యోతిష్యుడు మీకు కాల్ చేస్తారు",
    at: "సమయం",
    bookingId: "బుకింగ్ ID",
    note: "మీ ఫోన్ అందుబాటులో ఉంచండి. సంప్రదింపు సుమారు 10 నిమిషాలు ఉంటుంది.",
    viewBookings: "నా బుకింగ్‌లు",
    bookAnother: "మరొక స్లాట్ బుకింగ్ చేయండి",
    sendWhatsApp: "WhatsAppలో బుకింగ్ వివరాలు పంపండి",
    whatsappHint: "జ్యోతిష్యుడు మీ బుకింగ్‌ను గుర్తించడానికి WhatsAppలో Send నొక్కండి.",
    copyId: "కాపీ",
    copied: "కాపీ అయింది!",
  },
  myBookings: {
    title: "నా బుకింగ్‌లు",
    upcoming: "రాబోయేవి",
    past: "గతమైనవి",
    empty: "ఇంకా బుకింగ్‌లు లేవు.",
    sendWhatsApp: "WhatsAppలో వివరాలు పంపండి",
    status: {
      pending: "పెండింగ్",
      confirmed: "నిర్ధారించబడింది",
      completed: "పూర్తయింది",
      missed: "మిస్ అయింది",
      cancelled: "రద్దు చేయబడింది",
      expired: "గడువు ముగిసింది",
    },
  },
  admin: {
    title: "అడ్మిన్ డాష్‌బోర్డ్",
    today: "ఈరోజు",
    calendar: "క్యాలెండర్",
    earnings: "ఆదాయం",
    name: "పేరు",
    phone: "ఫోన్",
    birth: "జన్మ వివరాలు",
    question: "ప్రశ్న",
    status: "స్థితి",
    actions: "చర్యలు",
    markCompleted: "పూర్తయింది అని గుర్తించండి",
    markMissed: "మిస్ అయింది అని గుర్తించండి",
    blockSlot: "స్లాట్ బ్లాక్ చేయండి",
    unblock: "అన్‌బ్లాక్",
    noBookings: "ఈ రోజు బుకింగ్‌లు లేవు.",
    notifyFailed: "నోటిఫికేషన్ విఫలమైంది — ఈ కస్టమర్‌కు కాల్ చేయండి",
    chatWhatsApp: "WhatsAppలో చాట్",
    demoNote: "డెమో మోడ్ — ప్రొడక్షన్‌లో ఈ పేజీ జ్యోతిష్యుడి ఖాతాకు మాత్రమే అందుబాటులో ఉంటుంది.",
  },
  legal: {
    termsTitle: "సేవా నిబంధనలు",
    privacyTitle: "గోప్యతా విధానం",
    refundTitle: "రీఫండ్ & రద్దు విధానం",
    contactTitle: "మమ్మల్ని సంప్రదించండి",
    lastUpdated: "చివరిగా నవీకరించబడింది",
  },
};

const dicts: Record<Lang, Dict> = { en, te };

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
}

const Ctx = createContext<I18nCtx>({ lang: "en", setLang: () => {}, t: en });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("hr-lang") as Lang | null;
    if (saved === "te" || saved === "en") setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("hr-lang", l);
  };

  return <Ctx.Provider value={{ lang, setLang, t: dicts[lang] }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
