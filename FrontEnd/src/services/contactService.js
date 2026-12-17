import { sfGet, sfSendOk } from './api';
import { text, joinParts } from '@/utils/salesforce';

const toContact = (r) => ({
  id: r.contactId,
  salutation: text(r.salutation),
  firstName: text(r.firstName),
  middleName: text(r.middleName),
  lastName: text(r.lastName),
  suffix: text(r.suffix),
  email: text(r.email),
  phone: text(r.phone),
  address: text(r.address) || joinParts([r.city, r.state, r.postalCode]),
});

/** GET /getcontact/*?accountId= */
export async function fetchContacts(accountId) {
  const data = await sfGet('/getcontact/*', { accountId }, 'Unable to load contacts.');
  return (data.contacts ?? []).filter((r) => r.contactId).map(toContact);
}

const toPayload = (accountId, c) => ({
  AccountId: accountId,
  Salutation: c.salutation || '',
  FirstName: c.firstName.trim(),
  MiddleName: (c.middleName || '').trim(),
  LastName: c.lastName.trim(),
  Email: c.email.trim(),
  Phone: (c.phone || '').trim(),
  Address: (c.address || '').trim(),
});

/** POST /contact */
export function createContact(accountId, contact) {
  return sfSendOk('POST', '/contact', toPayload(accountId, contact), 'Unable to save the contact. Please try again.');
}

/** PATCH /contact/{contactId} */
export function updateContact(accountId, contactId, contact) {
  return sfSendOk('PATCH', `/contact/${encodeURIComponent(contactId)}`, toPayload(accountId, contact), 'Unable to update the contact. Please try again.');
}
