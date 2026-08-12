import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios';

// Pull out a readable error message from an Axios error / API error shape.
const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong';

// ---- Async thunks ----------------------------------------------------

export const registerUser = createAsyncThunk(
  'auth/register',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', formData);
      localStorage.setItem('token', data.token);
      return data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', formData);
      localStorage.setItem('token', data.token);
      return data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const loadUser = createAsyncThunk(
  'auth/loadUser',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/auth/me');
      return data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  localStorage.removeItem('token');
  return null;
});

// Toggles a job in/out of the logged-in jobseeker's savedJobs list.
export const toggleSaveJob = createAsyncThunk(
  'auth/toggleSaveJob',
  async (jobId, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/jobs/${jobId}/save`);
      return data.savedJobs;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Updates name (and/or profilePic). The API has no password-change
// endpoint yet, so that field is intentionally not sent here.
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/profile/update-profile', formData);
      return data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const uploadResume = createAsyncThunk(
  'auth/uploadResume',
  async (file, { rejectWithValue }) => {
    try {
      const form = new FormData();
      form.append('resume', file);
      const { data } = await api.post('/profile/upload-resume', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// ---- Slice -------------------------------------------------------------

const initialState = {
  user: null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: false,
  // "checking" drives the initial app-load spinner while loadUser resolves.
  status: 'checking',
  error: null,
  profileStatus: 'idle',
  profileError: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.token = localStorage.getItem('token');
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.token = localStorage.getItem('token');
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // Load current user (used on app start / refresh)
      .addCase(loadUser.pending, (state) => {
        state.status = 'checking';
      })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loadUser.rejected, (state) => {
        state.status = 'idle';
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        localStorage.removeItem('token');
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.status = 'idle';
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      // Save / unsave a job
      .addCase(toggleSaveJob.fulfilled, (state, action) => {
        if (state.user) {
          state.user.savedJobs = action.payload;
        }
      })
      // Update profile (name / profilePic)
      .addCase(updateProfile.pending, (state) => {
        state.profileStatus = 'loading';
        state.profileError = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profileStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.profileStatus = 'failed';
        state.profileError = action.payload;
      })
      // Upload resume
      .addCase(uploadResume.pending, (state) => {
        state.profileStatus = 'loading';
        state.profileError = null;
      })
      .addCase(uploadResume.fulfilled, (state, action) => {
        state.profileStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(uploadResume.rejected, (state, action) => {
        state.profileStatus = 'failed';
        state.profileError = action.payload;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
