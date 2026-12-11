import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { DbStatusNotice } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function RegisterPage() {
  const { register: registerCandidate, dbStatus, enterUiPreviewMode } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const passwordVal = watch('password', '');

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerCandidate(values.fullName, values.email, values.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-14">
      <div className="rounded-xl border border-[#E8E8E5] bg-white p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-[#17243A]">
          Create Your Candidate Account
        </h1>
        <p className="mt-1.5 text-sm text-[#17243A]/70">
          Start tracking jobs, evaluating fresher eligibility, and organizing applications.
        </p>

        <div className="mt-5">
          <DbStatusNotice dbStatus={dbStatus} compact />
        </div>

        {dbStatus.checked && !dbStatus.connected && (
          <div className="mt-4 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-4">
            <p className="text-xs font-semibold text-[#17243A]">
              Want to Explore the Dashboard UI First?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#17243A]/75">
              Open UI Preview Mode without database credentials. Writes remain disabled until MySQL
              or TiDB Cloud is connected.
            </p>
            <button
              type="button"
              onClick={() => {
                enterUiPreviewMode();
                navigate('/dashboard', { replace: true });
              }}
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
            <label className="block text-sm font-medium text-[#17243A]">Full Name</label>
            <input
              type="text"
              autoComplete="name"
              {...register('fullName', {
                required: 'Full name is required.',
                minLength: { value: 2, message: 'Enter at least 2 characters.' },
              })}
              className="mt-1.5 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#17243A] focus:border-[#17243A] focus:outline-none"
              placeholder="Priya Nair"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-[#C65C5C]">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#17243A]">Email Address</label>
            <input
              type="email"
              autoComplete="email"
              {...register('email', {
                required: 'Email is required.',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
              })}
              className="mt-1.5 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#17243A] focus:border-[#17243A] focus:outline-none"
              placeholder="priya@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#C65C5C]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#17243A]">Password</label>
            <input
              type="password"
              autoComplete="new-password"
              {...register('password', {
                required: 'Password is required.',
                minLength: { value: 8, message: 'Use at least 8 characters.' },
              })}
              className="mt-1.5 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#17243A] focus:border-[#17243A] focus:outline-none"
              placeholder="Minimum 8 characters"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-[#C65C5C]">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#17243A]">Confirm Password</label>
            <input
              type="password"
              autoComplete="new-password"
              {...register('confirmPassword', {
                required: 'Please confirm your password.',
                validate: (val) => val === passwordVal || 'Passwords do not match.',
              })}
              className="mt-1.5 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#17243A] focus:border-[#17243A] focus:outline-none"
              placeholder="Re-enter password"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-[#C65C5C]">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#17243A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#233554] disabled:opacity-60"
          >
            {isSubmitting ? 'Creating Account...' : 'Start Your Career Journey'}
          </button>
        </form>

        <p className="mt-6 border-t border-[#E8E8E5] pt-5 text-center text-sm text-[#17243A]/70">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#17243A] underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
