import { Button, Logo } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <Logo />
      <div className="mt-10 text-7xl font-bold text-brand-600">404</div>
      <p className="mt-3 text-muted">The page you're looking for doesn't exist.</p>
      <Button to="/" className="mt-6">Go to Portal</Button>
    </div>
  );
}
