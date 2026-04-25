export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen py-32 px-4 md:px-12 max-w-4xl mx-auto font-inter text-slate-300">
      <h1 className="text-4xl md:text-6xl font-bold font-outfit text-white mb-8">Privacy Policy</h1>
      <p className="mb-6">Last updated: April 2026</p>

      <section className="mb-12">
        <h2 className="text-2xl font-bold text-amber-500 mb-4">1. Commitment to Privacy</h2>
        <p className="leading-relaxed mb-4">
          The Golden Saffron respects your privacy and is committed to protecting your personal data. 
          This privacy policy will inform you as to how we look after your personal data when you visit 
          our website or interact with our AI Concierge, in compliance with the Australian Privacy Principles (APPs) 
          contained in the Privacy Act 1988 (Cth).
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-bold text-amber-500 mb-4">2. Information We Collect</h2>
        <p className="leading-relaxed mb-4">
          When you use our Voice AI Concierge to place an order, we may collect the following data:
        </p>
        <ul className="list-disc pl-6 mb-4 space-y-2">
          <li><strong>Identity Data:</strong> First name and last name.</li>
          <li><strong>Contact Data:</strong> Phone number and delivery address.</li>
          <li><strong>Voice Data:</strong> Audio recordings of your interaction with our AI for quality and training purposes (processed securely via ElevenLabs).</li>
          <li><strong>Transaction Data:</strong> Details about payments to and from you and other details of products you have purchased from us.</li>
        </ul>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-bold text-amber-500 mb-4">3. Security and Payment Processing (PCI DSS)</h2>
        <p className="leading-relaxed mb-4">
          We take the security of your data seriously. We do not store or process your credit card details directly on our servers 
          or through our AI agent. All payments are securely processed by our third-party payment gateway, Stripe, which is fully 
          compliant with the Payment Card Industry Data Security Standard (PCI DSS). You will receive a secure payment link via SMS 
          to complete your transaction.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-bold text-amber-500 mb-4">4. Contact Us</h2>
        <p className="leading-relaxed mb-4">
          If you have any questions about this privacy policy or our privacy practices, please contact us at privacy@thegoldensaffron.com.au.
        </p>
      </section>
    </div>
  );
}
