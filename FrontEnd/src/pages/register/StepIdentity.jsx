import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { User, Check, Lock, CircleAlert } from 'lucide-react';
import { Input, Modal, Button, Spinner } from '@/components/ui';
import { verifyIdentity, nextStep } from '@/store/slices/registrationSlice';
import { isEmail } from '@/utils/format';
import StepCard, { StepActions } from './StepCard';
import useStepForm, { required } from './useStepForm';

const WHY = [
  'MG Bros Construction uses identity verification to protect you and ensure secure access to the Subcontractor Portal.',
  'Verification helps us confirm that only authorized subcontractors can access project details, submit invoices, and manage their accounts.',
  'Your identity is verified securely through Plaid — your personal information is encrypted and never stored by MG Bros.',
  'This one-time process helps prevent fraud and unauthorized access to sensitive construction project data.',
];

const validate = (v) => {
  const e = required(v, { firstName: 'First name', lastName: 'Last name', phone: 'Phone number', email: 'Email', address: 'Home address' });
  if (!e.email && !isEmail(v.email)) e.email = 'Enter a valid email address';
  return e;
};

export default function StepIdentity() {
  const identityStatus = useSelector((s) => s.registration.identityStatus);
  const error = useSelector((s) => s.registration.error);
  const navigate = useNavigate();

  useEffect(() => {
    if (error?.emailInUse) navigate('/register/email-in-use');
  }, [error, navigate]);
  const { values, errors, onChange, submit } = useStepForm('identity', validate);
  const [whyOpen, setWhyOpen] = useState(false);
  const dispatch = useDispatch();

  if (identityStatus === 'verifying') {
    return (
      <StepCard>
        <div className="flex flex-col items-center py-4 text-center">
          <Spinner />
          <h3 className="mt-5 text-[17px] font-semibold">Verifying your identity...</h3>
          <p className="mt-1 text-sm text-muted">This usually takes a few seconds.</p>
        </div>
      </StepCard>
    );
  }

  if (identityStatus === 'verified') {
    return (
      <StepCard>
        <div className="flex flex-col items-center py-4 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-success-50 text-success-600"><Check size={36} strokeWidth={2.2} /></span>
          <h3 className="mt-5 text-[22px] font-bold">Identity Verification Complete</h3>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">
            Thank you! Your identity has been verified successfully via Plaid. Your subcontractor profile has been updated, and your onboarding step is complete.
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted"><Lock size={12} /> Secured and encrypted connection</p>
          <Button className="mt-6" onClick={() => dispatch(nextStep())}>Continue to Company Details</Button>
        </div>
      </StepCard>
    );
  }

  return (
    <StepCard icon={User} title="Identity Verification" subtitle="Verify your identity securely via Plaid to continue.">
      <form onSubmit={submit((v) => dispatch(verifyIdentity(v)))} noValidate>
        {error && !error.emailInUse && (
          <div className="mb-4 flex gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2.5 text-[13px] text-danger-600">
            <CircleAlert size={16} className="mt-px shrink-0" /> {error.message}
          </div>
        )}
        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
          <Input label="First Name" name="firstName" placeholder="Enter first name" value={values.firstName} onChange={onChange} error={errors.firstName} />
          <Input label="Last Name" name="lastName" placeholder="Enter last name" value={values.lastName} onChange={onChange} error={errors.lastName} />
          <Input label="Phone Number" name="phone" type="tel" placeholder="Enter phone number" value={values.phone} onChange={onChange} error={errors.phone} />
          <Input label="Email" name="email" type="email" placeholder="Enter email" value={values.email} onChange={onChange} error={errors.email} />
          <Input label="Home Address" name="address" placeholder="Enter address" value={values.address} onChange={onChange} error={errors.address} className="sm:col-span-2" />
        </div>
        <StepActions />
        <div className="mt-4 text-center">
          <button type="button" onClick={() => setWhyOpen(true)} className="text-sm font-semibold text-success-600 underline underline-offset-2">
            Why do I need to verify my identity?
          </button>
        </div>
      </form>

      <Modal open={whyOpen} onClose={() => setWhyOpen(false)}>
        <h3 className="mb-5 text-center font-serif text-[22px] font-bold text-success-600">Why Do I Need to Verify My Identity?</h3>
        <ul className="space-y-3.5">
          {WHY.map((t) => (
            <li key={t} className="flex gap-3 text-[15px] leading-snug">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-success-600 text-white"><Check size={12} strokeWidth={3} /></span>
              {t}
            </li>
          ))}
        </ul>
        <Button full className="mt-6" onClick={() => setWhyOpen(false)}>Got it</Button>
      </Modal>
    </StepCard>
  );
}
