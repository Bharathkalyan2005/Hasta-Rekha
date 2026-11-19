import LegalPage from "@/components/LegalPage";

export default function RefundPage() {
  return (
    <LegalPage titleKey="refundTitle">
      <h2>1. General policy</h2>
      <p>
        Each consultation is a personal service delivered at a scheduled time. Once the
        consultation has been delivered, the fee is non-refundable.
      </p>
      <h2>2. Astrologer misses the call</h2>
      <p>
        If the astrologer fails to call at your scheduled slot, contact us within 24 hours with
        your booking ID. We will offer a free reschedule or a full refund to your original payment
        method.
      </p>
      <h2>3. Customer unavailable</h2>
      <p>
        If you miss the call or are unreachable, please contact us within 24 hours to reschedule
        once. Repeated no-shows may be refused service.
      </p>
      <h2>4. Technical failures</h2>
      <p>
        If a payment is captured but no booking is confirmed due to a technical error, we will
        confirm your booking or refund you in full.
      </p>
      <h2>5. How to request</h2>
      <p>
        Email or WhatsApp us with your booking ID and registered phone number. Refunds are
        processed manually to the original payment method within 5–7 business days.
      </p>
    </LegalPage>
  );
}
