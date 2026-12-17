import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, KeyRound, CircleAlert, CheckCircle2, ShieldCheck, Check } from 'lucide-react';
import { Button, CardHeader, Input } from '@/components/ui';
import { requestPasswordResetCode, resetPassword } from '@/services/authService';
import { isEmail, PASSWORD_RULES } from '@/utils/format';
import RegisterPromo from './RegisterPromo';

const Alert = ({ tone = 'danger', children }) => (
  <div className={`mb-4 flex gap-2 rounded-lg border px-3 py-2.5 text-[13px] ${tone === 'danger' ? 'border-danger-200 bg-danger-50 text-danger-600' : 'border-success-200 bg-success-50 text-success-600'}`}>
    {tone === 'danger' ? <CircleAlert size={16} className="mt-px shrink-0" /> : <CheckCircle2 size={16} className="mt-px shrink-0" />}
    <span>{children}</span>
  </div>
);

/**
 * Forgot password — Salesforce /subcontractorforgotpassword:
 *   1. SEND_RESET (email)  → a reset code is emailed (valid 15 minutes)
 *   2. RESET_PASSWORD (code + new password)
 */
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState('email'); // email | reset | done
  const [email, setEmail] = useState('');
  const [form, setForm] = useState({ code: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const sendCode = async (e) => {
    e?.preventDefault();
    if (!email) return setErrors({ email: 'Email is required' });
    if (!isEmail(email)) return setErrors({ email: 'Enter a valid email address' });
    setLoading(true);
    setApiError('');
    try {
      await requestPasswordResetCode(email.trim());
      setStep('reset');
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const onReset = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.code.trim()) errs.code = 'Enter the code from your email';
    if (!PASSWORD_RULES.every((r) => r.test(form.password))) errs.password = 'Password does not meet all requirements';
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setApiError('');
    try {
      await resetPassword(form.code, form.password, form.confirm);
      setStep('done');
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  if (step === 'done') {
    return (
      <div className="card p-6">
        <CardHeader icon={Check} tone="success" title="Password Reset" subtitle="Your password has been changed." className="mb-5" />
        <Alert tone="success">You can now log in with your new password.</Alert>
        <Button full onClick={() => navigate('/login')}>Return to Login</Button>
      </div>
    );
  }

  if (step === 'reset') {
    return (
      <form onSubmit={onReset} noValidate className="card p-6">
        <CardHeader icon={KeyRound} title="Check Your Email" subtitle={`We sent a reset code to ${email}.`} className="mb-6" />
        {apiError && <Alert>{apiError}</Alert>}
        <div className="space-y-4">
          <Input label="Reset Code" name="code" placeholder="Enter the code" value={form.code} onChange={onChange} error={errors.code} autoComplete="one-time-code" />
          <Input label="New Password" name="password" type="password" icon={Lock} placeholder="Enter new password" value={form.password} onChange={onChange} error={errors.password} autoComplete="new-password" />
          <Input label="Confirm Password" name="confirm" type="password" icon={Lock} placeholder="Re-enter new password" value={form.confirm} onChange={onChange} error={errors.confirm} autoComplete="new-password" />
          <div className="rounded-lg border border-line bg-brand-100/60 p-3.5">
            <p className="mb-1.5 flex items-center gap-2 text-[13px] font-semibold"><ShieldCheck size={15} /> Requirements:</p>
            <ul className="space-y-1">
              {PASSWORD_RULES.map((r) => (
                <li key={r.label} className={`flex items-center gap-2 text-xs ${r.test(form.password) ? 'font-medium text-success-600' : 'text-muted'}`}><Check size={13} /> {r.label}</li>
              ))}
            </ul>
          </div>
          <Button type="submit" full disabled={loading}>{loading ? 'Resetting…' : 'Reset Password'}</Button>
        </div>
        <div className="mt-4 flex justify-between text-sm">
          <button type="button" className="link" onClick={sendCode} disabled={loading}>Resend code</button>
          <Link to="/login" className="link">Back to Login</Link>
        </div>
      </form>
    );
  }

  return (
    <>
      <form onSubmit={sendCode} noValidate className="card p-6">
        <CardHeader icon={Lock} title="Reset Password" subtitle="We'll email you a code to reset your password." className="mb-6" />
        {apiError && <Alert>{apiError}</Alert>}
        <Input label="Email" name="email" type="email" icon={Mail} placeholder="Enter your email" value={email}
          onChange={(e) => { setEmail(e.target.value); setErrors({}); }} error={errors.email} className="mb-4" />
        <Button type="submit" full disabled={loading}>{loading ? 'Sending…' : 'Send Reset Code'}</Button>
        <div className="mt-4 text-center">
          <Link to="/login" className="link text-sm">Back to Login</Link>
        </div>
      </form>
      <RegisterPromo />
    </>
  );
}
