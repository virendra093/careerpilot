export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold tracking-wider text-[#E58B52]">About CareerPilot</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17243A] sm:text-4xl">
            Built to Make Early-Career Job Searching Transparent
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#17243A]/75">
            Engineering students and fresh graduates face a noisy job market: ambiguous experience
            requirements, missing salary details, duplicate listings, and zero feedback when
            applications go unanswered.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#17243A]/75">
            CareerPilot was architected as a transparent, database-backed workspace. Instead of
            black-box match percentages or fabricated market promises, every score, skill gap, and
            analytics insight is derived directly from your own records and stated job requirements.
          </p>

          <div className="mt-8 grid gap-6 border-t border-[#E8E8E5] pt-8 sm:grid-cols-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[#17243A]">
                Honest Eligibility Guidance
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#17243A]/75">
                Missing job fields trigger an Insufficient Information status rather than an unfair
                rejection, helping you know what to clarify with recruiters.
              </p>
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#17243A]">
                Extensible Architecture
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#17243A]/75">
                Built with modular Express REST APIs, relational MySQL 8 tables, and role-aware
                middleware ready for future placement coordinators and administrators.
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E8E8E5] bg-white lg:col-span-5">
          <img
            src="/src/assets/images/careerpilot_strategy_desk_1796834313667.jpg"
            alt="CareerPilot workspace focus"
            referrerPolicy="no-referrer"
            className="h-80 w-full object-cover"
          />
          <div className="p-5 text-xs leading-relaxed text-[#17243A]/70">
            Designed with a relational MySQL 8 core, JWT authentication, and clean React workflows
            suitable for daily job searching and technical portfolio demonstration.
          </div>
        </div>
      </div>
    </div>
  );
}
