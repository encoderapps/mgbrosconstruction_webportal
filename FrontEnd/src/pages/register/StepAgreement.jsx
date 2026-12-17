import { useDispatch, useSelector } from 'react-redux';
import { PenLine } from 'lucide-react';
import { Input, SignaturePad } from '@/components/ui';
import { nextStep, prevStep } from '@/store/slices/registrationSlice';
import { MSA_TITLE, MSA_SECTIONS, msaIntro } from '@/data/msaText';
import StepCard, { StepActions } from './StepCard';
import useStepForm, { required } from './useStepForm';

const validate = (v) => {
  const e = required(v, { signerName: 'Signer full name', title: 'Title' });
  if (!v.signature) e.signature = 'Please draw your signature';
  if (!v.initials) e.initials = 'Please draw your initials';
  return e;
};

export default function StepAgreement() {
  const dispatch = useDispatch();
  const companyName = useSelector((s) => s.registration.data.company.company) || 'the Subcontractor';
  const { values, setValues, errors, onChange, submit } = useStepForm('agreement', validate);

  return (
    <StepCard icon={PenLine} title="Master Subcontract Agreement" subtitle="Sign Master Subcontract Agreement">
      <form onSubmit={submit(() => dispatch(nextStep()))} noValidate>
        <div className="h-[420px] overflow-y-auto rounded-lg border border-line bg-field p-1.5">
          <article className="bg-white px-8 py-7 font-serif text-[15px] leading-[1.6] text-justify text-black">
            <h4 className="mb-4 text-center font-bold underline">{MSA_TITLE}</h4>
            <p className="mb-3">{msaIntro(companyName)}</p>
            {MSA_SECTIONS.map(([heading, body], i) => (
              <p key={heading} className="mb-3">{i + 1}. <u>{heading}</u> {body}</p>
            ))}
          </article>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Input label="Signer Full Name" name="signerName" placeholder="Type your full legal name" value={values.signerName} onChange={onChange} error={errors.signerName} />
          <Input label="Title" name="title" placeholder="e.g. Owner, President" value={values.title} onChange={onChange} error={errors.title} />
        </div>
        <div className="mt-4">
          <span className="label">Signature</span>
          <SignaturePad value={values.signature} onChange={(sig) => setValues((v) => ({ ...v, signature: sig }))} error={errors.signature} />
        </div>
        <div className="mt-4 max-w-xs">
          <span className="label">Initials</span>
          <SignaturePad height={100} placeholder="Draw your initials" value={values.initials}
            onChange={(ini) => setValues((v) => ({ ...v, initials: ini }))} error={errors.initials} />
        </div>
        <StepActions onBack={() => dispatch(prevStep())} nextLabel="Sign & Continue" />
      </form>
    </StepCard>
  );
}
