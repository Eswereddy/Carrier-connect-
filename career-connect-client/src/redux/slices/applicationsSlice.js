import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios';

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong';

// ---- Async thunks ----------------------------------------------------

export const fetchMyApplications = createAsyncThunk(
  'applications/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/applications/me');
      return data.applications;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const applyToJob = createAsyncThunk(
  'applications/apply',
  async (jobId, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/jobs/${jobId}/apply`);
      return data.application;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Recruiter-facing: applicants for a single job the recruiter owns.
// Endpoint assumed: GET /jobs/:jobId/applicants -> { applicants: [...] }
export const fetchApplicantsForJob = createAsyncThunk(
  'applications/fetchApplicantsForJob',
  async (jobId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/jobs/${jobId}/applicants`);
      return data.applicants;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Endpoint assumed: PUT /applications/:id/status  body: { status }
export const updateApplicationStatus = createAsyncThunk(
  'applications/updateStatus',
  async ({ applicationId, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/applications/${applicationId}/status`, { status });
      return data.application;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  applyStatus: 'idle',
  applyError: null,

  applicants: [],
  applicantsStatus: 'idle',
  applicantsError: null,
  statusUpdateError: null,
};

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    clearApplyError: (state) => {
      state.applyError = null;
      state.applyStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyApplications.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMyApplications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchMyApplications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(applyToJob.pending, (state) => {
        state.applyStatus = 'loading';
        state.applyError = null;
      })
      .addCase(applyToJob.fulfilled, (state, action) => {
        state.applyStatus = 'succeeded';
        state.items.unshift(action.payload);
      })
      .addCase(applyToJob.rejected, (state, action) => {
        state.applyStatus = 'failed';
        state.applyError = action.payload;
      })
      // Applicants for a job (recruiter view)
      .addCase(fetchApplicantsForJob.pending, (state) => {
        state.applicantsStatus = 'loading';
        state.applicantsError = null;
      })
      .addCase(fetchApplicantsForJob.fulfilled, (state, action) => {
        state.applicantsStatus = 'succeeded';
        state.applicants = action.payload;
      })
      .addCase(fetchApplicantsForJob.rejected, (state, action) => {
        state.applicantsStatus = 'failed';
        state.applicantsError = action.payload;
      })
      // Update an applicant's status
      .addCase(updateApplicationStatus.fulfilled, (state, action) => {
        const idx = state.applicants.findIndex((a) => a._id === action.payload._id);
        if (idx !== -1) state.applicants[idx] = action.payload;
        state.statusUpdateError = null;
      })
      .addCase(updateApplicationStatus.rejected, (state, action) => {
        state.statusUpdateError = action.payload;
      });
  },
});

export const { clearApplyError } = applicationsSlice.actions;
export default applicationsSlice.reducer;
