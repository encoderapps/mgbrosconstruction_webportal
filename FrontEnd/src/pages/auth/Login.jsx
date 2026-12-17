import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardCheck, Mail, Lock, CircleAlert } from 'lucide-react';
import { Button, CardHeader, Input } from '@/components/ui';
import { login, selectAuthStatus, selectAuthError } from '@/store/slices/authSlice';
import { isEmail } from '@/utils/format';
import RegisterPromo from './RegisterPromo';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const status = useSelector(selectAuthStatus);
  const authError = useSelector(selectAuthError);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.email) next.email = 'Email is required';
    else if (!isEmail(form.email)) next.email = 'Enter a valid email address';
    if (!form.password) next.password = 'Password is required';
    setErrors(next);
    if (Object.keys(next).length) return;
    const result = await dispatch(login(form));
    if (!login.fulfilled.match(result)) return;
    navigate(result.payload.status === 'approval-needed' ? '/approval-needed' : '/dashboard');
  };

  return (
    <>
      <form onSubmit={onSubmit} noValidate className="card p-6">
        <CardHeader icon={ClipboardCheck} title="Login" subtitle="Enter your credentials to access your account." className="mb-6" />
        {status === 'failed' && authError && (
          <div className="mb-4 flex gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2.5 text-[13px] text-danger-600">
            <CircleAlert size={16} className="mt-px shrink-0" /> {authError}
          </div>
        )}
        <Input label="Email" name="email" type="email" icon={Mail} placeholder="Enter your email" value={form.email} onChange={onChange} error={errors.email} className="mb-4" autoComplete="email" />
        <Input label="Password" name="password" type="password" icon={Lock} placeholder="Enter your password" value={form.password} onChange={onChange} error={errors.password} autoComplete="current-password" />
        <div className="mb-4 mt-3 text-right">
          <Link to="/forgot-password" className="link text-[13px]">Forgot Password?</Link>
        </div>
        <Button type="submit" full disabled={status === 'loading'}>{status === 'loading' ? 'Logging in…' : 'Login'}</Button>
      </form>
      <RegisterPromo />
    </>
  );
}
