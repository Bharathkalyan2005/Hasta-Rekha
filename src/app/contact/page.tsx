import LegalPage from "@/components/LegalPage";

export default function ContactPage() {
  return (
    <LegalPage titleKey="contactTitle">
      <h2>Get in touch</h2>
      <p>
        For booking help, rescheduling, refunds or privacy requests, reach us through any of the
        channels below. Please include your booking ID and registered phone number.
      </p>
      <h2>Email</h2>
      <p>
        <a href="mailto:hello@hastareakha.in" className="text-indigo underline decoration-indigo/40">
          hello@hastarekha.in
        </a>
      </p>
      <h2>Phone / WhatsApp</h2>
      <p>+91 98765 43210 (Mon–Sat, 9 AM – 9 PM IST)</p>
      <h2>Response time</h2>
      <p>We aim to respond within 24 hours.</p>
    </LegalPage>
  );
}
