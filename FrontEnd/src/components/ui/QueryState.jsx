import { CircleAlert, RotateCw } from 'lucide-react';
import Spinner from './Spinner';

/** Loading / error / empty states for RTK Query results. Renders children when there is data. */
export default function QueryState({ query, empty, emptyText = 'Nothing here yet.', children }) {
  const { isLoading, isError, error, refetch, isFetching } = query;
  if (isLoading) {
    return <div className="flex justify-center py-14"><Spinner size={36} /></div>;
  }
  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <CircleAlert className="text-danger-600" />
        <p className="text-sm text-danger-600">{error?.message || 'Unable to load data.'}</p>
        <button onClick={refetch} disabled={isFetching} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-brand-50">
          <RotateCw size={14} className={isFetching ? 'animate-spin' : ''} /> Try again
        </button>
      </div>
    );
  }
  if (empty) return <p className="py-12 text-center text-sm text-muted">{emptyText}</p>;
  return children;
}
