import { Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog, EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

const CATEGORIES = [
  'All',
  'Programming Languages',
  'Frontend',
  'Backend',
  'Database',
  'Frameworks',
  'Testing',
  'Cloud and DevOps',
  'Tools',
  'Soft Skills',
];

const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

const LEVEL_WIDTH = {
  Beginner: '25%',
  Intermediate: '50%',
  Advanced: '75%',
  Expert: '100%',
};

export default function SkillsPage() {
  const { showToast } = useAuth();
  const [loading, setLoading] = useState(true);
  const [mySkills, setMySkills] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Add skill form state
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('Programming Languages');
  const [proficiency, setProficiency] = useState('Intermediate');
  const [yearsExp, setYearsExp] = useState('0');
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    try {
      const [mineRes, catRes] = await Promise.all([
        api.get('/skills'),
        api.get('/skills/catalog'),
      ]);
      setMySkills(mineRes.data.data.skills || []);
      setCatalog(catRes.data.data.skills || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const mySkillIds = useMemo(() => new Set(mySkills.map((s) => s.skill_id)), [mySkills]);

  const filteredCatalog = useMemo(() => {
    return catalog.filter((item) => {
      if (mySkillIds.has(item.id)) return false;
      const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesQuery =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [catalog, mySkillIds, categoryFilter, searchQuery]);

  const handleAddSkill = async ({ skill_id = null, name = null, category = 'Tools' }) => {
    setSubmitting(true);
    try {
      await api.post('/skills', {
        skill_id,
        name,
        category,
        proficiency_level: proficiency,
        years_experience: Number(yearsExp || 0),
      });
      showToast('Skill added to your profile.');
      setCustomName('');
      await loadSkills();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateSkill = async (skill, nextLevel, nextYears) => {
    try {
      await api.put(`/skills/${skill.id}`, {
        proficiency_level: nextLevel,
        years_experience: Number(nextYears ?? skill.years_experience ?? 0),
      });
      showToast(`Updated ${skill.name}.`);
      await loadSkills();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/skills/${deleteTarget.id}`);
      showToast(`Removed ${deleteTarget.name}.`);
      setDeleteTarget(null);
      await loadSkills();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingRows count={5} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#17243A]">My Skills</h1>
        <p className="mt-1 text-sm text-[#17243A]/70">
          Maintain accurate proficiency levels across technical and soft skills for reliable
          eligibility analysis.
        </p>
      </div>

      {/* Add from catalog or custom */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E8E8E5] bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-base font-semibold text-[#17243A]">
            Search &amp; Add From Skill Catalog
          </h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#17243A]/45" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Java, React, MySQL, Selenium..."
                className="w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex items-center gap-4 text-xs text-[#17243A]/75">
            <label className="flex items-center gap-2">
              <span>Initial Level:</span>
              <select
                value={proficiency}
                onChange={(e) => setProficiency(e.target.value)}
                className="rounded border border-[#E8E8E5] bg-[#F8F7F4] px-2 py-1 text-xs"
              >
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span>Years:</span>
              <input
                type="number"
                step="0.5"
                min="0"
                value={yearsExp}
                onChange={(e) => setYearsExp(e.target.value)}
                className="w-16 rounded border border-[#E8E8E5] bg-[#F8F7F4] px-2 py-1 font-mono text-xs"
              />
            </label>
          </div>

          <div className="mt-4 max-h-56 divide-y divide-[#E8E8E5] overflow-y-auto border-t border-[#E8E8E5]">
            {filteredCatalog.length === 0 ? (
              <p className="py-4 text-xs text-[#17243A]/60">
                No matching skills left in the catalog. Add a custom skill on the right.
              </p>
            ) : (
              filteredCatalog.slice(0, 25).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div>
                    <span className="font-medium text-[#17243A]">{item.name}</span>
                    <span className="ml-2 text-xs text-[#17243A]/55">· {item.category}</span>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleAddSkill({ skill_id: item.id })}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-1 text-xs font-medium text-[#17243A] hover:bg-[#17243A] hover:text-white whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E8E5] bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-base font-semibold text-[#17243A]">Add Custom Skill</h2>
          <p className="mt-1 text-xs text-[#17243A]/65">
            Include specialized frameworks or domain tools not listed in the standard catalog.
          </p>
          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Skill Name</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g., Playwright"
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Category</label>
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              disabled={submitting || !customName.trim()}
              onClick={() =>
                handleAddSkill({ name: customName.trim(), category: customCategory })
              }
              className="w-full rounded-lg bg-[#17243A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#233554] disabled:opacity-60"
            >
              Add Custom Skill
            </button>
          </div>
        </div>
      </div>

      {/* Candidate Skill Table */}
      <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
        <h2 className="font-display text-base font-semibold text-[#17243A]">
          Your Recorded Skills ({mySkills.length})
        </h2>

        {mySkills.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No skills recorded yet"
              description="Search the catalog above or add a custom skill to build your eligibility baseline."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8E8E5] text-xs font-semibold text-[#17243A]/60">
                  <th className="py-2.5 pr-4">Skill</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Proficiency Indicator</th>
                  <th className="py-2.5 pr-4">Years</th>
                  <th className="py-2.5 pr-4">Last Updated</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8E5]">
                {mySkills.map((skill) => (
                  <tr key={skill.id} className="hover:bg-[#F8F7F4]/60">
                    <td className="py-3 pr-4 font-semibold text-[#17243A]">{skill.name}</td>
                    <td className="py-3 pr-4 text-xs text-[#17243A]/70">{skill.category}</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <select
                          value={skill.proficiency_level}
                          onChange={(e) =>
                            handleUpdateSkill(skill, e.target.value, skill.years_experience)
                          }
                          className="rounded border border-[#E8E8E5] bg-[#F8F7F4] px-2 py-1 text-xs font-medium"
                        >
                          {PROFICIENCY_LEVELS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#E8E8E5]">
                          <div
                            className="h-full bg-[#3F8F72]"
                            style={{ width: LEVEL_WIDTH[skill.proficiency_level] || '25%' }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        defaultValue={skill.years_experience}
                        onBlur={(e) => {
                          if (Number(e.target.value) !== Number(skill.years_experience)) {
                            handleUpdateSkill(skill, skill.proficiency_level, e.target.value);
                          }
                        }}
                        className="w-16 rounded border border-[#E8E8E5] bg-[#F8F7F4] px-2 py-1 font-mono text-xs tabular-nums"
                      />
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-[#17243A]/60 tabular-nums">
                      {String(skill.updated_at || '').slice(0, 10)}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(skill)}
                        aria-label={`Remove ${skill.name}`}
                        className="rounded p-1.5 text-[#C65C5C] hover:bg-[#C65C5C]/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Skill"
        description={`Remove "${deleteTarget?.name}" from your candidate profile?`}
        confirmLabel="Remove"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
