import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, Check, CircleAlert } from 'lucide-react';
import { Input } from '@/components/ui';
import { createAccount, prevStep } from '@/store/slices/registrationSlice';
import { PASSWORD_RULES } from '@/utils/format';
import StepCard, { StepActions } from './StepCard';

export default function StepPassword() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status, error } = useSelector((s) => s.registration);
  const loading = status === 'loading';
  const [pw, setPw] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});

  const onChange = (e) => {
    setPw({ ...pw, [e.target.name]: e.target.value });
    setErrors({});
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!PASSWORD_RULES.every((r) => r.test(pw.password))) errs.password = 'Password does not meet all requirements';
    if (pw.confirm !== pw.password) errs.confirm = 'Passwords do not match';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const result = await dispatch(createAccount(pw.password));
    if (createAccount.fulfilled.match(result)) navigate('/register/complete');
    else if (result.payload?.emailInUse) navigate('/register/email-in-use');
  };

  return (
    <StepCard icon={Lock} title="Create Password" subtitle="Set a secure password for your account.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {status === 'failed' && error && !error.emailInUse && (
          <div className="flex gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2.5 text-[13px] text-danger-600">
            <CircleAlert size={16} className="mt-px shrink-0" /> {error.message}
          </div>
        )}
        <Input label="Enter Password" name="password" type="password" icon={Lock} placeholder="Enter Password" value={pw.password} onChange={onChange} error={errors.password} autoComplete="new-password" />
        <Input label="Re-Enter Password" name="confirm" type="password" icon={Lock} placeholder="Re-Enter Password" value={pw.confirm} onChange={onChange} error={errors.confirm} autoComplete="new-password" />
        <div className="rounded-lg border border-line bg-brand-100/60 p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={16} /> Requirements:</p>
          <ul className="space-y-1.5">
            {PASSWORD_RULES.map((r) => {
              const ok = r.test(pw.password);
              return (
                <li key={r.label} className={`flex items-center gap-2 text-[13px] ${ok ? 'font-medium text-success-600' : 'text-muted'}`}>
                  <Check size={14} /> {r.label}
                </li>
              );
            })}
          </ul>
        </div>
        <StepActions onBack={() => dispatch(prevStep())} nextLabel={loading ? 'Creating account…' : 'Create Account'} loading={loading} />
      </form>
    </StepCard>
  );
}
