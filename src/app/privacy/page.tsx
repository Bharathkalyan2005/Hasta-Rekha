import LegalPage from "@/components/LegalPage";

export default function PrivacyPage() {
  return (
    <LegalPage titleKey="privacyTitle">
      <h2>1. Data we collect</h2>
      <p>
        When you book, we collect your name, phone number, date/time/place of birth, an optional
        question, and payment metadata processed by Razorpay. We never store card or UPI
        credentials.
      </p>
      <h2>2. How we use it</h2>
      <p>
        Your details are used solely to prepare and deliver your consultation, send confirmations,
        and operate the service. We do not sell or share your data with third parties except
        payment processors and hosting providers required to run the service.
      </p>
      <h2>3. Access & retention</h2>
      <p>
        Booking data is visible only to you and the astrologer. We retain data only as long as
        needed for the service and legal obligations.
      </p>
      <h2>4. Your rights (DPDP Act 2023)</h2>
      <p>
        You may request access, correction or deletion of your personal data by contacting us.
        We will respond within a reasonable time.
      </p>
      <h2>5. Security</h2>
      <p>
        We use industry-standard measures including encrypted transport, server-side payment
        verification, and restricted admin access.
      </p>
    </LegalPage>
  );
}
