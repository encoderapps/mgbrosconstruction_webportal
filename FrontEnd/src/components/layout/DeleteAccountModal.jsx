import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Lock, TriangleAlert } from 'lucide-react';
import { Button, Input, Modal } from '@/components/ui';
import { deleteSubcontractorAccount } from '@/services/authService';
import { logout, selectUser } from '@/store/slices/authSlice';

/** POST /subcontractordelete — the password is checked against the registered email. */
export default function DeleteAccountModal({ open, onClose }) {
  const user = useSelector(selectUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const close = () => { setPassword(''); setError(''); onClose(); };

  const onDelete = async (e) => {
    e.preventDefault();
    if (!password) return setError('Enter your password to confirm');
    setLoading(true);
    try {
      await deleteSubcontractorAccount(user.email, password);
      dispatch(logout());
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={close} title="Delete Account" size="sm"
      footer={<>
        <Button variant="outline" size="sm" className="h-9" onClick={close}>Cancel</Button>
        <Button variant="danger" size="sm" className="h-9" type="submit" form="delete-account-form" disabled={loading}>{loading ? 'Deleting…' : 'Delete Account'}</Button>
      </>}>
      <form id="delete-account-form" onSubmit={onDelete} noValidate>
        <div className="mb-4 flex gap-2.5 rounded-lg border border-danger-200 bg-danger-50 p-3 text-sm text-danger-600">
          <TriangleAlert size={18} className="shrink-0" />
          This permanently deletes your subcontractor account for {user?.email}. This can't be undone.
        </div>
        <Input label="Password" type="password" icon={Lock} value={password} placeholder="Enter your password"
          onChange={(e) => { setPassword(e.target.value); setError(''); }} error={error} autoComplete="current-password" />
      </form>
    </Modal>
  );
}
