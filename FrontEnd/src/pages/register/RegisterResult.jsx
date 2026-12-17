import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Check, Info, Clock } from 'lucide-react';
import { Button, CardHeader } from '@/components/ui';
import { resetRegistration } from '@/store/slices/registrationSlice';

const VARIANTS = {
  complete: {
    icon: Check, tone: 'success', title: 'Registration Complete', subtitle: 'Your account has been successfully registered.',
    message: 'You have successfully registered your account. Please return to the Login Page.',
    box: 'border-success-200 bg-success-50 text-success-600',
  },
  approval: {
    icon: Clock, tone: 'brand', title: 'Approval Needed', subtitle: 'Your account is waiting for approval.',
    message: 'MG Bros is reviewing your registration. You will be able to log in once your account is approved.',
    box: 'border-warning-200 bg-warning-50 text-warning-600',
  },
  emailInUse: {
    icon: Info, tone: 'danger', title: 'Email Already in Use', subtitle: 'This account already exists.',
    message: 'An account with this email already exists. Please sign in instead.',
    box: 'border-danger-200 bg-danger-50 text-danger-600',
  },
};

export default function RegisterResult({ variant }) {
  const v = VARIANTS[variant];
  const dispatch = useDispatch();
  useEffect(() => { dispatch(resetRegistration()); }, [dispatch]);

  return (
    <div className="card mx-auto max-w-[520px] p-6">
      <CardHeader icon={v.icon} tone={v.tone} title={v.title} subtitle={v.subtitle} className="mb-6" />
      <div className={`mb-5 rounded-lg border px-4 py-3.5 text-center text-sm ${v.box}`}>{v.message}</div>
      <Button full to="/login">Return to Login</Button>
    </div>
  );
}
