import { configureStore, combineReducers } from '@reduxjs/toolkit';
import authReducer, { logout } from './slices/authSlice';
import registrationReducer from './slices/registrationSlice';
import { portalApi } from './portalApi';

const STORAGE_KEY = 'mgbros-portal-auth';

const loadState = () => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? { auth: { ...JSON.parse(raw), status: 'idle', error: null } } : undefined;
  } catch {
    return undefined;
  }
};

const appReducer = combineReducers({
  auth: authReducer,
  registration: registrationReducer,
  [portalApi.reducerPath]: portalApi.reducer,
});

// Logging out clears everything, including cached Salesforce data.
const rootReducer = (state, action) => appReducer(action.type === logout.type ? undefined : state, action);

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadState(),
  middleware: (getDefault) => getDefault({ serializableCheck: false }).concat(portalApi.middleware),
  devTools: import.meta.env.DEV,
});

// The session (who is logged in) is kept per browser tab.
let lastUser;
store.subscribe(() => {
  const { user } = store.getState().auth;
  if (user === lastUser) return;
  lastUser = user;
  try {
    if (user) sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ user }));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
});

export default store;
