import { sfGet, sfSend, sfSendOk } from './api';

/**
 * POST /subcontractorlogin → { success, message, IsLoginSuccessful, IsApproved, accountId,
 * companyName, email, phone, homeAddress, subsPaperworkMG, ... }.
 * An unapproved account reports success:false too, so IsApproved is checked first.
 */
export async function loginSubcontractor(email, password) {
  const data = await sfSend('POST', '/subcontractorlogin', { email, password }, 'Something went wrong while logging in. Please try again.');
  if (data.IsApproved === false) return { status: 'approval-needed', data };
  if (!data.success || !data.IsLoginSuccessful) {
    return { status: 'failed', message: data.message || 'Please check your credentials and try again.' };
  }
  return {
    status: 'ok',
    user: {
      accountId: data.accountId ?? '',
      email: data.email || email,
      company: {
        name: data.companyName ?? '',
        address: data.homeAddress ?? '',
        email: data.email || email,
        phone: data.phone ?? '',
        role: 'Subcontractor',
      },
      paperworkStatus: data.subsPaperworkMG ?? '',
      signature: data.signatureBase64Data
        ? { name: data.subcontractorFullName ?? '', image: data.signatureBase64Data, initials: data.signatureInitialsBase64Data ?? '' }
        : null,
    },
  };
}

/** POST /checkExistingEmail → success:false (often HTTP 400) when the email is already registered. */
export async function checkExistingEmail(email) {
  const data = await sfSend('POST', '/checkExistingEmail', { email }, 'Unable to check this email. Please try again.');
  return { exists: !data.success, message: data.message };
}

/** POST /subcontractorregistration → { success, message, accountId }. */
export async function registerSubcontractor(payload) {
  return sfSendOk('POST', '/subcontractorregistration', payload, 'Registration failed. Please try again.');
}

/** POST /subcontractorforgotpassword { action: 'SEND_RESET', email } — emails a reset code. */
export function requestPasswordResetCode(email) {
  return sfSendOk('POST', '/subcontractorforgotpassword', { action: 'SEND_RESET', email }, 'Something went wrong while sending the reset code. Please try again.');
}

/** POST /subcontractorforgotpassword { action: 'RESET_PASSWORD', token, newPassword, confirmPassword }. */
export function resetPassword(code, newPassword, confirmPassword) {
  return sfSendOk(
    'POST',
    '/subcontractorforgotpassword',
    { action: 'RESET_PASSWORD', token: code.trim(), newPassword, confirmPassword },
    'Unable to reset your password. Please try again.',
  );
}

/** POST /subcontractordelete { email, password }. */
export async function deleteSubcontractorAccount(email, password) {
  const data = await sfSendOk('POST', '/subcontractordelete', { email: email.trim(), password }, 'Unable to delete your account. Please try again.');
  return data.message?.trim() || 'Account deleted successfully.';
}

/** GET /serviceitems → the "Service" picklist values. */
export async function fetchServiceItems() {
  const data = await sfGet('/serviceitems', {}, 'Unable to load the services.');
  return [...new Set((data.serviceItems ?? []).map((s) => s?.trim()).filter(Boolean))];
}
