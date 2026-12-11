import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

export default function ProfilePage() {
  const { showToast, refreshMe } = useAuth();
  const [loading, setLoading] = useState(true);
  const [completion, setCompletion] = useState(0);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const isFresher = watch('is_fresher', true);

  useEffect(() => {
    let active = true;
    async function fetchProfile() {
      setLoading(true);
      try {
        const res = await api.get('/profile');
        if (!active) return;
        const p = res.data.data.profile || {};
        setCompletion(Number(res.data.data.completionPercentage ?? 0));
        reset({
          ...p,
          is_fresher: Boolean(p.is_fresher),
          graduation_year: p.graduation_year || '',
          experience_months: p.experience_months ?? 0,
        });
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProfile();
    return () => {
      active = false;
    };
  }, [reset]);

  const onSubmit = async (values) => {
    setError('');
    try {
      const payload = {
        ...values,
        graduation_year: values.graduation_year ? Number(values.graduation_year) : null,
        experience_months: Number(values.experience_months || 0),
        is_fresher: Boolean(values.is_fresher),
      };
      const res = await api.put('/profile', payload);
      setCompletion(Number(res.data.data.completionPercentage ?? 0));
      await refreshMe();
      showToast('Candidate profile saved.');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingRows count={6} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E8E8E5] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17243A]">Candidate Profile</h1>
          <p className="mt-1 text-sm text-[#17243A]/70">
            Keep your qualifications, experience, and preferences accurate for eligibility checks.
          </p>
        </div>
        <div className="w-full sm:w-56">
          <div className="flex justify-between text-xs font-medium text-[#17243A]">
            <span>Profile Completion</span>
            <span className="font-mono tabular-nums">{completion}%</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F8F7F4]">
            <div
              className="h-full rounded-full bg-[#3F8F72] transition-all"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-[#C65C5C]/40 bg-[#C65C5C]/10 px-4 py-3 text-sm text-[#C65C5C]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Personal & Location */}
        <section className="rounded-xl border border-[#E8E8E5] bg-white p-6">
          <h2 className="font-display text-base font-semibold text-[#17243A]">
            Personal &amp; Location Details
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Full Name *</label>
              <input
                type="text"
                {...register('full_name', { required: 'Full name is required.' })}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
              />
              {errors.full_name && (
                <p className="mt-1 text-xs text-[#C65C5C]">{errors.full_name.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Email</label>
              <input
                type="email"
                disabled
                {...register('email')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#E8E8E5]/50 px-3 py-2 text-sm text-[#17243A]/70"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Phone</label>
              <input
                type="text"
                {...register('phone')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="+91 98765 43210"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">City</label>
              <input
                type="text"
                {...register('city')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="Bengaluru"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">State</label>
              <input
                type="text"
                {...register('state')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="Karnataka"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Country</label>
              <input
                type="text"
                {...register('country')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="India"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-[#17243A]">
                Preferred Job Locations (comma-separated)
              </label>
              <input
                type="text"
                {...register('preferred_locations')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="Bengaluru, Pune, Hyderabad, Remote"
              />
            </div>
          </div>
        </section>

        {/* Education & Experience */}
        <section className="rounded-xl border border-[#E8E8E5] bg-white p-6">
          <h2 className="font-display text-base font-semibold text-[#17243A]">
            Education &amp; Experience
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Graduation Degree</label>
              <input
                type="text"
                {...register('graduation_degree')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="B.Tech / B.E. / MCA"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">
                Branch or Specialization
              </label>
              <input
                type="text"
                {...register('branch')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="Computer Science & Engineering"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">College Name</label>
              <input
                type="text"
                {...register('college_name')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Graduation Year</label>
              <input
                type="number"
                {...register('graduation_year')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                placeholder="2025"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">CGPA or Percentage</label>
              <input
                type="text"
                {...register('cgpa_percentage')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                placeholder="8.4 CGPA or 82%"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">
                Total Experience (Months)
              </label>
              <input
                type="number"
                min={0}
                {...register('experience_months')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div className="flex items-center gap-2.5 sm:col-span-2">
              <input
                id="is_fresher"
                type="checkbox"
                {...register('is_fresher')}
                className="h-4 w-4 rounded border-[#E8E8E5]"
              />
              <label htmlFor="is_fresher" className="text-sm text-[#17243A]">
                I am a fresher / entry-level candidate ({isFresher ? 'Yes' : 'No'})
              </label>
            </div>
          </div>
        </section>

        {/* Job Preferences & Links */}
        <section className="rounded-xl border border-[#E8E8E5] bg-white p-6">
          <h2 className="font-display text-base font-semibold text-[#17243A]">
            Career Preferences &amp; Links
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#17243A]">
                Preferred Job Roles (comma-separated)
              </label>
              <input
                type="text"
                {...register('preferred_roles')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="Backend Developer, Full Stack Engineer"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">
                Preferred Employment Type
              </label>
              <select
                {...register('preferred_employment_type')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
              >
                <option value="">Select preference</option>
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Preferred Work Mode</label>
              <select
                {...register('work_mode')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
              >
                <option value="">Select work mode</option>
                <option value="Any">Any</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Expected Salary</label>
              <input
                type="text"
                {...register('expected_salary')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="e.g., 5 LPA or 40,000/month"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">LinkedIn URL</label>
              <input
                type="url"
                {...register('linkedin_url')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="https://linkedin.com/in/..."
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">GitHub URL</label>
              <input
                type="url"
                {...register('github_url')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="https://github.com/..."
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17243A]">Portfolio URL</label>
              <input
                type="url"
                {...register('portfolio_url')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="https://..."
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17243A]">
                Short Professional Summary
              </label>
              <textarea
                rows={4}
                {...register('summary')}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                placeholder="Summarize your technical focus, major academic or personal projects, and target roles..."
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-[#17243A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#233554] disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
