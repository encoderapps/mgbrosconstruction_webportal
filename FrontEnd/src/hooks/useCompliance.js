import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useGetDocumentsQuery } from '@/store/portalApi';
import { setPaperworkStatus } from '@/store/slices/authSlice';
import { documentsToUpload, describeDocumentsToUpload } from '@/services/documentService';

/**
 * The portal is locked while any compliance document is expired or missing
 * (same rule as the mobile app). Also keeps the paperwork status fresh.
 */
export default function useCompliance() {
  const query = useGetDocumentsQuery();
  const dispatch = useDispatch();
  const documents = query.data?.documents ?? [];
  const toUpload = documentsToUpload(documents);
  const locked = query.isSuccess && (toUpload.expired.length > 0 || toUpload.missing.length > 0);

  useEffect(() => {
    if (query.data?.paperworkStatus != null) dispatch(setPaperworkStatus(query.data.paperworkStatus));
  }, [query.data?.paperworkStatus, dispatch]);

  return {
    query,
    documents,
    locked,
    // While documents are loading we don't know yet; pages wait instead of flashing the lock.
    checking: query.isLoading,
    message: locked ? describeDocumentsToUpload(toUpload) : '',
  };
}
