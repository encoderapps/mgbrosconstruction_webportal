import { User } from 'lucide-react';
import { Button, CardHeader } from '@/components/ui';

/** "OR — Register" card shown under Login and Reset Password. */
export default function RegisterPromo() {
  return (
    <>
      <div className="my-6 flex items-center gap-4 text-xs font-medium tracking-widest text-muted">
        <span className="h-px flex-1 bg-line" /> OR <span className="h-px flex-1 bg-line" />
      </div>
      <div className="card p-6">
        <CardHeader icon={User} title="Register" subtitle="Create a new subcontractor account." className="mb-5" />
        <Button variant="success" full to="/register">Register as Subcontractor</Button>
      </div>
    </>
  );
}
