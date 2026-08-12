import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { createJob, updateJob, fetchRecruiterJobs, clearSaveStatus } from '../../redux/slices/recruiterSlice';
import TagInput from '../../components/common/TagInput';

const JOB_TYPES = ['Full-time', 'Part-time', 'Remote', 'Internship', 'Contract'];

const emptyForm = {
  title: '',
  description: '',
  location: '',
  minSalary: '',
  maxSalary: '',
  jobType: 'Full-time',
  skills: [],
  deadline: '',
};

// Doubles as both "Post a Job" and "Edit Job" — pass ?edit=<jobId> to prefill
// from an already-loaded recruiter job and switch the submit action to update.
const PostJob = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const { jobs, saveStatus, saveError } = useSelector((s) => s.recruiter);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!editId) return;
    const existing = jobs.find((j) => j._id === editId);
    if (existing) {
      setForm({
        title: existing.title || '',
        description: existing.description || '',
        location: existing.location || '',
        minSalary: existing.salaryRange?.min ?? '',
        maxSalary: existing.salaryRange?.max ?? '',
        jobType: existing.jobType || 'Full-time',
        skills: existing.skills || [],
        deadline: existing.deadline ? existing.deadline.slice(0, 10) : '',
      });
    } else {
      // Jobs list not loaded yet (e.g. direct navigation) — fetch and retry.
      dispatch(fetchRecruiterJobs());
    }
  }, [editId, jobs, dispatch]);

  useEffect(() => {
    return () => {
      dispatch(clearSaveStatus());
    };
  }, [dispatch]);

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      jobType: form.jobType,
      skills: form.skills,
      deadline: form.deadline || undefined,
      salaryRange: {
        min: form.minSalary === '' ? undefined : Number(form.minSalary),
        max: form.maxSalary === '' ? undefined : Number(form.maxSalary),
      },
    };

    const action = editId ? updateJob({ id: editId, ...payload }) : createJob(payload);
    const result = await dispatch(action);

    if (createJob.fulfilled.match(result) || updateJob.fulfilled.match(result)) {
      toast.success(editId ? 'Job updated' : 'Job posted');
      navigate('/manage-jobs');
    } else {
      toast.error(result.payload || 'Could not save this job.');
    }
  };

  const salaryMismatch =
    form.minSalary !== '' && form.maxSalary !== '' && Number(form.minSalary) > Number(form.maxSalary);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">{editId ? 'Edit Job' : 'Post a Job'}</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-lg border border-gray-200 bg-white p-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Job Title</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={handleChange('title')}
            placeholder="e.g. Frontend Engineer"
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            required
            rows={5}
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Responsibilities, requirements, benefits…"
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Location</label>
            <input
              type="text"
              required
              value={form.location}
              onChange={handleChange('location')}
              placeholder="e.g. Remote or Austin, TX"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Job Type</label>
            <select
              value={form.jobType}
              onChange={handleChange('jobType')}
              className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Salary Range (USD)</label>
          <div className="mt-1 grid grid-cols-2 gap-3">
            <input
              type="number"
              min="0"
              value={form.minSalary}
              onChange={handleChange('minSalary')}
              placeholder="Min"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <input
              type="number"
              min="0"
              value={form.maxSalary}
              onChange={handleChange('maxSalary')}
              placeholder="Max"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          {salaryMismatch && <p className="mt-1 text-xs text-red-600">Min salary can't exceed max salary.</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Skills</label>
          <TagInput
            value={form.skills}
            onChange={(skills) => setForm((f) => ({ ...f, skills }))}
            placeholder="e.g. React, Node.js — press Enter"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Application Deadline</label>
          <input
            type="date"
            value={form.deadline}
            onChange={handleChange('deadline')}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {saveError && <p className="text-sm text-red-600">{saveError}</p>}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saveStatus === 'loading' || salaryMismatch}
            className="rounded-md bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {saveStatus === 'loading' ? 'Saving…' : editId ? 'Save Changes' : 'Post Job'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/manage-jobs')}
            className="rounded-md border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostJob;
