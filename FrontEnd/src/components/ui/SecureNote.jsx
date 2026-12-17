import { Lock } from 'lucide-react';

export default function SecureNote({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 rounded-lg bg-brand-100 px-4 py-3 text-[13px] text-ink/80 ${className}`}>
      <Lock size={14} />
      Your information is securely transmitted to Plaid for verification. We do not store your information.
    </div>
  );
}
