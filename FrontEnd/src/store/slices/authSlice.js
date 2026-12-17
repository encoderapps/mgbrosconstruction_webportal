import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loginSubcontractor } from '@/services/authService';

/** Salesforce /subcontractorlogin. Result status: ok | approval-needed | (rejected with message). */
export const login = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    const result = await loginSubcontractor(email.trim(), password);
    if (result.status === 'failed') return rejectWithValue(result.message);
    return result;
  } catch (e) {
    return rejectWithValue(e.message || 'Something went wrong while logging in. Please try again.');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, status: 'idle', error: null },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.status = 'idle';
      state.error = null;
    },
    setPaperworkStatus: (state, { payload }) => {
      if (state.user && payload != null) state.user.paperworkStatus = payload;
    },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(login.fulfilled, (s, { payload }) => {
        s.status = 'idle';
        if (payload.status === 'ok') s.user = payload.user;
      })
      .addCase(login.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload ?? 'Unable to sign in.'; });
  },
});

export const { logout, setPaperworkStatus } = authSlice.actions;
export const selectUser = (s) => s.auth.user;
export const selectAccountId = (s) => s.auth.user?.accountId;
export const selectCompany = (s) => s.auth.user?.company;
export const selectAuthStatus = (s) => s.auth.status;
export const selectAuthError = (s) => s.auth.error;
export const isPaperworkComplete = (status) => (status ?? '').trim().toLowerCase() === 'complete';
export default authSlice.reducer;
