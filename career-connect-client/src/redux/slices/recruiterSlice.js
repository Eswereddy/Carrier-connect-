import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios';

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong';

// ---- Async thunks ----------------------------------------------------
// Endpoints assumed (server not in scope for this prompt):
//   GET    /recruiter/stats        -> { totalPosted, totalApplicants }
//   GET    /recruiter/jobs         -> { jobs: [...] }  (jobs owned by the logged-in recruiter)
//   POST   /jobs                   -> { job }
//   PUT    /jobs/:id                -> { job }
//   DELETE /jobs/:id                -> { message }

export const fetchRecruiterStats = createAsyncThunk(
  'recruiter/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/recruiter/stats');
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchRecruiterJobs = createAsyncThunk(
  'recruiter/fetchJobs',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/recruiter/jobs');
      return data.jobs;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const createJob = createAsyncThunk(
  'recruiter/createJob',
  async (jobData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/jobs', jobData);
      return data.job;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateJob = createAsyncThunk(
  'recruiter/updateJob',
  async ({ id, ...jobData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/jobs/${id}`, jobData);
      return data.job;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteJob = createAsyncThunk(
  'recruiter/deleteJob',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/jobs/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// ---- Slice -------------------------------------------------------------

const initialState = {
  stats: { totalPosted: 0, totalApplicants: 0 },
  statsStatus: 'idle',
  statsError: null,

  jobs: [],
  jobsStatus: 'idle',
  jobsError: null,

  saveStatus: 'idle',
  saveError: null,

  deleteStatus: 'idle',
  deleteError: null,
};

const recruiterSlice = createSlice({
  name: 'recruiter',
  initialState,
  reducers: {
    clearSaveStatus: (state) => {
      state.saveStatus = 'idle';
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Stats
      .addCase(fetchRecruiterStats.pending, (state) => {
        state.statsStatus = 'loading';
        state.statsError = null;
      })
      .addCase(fetchRecruiterStats.fulfilled, (state, action) => {
        state.statsStatus = 'succeeded';
        state.stats = {
          totalPosted: action.payload.totalPosted ?? 0,
          totalApplicants: action.payload.totalApplicants ?? 0,
        };
      })
      .addCase(fetchRecruiterStats.rejected, (state, action) => {
        state.statsStatus = 'failed';
        state.statsError = action.payload;
      })
      // Job list
      .addCase(fetchRecruiterJobs.pending, (state) => {
        state.jobsStatus = 'loading';
        state.jobsError = null;
      })
      .addCase(fetchRecruiterJobs.fulfilled, (state, action) => {
        state.jobsStatus = 'succeeded';
        state.jobs = action.payload;
      })
      .addCase(fetchRecruiterJobs.rejected, (state, action) => {
        state.jobsStatus = 'failed';
        state.jobsError = action.payload;
      })
      // Create
      .addCase(createJob.pending, (state) => {
        state.saveStatus = 'loading';
        state.saveError = null;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded';
        state.jobs.unshift(action.payload);
      })
      .addCase(createJob.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.saveError = action.payload;
      })
      // Update
      .addCase(updateJob.pending, (state) => {
        state.saveStatus = 'loading';
        state.saveError = null;
      })
      .addCase(updateJob.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded';
        const idx = state.jobs.findIndex((j) => j._id === action.payload._id);
        if (idx !== -1) state.jobs[idx] = action.payload;
      })
      .addCase(updateJob.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.saveError = action.payload;
      })
      // Delete
      .addCase(deleteJob.pending, (state) => {
        state.deleteStatus = 'loading';
        state.deleteError = null;
      })
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.deleteStatus = 'succeeded';
        state.jobs = state.jobs.filter((j) => j._id !== action.payload);
      })
      .addCase(deleteJob.rejected, (state, action) => {
        state.deleteStatus = 'failed';
        state.deleteError = action.payload;
      });
  },
});

export const { clearSaveStatus } = recruiterSlice.actions;
export default recruiterSlice.reducer;
