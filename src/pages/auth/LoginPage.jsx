import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { DbStatusNotice } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function LoginPage() {
  const { login, dbStatus, enterUiPreviewMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const fromPath = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values.email, values.password);
      navigate(fromPath, { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  const handleOpenUiPreview = () => {
    enterUiPreviewMode();
    navigate(fromPath, { replace: true });
  };

  return (
    <div className="mx-auto max-w-md px-6 py-14">
      <div className="rounded-xl border border-[#E8E8E5] bg-white p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-[#17243A]">Sign In to CareerPilot</h1>
        <p className="mt-1.5 text-sm text-[#17243A]/70">
          Access your candidate profile, eligibility analyzer, and application pipeline.
        </p>

        <div className="mt-5">
          <DbStatusNotice dbStatus={dbStatus} compact />
        </div>

        {dbStatus.checked && !dbStatus.connected && (
          <div className="mt-4 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-4">
            <p className="text-xs font-semibold text-[#17243A]">
              Developing Frontend Without Database Credentials?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#17243A]/75">
              Inspect every dashboard screen in read-only UI Preview Mode. No fake records are saved.
            </p>
            <button
              type="button"
              onClick={handleOpenUiPreview}
              className="mt-3 w-full rounded-lg border border-[#17243A] bg-white px-4 py-2 text-xs font-semibold text-[#17243A] transition-colors hover:bg-[#17243A] hover:text-white"
            >
              Inspect Dashboard UI (No Database Mode)
            </button>
          </div>
        )}

        {serverError && (
          <div className="mt-5 rounded-lg border border-[#C65C5C]/40 bg-[#C65C5C]/10 px-4 py-3 text-sm text-[#C65C5C]">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#17243A]">Email Address</label>
            <input
              type="email"
              autoComplete="email"
              {...register('email', { required: 'Email is required.' })}
              className="mt-1.5 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#17243A] focus:border-[#17243A] focus:outline-none"
              placeholder="candidate@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#C65C5C]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-[#17243A]">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#17243A]/70 hover:text-[#17243A] underline underline-offset-2"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              autoComplete="current-password"
              {...register('password', { required: 'Password is required.' })}
              className="mt-1.5 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#17243A] focus:border-[#17243A] focus:outline-none"
              placeholder="Enter your password"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-[#C65C5C]">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#17243A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#233554] disabled:opacity-60"
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 border-t border-[#E8E8E5] pt-5 text-center text-sm text-[#17243A]/70">
          New to CareerPilot?{' '}
          <Link to="/register" className="font-semibold text-[#17243A] underline underline-offset-2">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
