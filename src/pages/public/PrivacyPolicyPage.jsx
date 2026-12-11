export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="font-display text-3xl font-bold tracking-tight text-[#17243A]">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-[#17243A]/60">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#17243A]/80">
        <section>
          <h2 className="font-display text-lg font-semibold text-[#17243A]">
            1. Information You Provide
          </h2>
          <p className="mt-2">
            CareerPilot stores your account email, hashed password, candidate profile details,
            skills, manually added or imported job records, application tracking history, reminders,
            interviews, and uploaded resumes solely inside your configured MySQL 8 database and
            configured file storage.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-[#17243A]">
            2. Ownership &amp; Access Controls
          </h2>
          <p className="mt-2">
            Uploaded resumes and private candidate records are scoped strictly to your authenticated
            account on the backend. CareerPilot never publishes candidate profiles or resumes
            publicly.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-[#17243A]">
            3. External AI Assistant Usage
          </h2>
          <p className="mt-2">
            When you use the Claude.ai prompt workflow, CareerPilot generates a local prompt string
            for you to copy manually. No data is transmitted to external AI providers by the
            platform unless you explicitly choose to paste it into an external assistant.
          </p>
        </section>
      </div>
    </div>
  );
}
