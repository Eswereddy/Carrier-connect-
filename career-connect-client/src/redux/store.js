import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import jobsReducer from './slices/jobsSlice';
import applicationsReducer from './slices/applicationsSlice';
import recruiterReducer from './slices/recruiterSlice';
import adminReducer from './slices/adminSlice';
import notificationsReducer from './slices/notificationsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobsReducer,
    applications: applicationsReducer,
    recruiter: recruiterReducer,
    admin: adminReducer,
    notifications: notificationsReducer,
  },
});

export default store;
