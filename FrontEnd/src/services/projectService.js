import { sfGet } from './api';
import { text, joinParts, toLocalDate, toNumber } from '@/utils/salesforce';

/** GET /projects/fetch/*?accountId= (newest first). */
export async function fetchProjects(accountId) {
  const data = await sfGet('/projects/fetch/*', { accountId }, 'Unable to load projects.');
  const items = (data.projects ?? []).map((r) => {
    const a = r.jobAddress;
    const address = a ? joinParts([a.street, a.city, a.stateCode || a.state, a.postalCode]) : '';
    return {
      id: r.id,
      name: text(r.name) || text(a?.street) || '—',
      address: address || text(r.name),
      status: text(r.status),
      type: text(r.typeOfProject) || text(r.type),
      startDate: toLocalDate(r.startDate),
      finishDate: toLocalDate(r.finishDate),
      estimatedBudget: toNumber(r.estimatedBudget),
      description: text(r.description),
    };
  });
  return { items, count: data.count ?? items.length };
}
