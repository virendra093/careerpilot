import { Link } from 'react-router-dom';

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-14">
      <div className="rounded-xl border border-[#E8E8E5] bg-white p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-[#17243A]">Password Recovery</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#17243A]/75">
          CareerPilot does not transmit password-reset emails unless an external SMTP delivery
          provider is configured in your backend environment.
        </p>

        <div className="mt-5 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-4 text-xs leading-relaxed text-[#17243A]/80">
          <p className="font-semibold text-[#17243A]">Self-Hosted / Local Recovery</p>
          <p className="mt-1">
            If you manage this MySQL 8 instance directly, generate a new bcrypt hash and update the{' '}
            <code className="font-mono">password_hash</code> column for your user row in the{' '}
            <code className="font-mono">users</code> table, or contact your workspace administrator.
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between text-sm">
          <Link to="/login" className="font-semibold text-[#17243A] underline underline-offset-2">
            Back to Sign In
          </Link>
          <Link to="/contact" className="text-[#17243A]/70 hover:text-[#17243A]">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
