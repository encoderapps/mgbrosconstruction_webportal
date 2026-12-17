import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { checkExistingEmail, registerSubcontractor } from '@/services/authService';
import { buildRegistrationPayload } from '@/utils/registrationPayload';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export const REGISTER_STEPS = ['Identity', 'Company', 'Policy Terms', 'Documents', 'Agreement', 'Password'];

/**
 * Step 1: checks the email isn't registered yet (POST /checkExistingEmail), then
 * runs identity verification (Plaid is still simulated — no Plaid API yet).
 */
export const verifyIdentity = createAsyncThunk('registration/verifyIdentity', async (identity, { rejectWithValue }) => {
  try {
    const { exists, message } = await checkExistingEmail(identity.email.trim());
    if (exists) return rejectWithValue({ emailInUse: true, message });
  } catch (e) {
    return rejectWithValue({ message: e.message });
  }
  await delay(1500); // TODO: integrate Plaid Identity Verification
  return identity;
});

const isEmailInUse = (msg = '') => /email.*(already|exists)|already.*(registered|exists)/i.test(msg);

/** Builds the payload and calls Salesforce `subcontractorregistration`. */
export const createAccount = createAsyncThunk('registration/createAccount', async (password, { getState, rejectWithValue }) => {
  try {
    const payload = await buildRegistrationPayload(getState().registration.data, password);
    return await registerSubcontractor(payload); // { success, message, accountId }
  } catch (e) {
    const message = e.message || 'Registration failed. Please try again.';
    return rejectWithValue({ message, emailInUse: isEmailInUse(message) });
  }
});

const emptyPolicy = { fileName: '', mimeType: '', base64: '', insuranceCompany: '', policyNumber: '', effectiveDate: '', expirationDate: '' };

const initialState = {
  step: 1,
  identityStatus: 'form', // form | verifying | verified
  status: 'idle', // idle | loading | failed
  error: null, // { message, emailInUse }
  result: null, // Salesforce response on success
  data: {
    identity: { firstName: '', lastName: '', phone: '', email: '', address: '' },
    company: { company: '', address: '', service: [], years: '', employees: '' },
    termsAccepted: false,
    documents: {
      gl: { ...emptyPolicy, additionalInsured: false },
      wc: { ...emptyPolicy },
      w9: { fileName: '', mimeType: '', base64: '', taxClassification: '', tin: '', signedDate: '' },
    },
    agreement: { signerName: '', title: '', signature: null, initials: null },
  },
};

const registrationSlice = createSlice({
  name: 'registration',
  initialState,
  reducers: {
    updateSection: (state, { payload: { section, values } }) => {
      state.data[section] =
        typeof values === 'object' && values !== null && !Array.isArray(values)
          ? { ...state.data[section], ...values }
          : values;
    },
    goToStep: (state, { payload }) => { state.step = payload; },
    nextStep: (state) => { state.step = Math.min(state.step + 1, REGISTER_STEPS.length); },
    prevStep: (state) => { state.step = Math.max(state.step - 1, 1); },
    resetRegistration: () => initialState,
  },
  extraReducers: (b) => {
    b.addCase(verifyIdentity.pending, (s) => { s.identityStatus = 'verifying'; s.error = null; })
      .addCase(verifyIdentity.fulfilled, (s) => { s.identityStatus = 'verified'; })
      .addCase(verifyIdentity.rejected, (s, a) => { s.identityStatus = 'form'; s.error = a.payload ?? null; })
      .addCase(createAccount.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(createAccount.fulfilled, (s, a) => { s.status = 'idle'; s.result = a.payload; })
      .addCase(createAccount.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload; });
  },
});

export const { updateSection, goToStep, nextStep, prevStep, resetRegistration } = registrationSlice.actions;
export const selectRegistration = (s) => s.registration;
export default registrationSlice.reducer;
