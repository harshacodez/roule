import { Link } from 'react-router-dom'
import BackBtn from '@/components/BackBtn'
import { useEffect, useRef } from 'react'
import { animate } from '@/lib/motion'

export default function PrivacyPolicy() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.3 })
  }, [])
  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="flex items-center justify-between p-4">
          <BackBtn />
          <h1 className="text-lg font-bold">Privacy Policy</h1>
          <div className="w-10" />
        </div>
      </div>

      <article ref={ref} className="max-w-3xl mx-auto px-4 py-8 pb-16" style={{ opacity: 0, transform: 'translateY(12px)', willChange: 'transform, opacity' }}>
        <div className="prose prose-invert prose-slate max-w-none">
          <p className="text-sm text-muted-foreground mb-8">
            Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">1. Introduction</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            Roule.io (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) respects your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our gaming platform and related services (&quot;Service&quot;). By using the Service, you consent to the practices described herein.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">2. Information We Collect</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            We may collect: (a) <strong>Account information</strong> — email, display name, profile photo when you sign up; (b) <strong>Usage data</strong> — game activity, session duration, features used; (c) <strong>Device information</strong> — browser type, IP address, device identifiers; (d) <strong>Payment information</strong> — processed by third-party providers; we do not store full payment details; and (e) <strong>Communications</strong> — in-game chat and support correspondence.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">3. How We Use Your Information</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            We use collected information to: provide and improve the Service; personalize your experience; process transactions; enforce our Terms; communicate with you; analyze usage patterns; prevent fraud and abuse; and comply with legal obligations. We may use aggregated, anonymized data for analytics and research.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">4. Information Sharing and Disclosure</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            We do not sell your personal information. We may share information with: (a) <strong>Service providers</strong> — hosting, analytics, payment processors, authentication (e.g., Firebase); (b) <strong>Other players</strong> — your display name, avatar, and in-game actions are visible to players in your games; (c) <strong>Legal requirements</strong> — when required by law or to protect our rights; and (d) <strong>Business transfers</strong> — in connection with a merger, acquisition, or sale of assets.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">5. Data Retention</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            We retain your information for as long as your account is active or as needed to provide the Service. We may retain certain data after account deletion for legal compliance, dispute resolution, or legitimate business purposes. Anonymized or aggregated data may be retained indefinitely.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">6. Security</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            We implement industry-standard security measures to protect your data, including encryption in transit (HTTPS/TLS) and at rest where applicable. However, no method of transmission or storage is 100% secure. You are responsible for safeguarding your account credentials.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">7. Your Rights and Choices</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            Depending on your jurisdiction, you may have the right to: access, correct, or delete your personal data; object to or restrict processing; data portability; and withdraw consent. You can update account information in your profile settings. To exercise your rights or request account deletion, contact us through the Service. Users in the EEA/UK have additional rights under GDPR.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">8. Cookies and Tracking</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            We use cookies and similar technologies for authentication, session management, preferences, and analytics. You can control cookies through your browser settings. Disabling certain cookies may affect Service functionality.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">9. Children&apos;s Privacy</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            The Service is not intended for children under 13 (or the applicable age in your jurisdiction). We do not knowingly collect personal information from children. If you believe we have collected such information, please contact us and we will delete it promptly.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">10. International Transfers</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards (e.g., standard contractual clauses) when transferring data internationally.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">11. Changes to This Policy</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            We may update this Privacy Policy from time to time. We will notify you of material changes by posting the updated policy and updating the &quot;Last updated&quot; date. Your continued use of the Service after changes constitutes acceptance of the revised policy.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">12. Contact Us</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            For privacy-related questions or to exercise your rights, please contact us through the support options available in the Service.
          </p>

          <div className="mt-12 pt-6 border-t border-border">
            <Link to="/terms" className="text-primary hover:underline text-sm">
              Terms of Service
            </Link>
          </div>
        </div>
      </article>
    </div>
  )
}
