import { Outlet } from 'react-router-dom';
import { Logo } from '@/components/ui';

/** Centered logo layout used by the registration wizard and result screens. */
export default function RegisterLayout() {
  return (
    <div className="min-h-screen bg-white px-4 pb-16 pt-9">
      <div className="mx-auto w-full max-w-[760px]">
        <div className="mb-6"><Logo /></div>
        <Outlet />
      </div>
    </div>
  );
}
