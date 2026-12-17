import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FileCheck } from 'lucide-react';
import { nextStep, prevStep, updateSection } from '@/store/slices/registrationSlice';
import StepCard, { StepActions } from './StepCard';

const TERMS = [
  ['1. Acceptance of Terms', 'By creating an account or using MG Bros Construction, Inc. Subcontractor Portal ("the App"), you agree to be bound by these Terms. If you do not agree, do not use the App.'],
  ['2. User Accounts', 'You must provide accurate and complete information when creating an account. You are entirely responsible for maintaining the confidentiality of your login credentials. You must notify us immediately of any unauthorized use or security breach of your account.'],
  ['3. License to Use', 'We grant you a limited, non-exclusive, non-transferable, and revocable license to use the App for personal or internal business purposes. You may not reverse engineer, modify, or distribute any part of the App.'],
  ['4. User-Generated Content', 'You retain ownership of any text, photos, or data you upload to the App. You grant us a worldwide, royalty-free license to host, store, and display your content solely to provide the App services. Prohibited content includes illegal, abusive, defamatory, or infringing materials.'],
  ['5. Termination', 'MG Bros may suspend or terminate your access to the App at any time if you violate these Terms or if your compliance documents lapse.'],
];

export default function StepTerms() {
  const dispatch = useDispatch();
  const saved = useSelector((s) => s.registration.data.termsAccepted);
  const [accepted, setAccepted] = useState(saved);

  const onSubmit = (e) => {
    e.preventDefault();
    dispatch(updateSection({ section: 'termsAccepted', values: true }));
    dispatch(nextStep());
  };

  return (
    <StepCard icon={FileCheck} title="Accept Policy Terms" subtitle="Please read and accept the terms below.">
      <form onSubmit={onSubmit}>
        <div className="max-h-[380px] space-y-4 overflow-y-auto rounded-lg border border-line bg-field p-5 text-sm leading-relaxed text-ink/85">
          {TERMS.map(([h, p]) => (
            <div key={h}>
              <h4 className="mb-1.5 font-semibold text-ink">{h}</h4>
              <p>{p}</p>
            </div>
          ))}
        </div>
        <label className="mt-5 flex cursor-pointer items-center gap-3 text-[15px]">
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="h-[18px] w-[18px] accent-brand-600" />
          I have read and agree to the Policy Terms
        </label>
        <StepActions onBack={() => dispatch(prevStep())} nextLabel="I Accept & Continue" nextDisabled={!accepted} />
      </form>
    </StepCard>
  );
}
