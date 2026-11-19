import LegalPage from "@/components/LegalPage";

export default function TermsPage() {
  return (
    <LegalPage titleKey="termsTitle">
      <h2>1. Service</h2>
      <p>
        Hasta Rekha provides paid phone consultations with an astrologer. Each booking is for a
        30-minute slot; the consultation itself lasts approximately 10 minutes. Bookings are
        confirmed only after successful payment.
      </p>
      <h2>2. Booking & Payment</h2>
      <p>
        A slot is held for 10 minutes during checkout. Payment is processed by Razorpay. Prices
        are shown in INR and include all applicable fees at checkout.
      </p>
      <h2>3. User responsibilities</h2>
      <p>
        You must provide accurate birth details and a reachable phone number. The astrologer will
        call the number registered on your booking.
      </p>
      <h2>4. Disclaimer</h2>
      <p>
        Astrology guidance is for guidance and entertainment purposes only and is not a
        substitute for medical, legal or financial advice.
      </p>
      <h2>5. Changes</h2>
      <p>We may update these terms from time to time. Continued use of the site constitutes acceptance.</p>
    </LegalPage>
  );
}
