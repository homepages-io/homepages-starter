import type { ReactNode } from "react";

import { Section, section } from "@homepages/concrete";

// Privacy terms are fixed legal chrome. Keeping the slot map empty prevents AI
// generation or property-level editing from changing the approved policy.
export const PrivacyPolicy = section(
  {
    key: "privacy-policy",
    label: "Privacy Policy",
    required: true,
    slots: {},
  },
  ({ nav }) => (
    <Section id={nav.selfAnchor} className="min-h-(--concrete-window-h) bg-background text-ink">
      <main className="mx-auto w-full max-w-[56rem] px-4 pb-16 pt-[6.5rem] lg:pt-28">
        <h1 className="mb-12 text-center text-hero font-medium leading-[1.12] tracking-[-0.02rem] lg:text-[2.5rem] lg:tracking-[-0.025rem] bp1440:text-[3rem] bp1440:tracking-[-0.03rem]">
          Privacy Policy
        </h1>

        <p className="mt-4 text-base leading-[1.5] text-ink/60">
          Effective Date: October 21, 2026
        </p>

        <div className="mb-16 mt-6 flex flex-col gap-8">
          <section>
            <p className="text-base leading-[1.5] text-grey">
              Welcome to this HomePages-powered website (&quot;we,&quot; &quot;our,&quot; or
              &quot;us&quot;). We respect your privacy. This policy describes how information
              is collected, used, and shared when you use this website. By sending your
              information through the site, you agree to this policy.
            </p>
          </section>

          <PolicySection title="Information We Collect">
            <p>
              When you choose to use the contact form, we collect only the information you
              enter:
            </p>
            <ul className="list-disc pl-6 marker:text-ink">
              <li>Name</li>
              <li>Email Address</li>
              <li>Phone Number</li>
            </ul>
          </PolicySection>

          <PolicySection title="How Your Information Is Used">
            <p>
              Your submission is sent to the licensed real estate professional who owns this
              website. That professional may contact you about the featured property or related
              questions. After the information is delivered, HomePages does not direct or
              control how the real estate professional uses it.
            </p>
          </PolicySection>

          <PolicySection title="Cookies and Tracking Technologies">
            <p>
              HomePages counts visits to this website without cookies and without storing
              anything on your device. A visit is recorded without identifying you.
            </p>
            <p>
              The real estate professional who owns this website may connect a customer
              relationship management (CRM) service, such as HubSpot, to it. When they do, that
              service&apos;s tracking code runs on this website, sets its own cookies, and records
              the pages you view and where your visit came from. If you send the contact form,
              the service can link those page views to your contact record. The service&apos;s
              own privacy policy governs its use of that information. You can block or delete
              its cookies in your browser settings.
            </p>
          </PolicySection>

          <PolicySection title="Third-Party Sharing">
            <p>
              We do not sell your personal information or disclose it to unrelated third
              parties. The real estate professional who owns this website receives your contact
              details so they can respond to your inquiry, as explained above, and any CRM
              service they have connected receives them on their behalf.
            </p>
          </PolicySection>

          <PolicySection title="Contacting Us About Privacy">
            <p>
              For questions or concerns about this policy or the handling of your information,
              email{" "}
              <a
                href="mailto:privacy@homepages.io"
                className="rounded-control text-ink hover:text-ink/70 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                privacy@homepages.io
              </a>
              . HomePages provides the platform that connects you with the real estate
              professional who owns this website. When appropriate, we can help direct your
              request to that professional.
            </p>
          </PolicySection>

          <PolicySection
            title="Updates to This Privacy Policy"
            titleClassName="text-base font-normal leading-[1.5] tracking-normal"
          >
            <p>
              We may revise this policy from time to time. The current version will remain
              posted on this page with its updated effective date.
            </p>
          </PolicySection>
        </div>
      </main>
    </Section>
  ),
);

function PolicySection({
  title,
  titleClassName = "text-title font-medium leading-[1.2] tracking-[-0.0175rem]",
  children,
}: {
  title: string;
  titleClassName?: string;
  children: ReactNode;
}): ReactNode {
  return (
    <section className="flex flex-col gap-4">
      <h2 className={titleClassName}>{title}</h2>
      <div className="flex flex-col gap-4 text-base leading-[1.5] text-grey">
        {children}
      </div>
    </section>
  );
}
