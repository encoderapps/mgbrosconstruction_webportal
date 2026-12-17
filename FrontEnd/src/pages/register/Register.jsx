import { useSelector } from 'react-redux';
import { Stepper } from '@/components/ui';
import { REGISTER_STEPS } from '@/store/slices/registrationSlice';
import StepIdentity from './StepIdentity';
import StepCompany from './StepCompany';
import StepTerms from './StepTerms';
import StepDocuments from './StepDocuments';
import StepAgreement from './StepAgreement';
import StepPassword from './StepPassword';

const STEP_COMPONENTS = [StepIdentity, StepCompany, StepTerms, StepDocuments, StepAgreement, StepPassword];

/** 6-step registration wizard. Current step lives in Redux (registrationSlice). */
export default function Register() {
  const step = useSelector((s) => s.registration.step);
  const Step = STEP_COMPONENTS[step - 1];
  return (
    <>
      <Stepper steps={REGISTER_STEPS} current={step} />
      <Step />
    </>
  );
}
