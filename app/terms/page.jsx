import FadeIn from '../../components/ui/FadeIn';

export const metadata = {
  title: 'Terms & Conditions | SMVITMAA',
};

export default function TermsPage() {
  return (
    <>
      <section className="page-header">
        <FadeIn className="wrapper">
          <h1>Terms &amp; Conditions</h1>
          <p>Guidelines for participating in the SMVITM Alumni Association Portal.</p>
        </FadeIn>
      </section>

      <section className="section-padding wrapper">
        <FadeIn>
          <div style={{ maxWidth: '850px', margin: '0 auto', background: 'white', padding: 'clamp(1.5rem, 4vw, 3rem)', borderRadius: '24px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-soft)' }}>
            <h2 style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>1. Membership &amp; Eligibility</h2>
            <p style={{ color: 'var(--text-body)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              The SMVITMAA Portal is intended for verified alumni, current students, and faculty of Shri Madhwa Vadiraja Institute of Technology &amp; Management, Bantakal. Members agree to provide accurate institutional and professional information.
            </p>

            <h2 style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>2. Community Conduct</h2>
            <p style={{ color: 'var(--text-body)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              All posts, comments, job listings, and yearbook wishes must remain respectful, constructive, and free from spam or unauthorized solicitation. Administrators reserve the right to moderate or remove content that violates community standards.
            </p>

            <h2 style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>3. Corpus Fund Contributions</h2>
            <p style={{ color: 'var(--text-body)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              Contributions to the SMVITM Alumni Corpus Fund are voluntary philanthropic donations governed by the Executive Committee&apos;s Corpus Fund Policy. Official 80G receipts are issued within 7–10 working days after realization of funds.
            </p>
          </div>
        </FadeIn>
      </section>
    </>
  );
}
