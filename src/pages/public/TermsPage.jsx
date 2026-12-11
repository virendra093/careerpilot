export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="font-display text-3xl font-bold tracking-tight text-[#17243A]">
        Terms and Conditions
      </h1>
      <p className="mt-2 text-xs text-[#17243A]/60">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#17243A]/80">
        <section>
          <h2 className="font-display text-lg font-semibold text-[#17243A]">
            1. Informational Guidance Only
          </h2>
          <p className="mt-2">
            CareerPilot provides eligibility calculations, skill demand summaries, and informational
            job risk indicators to help candidates organize their job search. CareerPilot does not
            guarantee that a job or employer is genuine, nor does a match score represent a hiring
            probability.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-[#17243A]">
            2. Acceptable Use &amp; Third-Party Job Links
          </h2>
          <p className="mt-2">
            Candidates are responsible for reviewing external employer portals before submitting
            applications or personal information. CareerPilot does not automatically submit job
            applications on your behalf.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-[#17243A]">
            3. Account Security
          </h2>
          <p className="mt-2">
            You are responsible for maintaining the confidentiality of your sign-in credentials and
            ensuring that uploaded documents comply with applicable size and format restrictions.
          </p>
        </section>
      </div>
    </div>
  );
}
