import FadeIn from '../../components/ui/FadeIn';

export const metadata = {
  title: 'Privacy Policy | SMVITMAA',
};

export default function PrivacyPage() {
  return (
    <>
      <section className="page-header">
        <FadeIn className="wrapper">
          <h1>Privacy Policy</h1>
          <p>How SMVITM Alumni Association collects, uses, and protects your information.</p>
        </FadeIn>
      </section>

      <section className="section-padding wrapper">
        <FadeIn>
          <div style={{ maxWidth: '850px', margin: '0 auto', background: 'white', padding: 'clamp(1.5rem, 4vw, 3rem)', borderRadius: '24px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-soft)' }}>
            <h2 style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>1. Information We Collect</h2>
            <p style={{ color: 'var(--text-body)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              When you register on the SMVITM Alumni Association (SMVITMAA) Portal, we collect your name, email address, graduation batch, department, role, and optional career details (such as company, job title, location, LinkedIn URL, and bio) to build and maintain the institutional alumni network.
            </p>

            <h2 style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>2. How We Use Your Data</h2>
            <p style={{ color: 'var(--text-body)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              Your profile information is used to power the Alumni Directory, Digital Yearbook, Mentorship Program, Community Forum, and institutional event communications. Contribution and contact form submissions are used strictly for alumni relations, 80G tax receipt issuance, and responding to your inquiries.
            </p>

            <h2 style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>3. Data Security &amp; Access</h2>
            <p style={{ color: 'var(--text-body)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              Authentication and database records are hosted securely via Supabase with Row-Level Security (RLS) policies. You may update your profile details at any time from your dashboard or request account removal by contacting <a href="mailto:alumni@sode-edu.in" style={{ color: 'var(--primary-color)', fontWeight: 600 }}>alumni@sode-edu.in</a>.
            </p>
          </div>
        </FadeIn>
      </section>
    </>
  );
}
