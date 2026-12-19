import { Link } from 'react-router-dom'
import BackBtn from '@/components/BackBtn'
import { useEffect, useRef } from 'react'
import { animate } from '@/lib/motion'

export default function TermsOfService() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.3 })
  }, [])
  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="flex items-center justify-between p-4">
          <BackBtn />
          <h1 className="text-lg font-bold">Terms of Service</h1>
          <div className="w-10" />
        </div>
      </div>

      <article ref={ref} className="max-w-3xl mx-auto px-4 py-8 pb-16" style={{ opacity: 0, transform: 'translateY(12px)', willChange: 'transform, opacity' }}>
        <div className="prose prose-invert prose-slate max-w-none">
          <p className="text-sm text-muted-foreground mb-8">
            Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">1. Acceptance of Terms</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            By accessing or using Roule.io (&quot;Service&quot;), operated by Roule.io (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;), you agree to be bound by these Terms of Service (&quot;Terms&quot;). If you do not agree to these Terms, do not use the Service.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">2. Description of Service</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            Roule.io provides an online gaming platform where users can play board games such as Tycoon, Ludo, and Crazy 8s with other players. The Service includes matchmaking, in-game purchases (themes, dice, decks), and social features. We reserve the right to modify, suspend, or discontinue any part of the Service at any time.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">3. Account Registration and Responsibilities</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            You may use the Service with or without an account. When you create an account, you agree to: (a) provide accurate and complete information; (b) maintain the security of your credentials; (c) promptly notify us of any unauthorized access; and (d) accept responsibility for all activity under your account. You must be at least 13 years of age (or the minimum age in your jurisdiction) to use the Service.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">4. Acceptable Use</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            You agree not to: (a) use the Service for any illegal purpose or in violation of any laws; (b) harass, abuse, or harm other users; (c) cheat, exploit bugs, or use unauthorized third-party tools; (d) impersonate others or misrepresent your affiliation; (e) attempt to gain unauthorized access to our systems or other accounts; (f) interfere with or disrupt the Service; or (g) use the Service to distribute malware or spam. We may suspend or terminate accounts that violate these rules.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">5. Intellectual Property</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            The Service, including its design, graphics, code, and content (excluding user-generated content), is owned by us and protected by copyright, trademark, and other intellectual property laws. You may not copy, modify, distribute, or create derivative works without our express written permission. Game mechanics and rules are inspired by classic public-domain games; we do not claim ownership of those underlying concepts.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">6. In-App Purchases and Virtual Currency</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            The Service may offer virtual currency (e.g., coins) and purchasable items (themes, dice, decks). All purchases are final and non-refundable except as required by law. Virtual items have no real-world value and cannot be exchanged for cash. We may change pricing or discontinue items at any time. Promotional offers may have additional terms.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">7. User Content</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            You retain ownership of content you submit (e.g., chat messages, usernames). By submitting content, you grant us a non-exclusive, royalty-free, worldwide license to use, display, and distribute it in connection with the Service. You represent that you have the right to grant this license and that your content does not violate any third-party rights.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">8. Disclaimers</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE. WE DISCLAIM ALL WARRANTIES, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">9. Limitation of Liability</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, DATA, OR GOODWILL, ARISING FROM YOUR USE OF THE SERVICE. OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM, OR ONE HUNDRED DOLLARS ($100), WHICHEVER IS GREATER.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">10. Termination</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            We may suspend or terminate your access to the Service at any time, with or without cause or notice. You may stop using the Service at any time. Upon termination, your right to use the Service ceases immediately. Provisions that by their nature should survive (e.g., disclaimers, limitation of liability) shall survive termination.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">11. Governing Law and Disputes</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            These Terms shall be governed by the laws of the jurisdiction in which we operate, without regard to conflict of law principles. Any disputes shall be resolved in the courts of that jurisdiction. You agree to waive any right to a jury trial or to participate in a class action.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">12. Changes to Terms</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            We may update these Terms from time to time. We will notify you of material changes by posting the new Terms on this page and updating the &quot;Last updated&quot; date. Your continued use of the Service after changes constitutes acceptance of the revised Terms. If you do not agree, you must stop using the Service.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">13. Contact</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            For questions about these Terms, please contact us through the support options available in the Service or at our designated contact address.
          </p>

          <div className="mt-12 pt-6 border-t border-border">
            <Link to="/privacy" className="text-primary hover:underline text-sm">
              Privacy Policy
            </Link>
          </div>
        </div>
      </article>
    </div>
  )
}
