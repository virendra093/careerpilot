import { AlertTriangle, CheckCircle2, Database, Info, X } from 'lucide-react';

export function ToastBanner({ toast, onDismiss }) {
  if (!toast) return null;
  const isError = toast.type === 'error';
  const isWarning = toast.type === 'warning';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-md items-start gap-3 rounded-lg border border-[#E8E8E5] bg-white px-4 py-3 shadow-lg"
    >
      {isError ? (
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C65C5C]" />
      ) : isWarning ? (
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#E58B52]" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#3F8F72]" />
      )}
      <p className="text-sm font-medium text-[#17243A]">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-2 rounded p-1 text-[#17243A]/60 transition-colors hover:bg-[#F8F7F4] hover:text-[#17243A]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = true,
  onConfirm,
  onCancel,
  loading = false,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17243A]/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-xl border border-[#E8E8E5] bg-white p-6 shadow-xl"
      >
        <h3 className="text-lg font-semibold text-[#17243A]">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#17243A]/75">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-[#E8E8E5] bg-white px-4 py-2 text-sm font-medium text-[#17243A] transition-colors hover:bg-[#F8F7F4] whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 ${
              destructive
                ? 'bg-[#C65C5C] hover:bg-[#b24b4b]'
                : 'bg-[#17243A] hover:bg-[#233554]'
            }`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="rounded-xl border border-[#E8E8E5] bg-white px-6 py-12 text-center">
      <h3 className="text-base font-semibold text-[#17243A]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#17243A]/70">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center rounded-lg bg-[#17243A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#233554] whitespace-nowrap shrink-0"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function LoadingRows({ count = 4 }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-14 animate-pulse rounded-lg border border-[#E8E8E5] bg-white/80"
        />
      ))}
    </div>
  );
}

export function DbStatusNotice({ dbStatus, compact = false }) {
  if (!dbStatus?.checked || dbStatus.connected) return null;

  return (
    <div
      role="alert"
      className={`rounded-xl border border-[#E58B52]/40 bg-[#E58B52]/10 ${
        compact ? 'p-3.5' : 'p-5'
      }`}
    >
      <div className="flex items-start gap-3">
        <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#E58B52]" />
        <div className="space-y-1 text-sm text-[#17243A]">
          <p className="font-semibold">
            {dbStatus.configured
              ? 'MySQL 8 Connection Required'
              : 'External MySQL 8 Database Not Configured Yet'}
          </p>
          <p className="text-[#17243A]/80 leading-relaxed">
            {dbStatus.message ||
              'Set DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME in your environment variables and run database/schema.sql to enable live registration and persistence.'}
          </p>
        </div>
      </div>
    </div>
  );
}
