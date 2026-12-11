import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { DbStatusNotice } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

export default function ContactPage() {
  const { dbStatus, showToast } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setErrorMsg('');
    try {
      await api.post('/public/contact', values);
      setSubmitted(true);
      reset();
      showToast('Your message has been saved.');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-xs font-semibold tracking-wider text-[#E58B52]">Contact</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17243A]">
        Questions, Feedback, or Campus Inquiries
      </h1>
      <p className="mt-3 text-base text-[#17243A]/75">
        Send a message directly through the form below. Messages are stored in the CareerPilot
        database when MySQL 8 is connected.
      </p>

      <div className="mt-6">
        <DbStatusNotice dbStatus={dbStatus} compact />
      </div>

      {submitted ? (
        <div className="mt-8 rounded-xl border border-[#3F8F72]/40 bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-[#3F8F72]">Message Received</h2>
          <p className="mt-2 text-sm text-[#17243A]/80">
            Your inquiry has been recorded in the database. Thank you for writing to CareerPilot.
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-4 rounded-lg border border-[#E8E8E5] px-4 py-2 text-sm font-medium text-[#17243A]"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 space-y-5 rounded-xl border border-[#E8E8E5] bg-white p-6 sm:p-8"
        >
          {errorMsg && (
            <div className="rounded-lg border border-[#C65C5C]/40 bg-[#C65C5C]/10 px-4 py-3 text-sm text-[#C65C5C]">
              {errorMsg}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[#17243A]">Your Name</label>
              <input
                type="text"
                {...register('name', { required: 'Please enter your name.', minLength: 2 })}
                className="mt-1.5 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#17243A] focus:border-[#17243A] focus:outline-none"
                placeholder="Aarav Sharma"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-[#C65C5C]">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#17243A]">Email Address</label>
              <input
                type="email"
                {...register('email', {
                  required: 'Email is required.',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
                })}
                className="mt-1.5 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#17243A] focus:border-[#17243A] focus:outline-none"
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[#C65C5C]">{errors.email.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#17243A]">Subject</label>
            <input
              type="text"
              {...register('subject', { required: 'Subject is required.', minLength: 3 })}
              className="mt-1.5 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#17243A] focus:border-[#17243A] focus:outline-none"
              placeholder="Placement cell inquiry or product feedback"
            />
            {errors.subject && (
              <p className="mt-1 text-xs text-[#C65C5C]">{errors.subject.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#17243A]">Message</label>
            <textarea
              rows={5}
              {...register('message', {
                required: 'Please write a message.',
                minLength: { value: 10, message: 'Message must be at least 10 characters.' },
              })}
              className="mt-1.5 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#17243A] focus:border-[#17243A] focus:outline-none"
              placeholder="Share details of your question..."
            />
            {errors.message && (
              <p className="mt-1 text-xs text-[#C65C5C]">{errors.message.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-[#17243A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#233554] disabled:opacity-60"
          >
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      )}
    </div>
  );
}
