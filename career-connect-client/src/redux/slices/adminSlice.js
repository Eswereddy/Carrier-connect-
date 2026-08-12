import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios';

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong';

// ---- Async thunks ----------------------------------------------------
// Endpoints assumed (server not in scope for this prompt):
//   GET    /admin/stats                 -> { userGrowth, jobTrends, recentActivity }
//   GET    /admin/users?search=&role=   -> { users: [...] }
//   PUT    /admin/users/:id/block        -> { user }   (toggles isBlocked)
//   DELETE /admin/users/:id              -> { message }
//   GET    /admin/jobs?search=          -> { jobs: [...] }
//   DELETE /admin/jobs/:id               -> { message }

export const fetchAdminStats = createAsyncThunk(
  'admin/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/admin/stats');
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchAllUsers = createAsyncThunk(
  'admin/fetchUsers',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/admin/users', { params });
      return data.users;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const toggleBlockUser = createAsyncThunk(
  'admin/toggleBlockUser',
  async (userId, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/admin/users/${userId}/block`);
      return data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteUser = createAsyncThunk(
  'admin/deleteUser',
  async (userId, { rejectWithValue }) => {
    try {
      await api.delete(`/admin/users/${userId}`);
      return userId;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchAllJobsAdmin = createAsyncThunk(
  'admin/fetchJobs',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/admin/jobs', { params });
      return data.jobs;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteJobAdmin = createAsyncThunk(
  'admin/deleteJob',
  async (jobId, { rejectWithValue }) => {
    try {
      await api.delete(`/admin/jobs/${jobId}`);
      return jobId;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// ---- Slice -------------------------------------------------------------

const initialState = {
  stats: { userGrowth: [], jobTrends: [], recentActivity: [] },
  statsStatus: 'idle',
  statsError: null,

  users: [],
  usersStatus: 'idle',
  usersError: null,
  userActionStatus: 'idle',
  userActionError: null,

  jobs: [],
  jobsStatus: 'idle',
  jobsError: null,
  jobActionStatus: 'idle',
  jobActionError: null,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Stats
      .addCase(fetchAdminStats.pending, (state) => {
        state.statsStatus = 'loading';
        state.statsError = null;
      })
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.statsStatus = 'succeeded';
        state.stats = {
          userGrowth: action.payload.userGrowth || [],
          jobTrends: action.payload.jobTrends || [],
          recentActivity: action.payload.recentActivity || [],
        };
      })
      .addCase(fetchAdminStats.rejected, (state, action) => {
        state.statsStatus = 'failed';
        state.statsError = action.payload;
      })
      // Users list
      .addCase(fetchAllUsers.pending, (state) => {
        state.usersStatus = 'loading';
        state.usersError = null;
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.usersStatus = 'succeeded';
        state.users = action.payload;
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.usersStatus = 'failed';
        state.usersError = action.payload;
      })
      // Block/unblock
      .addCase(toggleBlockUser.pending, (state) => {
        state.userActionStatus = 'loading';
        state.userActionError = null;
      })
      .addCase(toggleBlockUser.fulfilled, (state, action) => {
        state.userActionStatus = 'succeeded';
        const idx = state.users.findIndex((u) => u._id === action.payload._id);
        if (idx !== -1) state.users[idx] = action.payload;
      })
      .addCase(toggleBlockUser.rejected, (state, action) => {
        state.userActionStatus = 'failed';
        state.userActionError = action.payload;
      })
      // Delete user
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((u) => u._id !== action.payload);
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.userActionStatus = 'failed';
        state.userActionError = action.payload;
      })
      // Jobs list
      .addCase(fetchAllJobsAdmin.pending, (state) => {
        state.jobsStatus = 'loading';
        state.jobsError = null;
      })
      .addCase(fetchAllJobsAdmin.fulfilled, (state, action) => {
        state.jobsStatus = 'succeeded';
        state.jobs = action.payload;
      })
      .addCase(fetchAllJobsAdmin.rejected, (state, action) => {
        state.jobsStatus = 'failed';
        state.jobsError = action.payload;
      })
      // Delete job
      .addCase(deleteJobAdmin.fulfilled, (state, action) => {
        state.jobs = state.jobs.filter((j) => j._id !== action.payload);
      })
      .addCase(deleteJobAdmin.rejected, (state, action) => {
        state.jobActionStatus = 'failed';
        state.jobActionError = action.payload;
      });
  },
});

export default adminSlice.reducer;
