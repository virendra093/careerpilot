import { RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function SettingsPage() {
  const { user, uiPreviewMode, dbStatus, refreshHealth } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#17243A]">Settings &amp; Environment</h1>
        <p className="mt-1 text-sm text-[#17243A]/70">
          Review account details, MySQL 8 / TiDB Cloud connection status, and deployment setup.
        </p>
      </div>

      <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
        <h2 className="font-display text-base font-semibold text-[#17243A]">Session Details</h2>
        <dl className="mt-4 divide-y divide-[#E8E8E5] text-sm">
          <div className="flex justify-between py-3">
            <dt className="text-[#17243A]/70">Session Mode</dt>
            <dd className="font-medium text-[#17243A]">
              {uiPreviewMode ? 'UI Preview Mode (No Database Connected)' : 'Authenticated Candidate'}
            </dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-[#17243A]/70">Email</dt>
            <dd className="font-medium text-[#17243A]">{user?.email || 'Not signed in'}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-[#17243A]/70">Auth Storage</dt>
            <dd className="text-xs font-medium text-[#3F8F72]">
              In-memory JWT Bearer token (never stored in browser storage)
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-[#17243A]">
            MySQL 8 / TiDB Cloud Connectivity
          </h2>
          <button
            type="button"
            onClick={refreshHealth}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8E5] px-3 py-1.5 text-xs font-medium text-[#17243A] hover:bg-[#F8F7F4]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Re-check Connection
          </button>
        </div>
        <div className="mt-3 grid gap-2 text-sm text-[#17243A]/80 sm:grid-cols-3">
          <p>
            Status:{' '}
            <strong className={dbStatus.connected ? 'text-[#3F8F72]' : 'text-[#C65C5C]'}>
              {dbStatus.connected ? 'Connected' : 'Not Connected'}
            </strong>
          </p>
          <p>
            Provider: <strong className="text-[#17243A]">{dbStatus.provider || 'MySQL 8'}</strong>
          </p>
          <p>
            TLS / SSL:{' '}
            <strong className="text-[#17243A]">
              {dbStatus.sslEnabled ? 'Enabled (TLSv1.2+)' : 'Disabled'}
            </strong>
          </p>
        </div>
        <p className="mt-2 text-xs text-[#17243A]/70">{dbStatus.message}</p>
      </div>

      <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
        <h2 className="font-display text-base font-semibold text-[#17243A]">
          Connecting TiDB Cloud MySQL Later
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#17243A]/75">
          CareerPilot&apos;s backend pool in <code className="font-mono">backend/config/db.js</code>{' '}
          automatically enables TLSv1.2 when <code className="font-mono">DB_PORT=4000</code>,{' '}
          <code className="font-mono">DB_SSL=true</code>, or a{' '}
          <code className="font-mono">*.tidbcloud.com</code> host is configured.
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-4 font-mono text-xs text-[#17243A]">
{`DB_HOST=gateway01.<region>.prod.aws.tidbcloud.com
DB_PORT=4000
DB_USER=<your-tidb-prefix>.root
DB_PASSWORD=<your-tidb-password>
DB_NAME=careerpilot
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=true`}
        </pre>
        <ul className="mt-4 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#17243A]/75">
          <li>
            Import <code className="font-mono">database/schema.sql</code> and{' '}
            <code className="font-mono">database/seed.sql</code> in the TiDB Cloud SQL Editor or
            via MySQL CLI.
          </li>
          <li>
            For ephemeral cloud servers, configure persistent object storage for uploaded resumes.
          </li>
        </ul>
      </div>
    </div>
  );
}
