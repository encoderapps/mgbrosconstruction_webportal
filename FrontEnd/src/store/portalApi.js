import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { fetchContacts, createContact, updateContact } from '@/services/contactService';
import { fetchPurchaseOrders, fetchPurchaseOrderDetail, fetchPurchaseOrderChangeOrders, modifyPaymentTerms } from '@/services/purchaseOrderService';
import { fetchInvoices, createInvoice } from '@/services/invoiceService';
import { fetchBids, addBidLineItem, updateBidLineItem, deleteBidLineItem, completeBid } from '@/services/bidService';
import { fetchProjects } from '@/services/projectService';
import { fetchComplianceDocuments, uploadComplianceDocument } from '@/services/documentService';
import { fetchAch, saveAch } from '@/services/paymentService';
import { fetchServiceItems } from '@/services/authService';

/** Runs a service call with the logged-in accountId; errors become { error: { message } }. */
const run = (fn) => async (arg, { getState }) => {
  try {
    const accountId = getState().auth.user?.accountId;
    if (!accountId) return { error: { message: 'You are not logged in.' } };
    return { data: await fn(accountId, arg) };
  } catch (e) {
    return { error: { message: e.message || 'Something went wrong.' } };
  }
};

/**
 * All Salesforce data used by the portal pages, cached by RTK Query.
 * Mutations invalidate the matching tags so lists refresh automatically.
 */
export const portalApi = createApi({
  reducerPath: 'portalApi',
  baseQuery: fakeBaseQuery(),
  tagTypes: ['Contacts', 'PurchaseOrders', 'PurchaseOrder', 'Invoices', 'Bids', 'Projects', 'Documents', 'Ach'],
  keepUnusedDataFor: 300,
  endpoints: (b) => ({
    // Contacts
    getContacts: b.query({ queryFn: run((accountId) => fetchContacts(accountId)), providesTags: ['Contacts'] }),
    createContact: b.mutation({ queryFn: run((accountId, contact) => createContact(accountId, contact)), invalidatesTags: ['Contacts'] }),
    updateContact: b.mutation({ queryFn: run((accountId, { id, ...contact }) => updateContact(accountId, id, contact)), invalidatesTags: ['Contacts'] }),

    // Purchase orders
    getPurchaseOrders: b.query({ queryFn: run((accountId, view = 'all') => fetchPurchaseOrders(accountId, view)), providesTags: ['PurchaseOrders'] }),
    getPurchaseOrder: b.query({
      queryFn: run(async (accountId, poId) => {
        const [detail, ledger] = await Promise.all([
          fetchPurchaseOrderDetail(accountId, poId),
          fetchPurchaseOrderChangeOrders(accountId, poId).catch((e) => ({ error: e.message, changeOrders: [], invoices: [] })),
        ]);
        return { ...detail, changeOrders: ledger.changeOrders, invoices: detail.invoices ?? ledger.invoices, ledgerError: ledger.error ?? null };
      }),
      providesTags: (r, e, poId) => [{ type: 'PurchaseOrder', id: poId }],
    }),
    modifyPaymentTerms: b.mutation({
      queryFn: run((accountId, { poId, terms }) => modifyPaymentTerms(accountId, poId, terms)),
      invalidatesTags: (r, e, { poId }) => [{ type: 'PurchaseOrder', id: poId }],
    }),

    // Invoices
    getInvoices: b.query({ queryFn: run((accountId, view = 'all') => fetchInvoices(accountId, view)), providesTags: ['Invoices'] }),
    createInvoice: b.mutation({
      queryFn: run((accountId, input) => createInvoice(accountId, input)),
      invalidatesTags: (r, e, { poId }) => ['Invoices', 'PurchaseOrders', { type: 'PurchaseOrder', id: poId }],
    }),

    // Bids
    getBids: b.query({ queryFn: run((accountId) => fetchBids(accountId)), providesTags: ['Bids'] }),
    addBidLineItem: b.mutation({ queryFn: run((_, { bidId, item }) => addBidLineItem(bidId, item)), invalidatesTags: ['Bids'] }),
    updateBidLineItem: b.mutation({ queryFn: run((_, { itemId, item }) => updateBidLineItem(itemId, item)), invalidatesTags: ['Bids'] }),
    deleteBidLineItem: b.mutation({ queryFn: run((_, itemId) => deleteBidLineItem(itemId)), invalidatesTags: ['Bids'] }),
    completeBid: b.mutation({ queryFn: run((_, bidId) => completeBid(bidId)), invalidatesTags: ['Bids'] }),

    // Projects
    getProjects: b.query({ queryFn: run((accountId) => fetchProjects(accountId)), providesTags: ['Projects'] }),

    // Compliance documents
    getDocuments: b.query({ queryFn: run((accountId) => fetchComplianceDocuments(accountId)), providesTags: ['Documents'] }),
    uploadDocument: b.mutation({ queryFn: run((accountId, { type, ...input }) => uploadComplianceDocument(accountId, type, input)), invalidatesTags: ['Documents'] }),

    // Payment settings (ACH)
    getAch: b.query({ queryFn: run((accountId) => fetchAch(accountId)), providesTags: ['Ach'] }),
    saveAch: b.mutation({ queryFn: run((accountId, input) => saveAch(accountId, input)), invalidatesTags: ['Ach'] }),

    // Registration picklist (no login needed)
    getServiceItems: b.query({ queryFn: async () => { try { return { data: await fetchServiceItems() }; } catch (e) { return { error: { message: e.message } }; } } }),
  }),
});

export const {
  useGetContactsQuery, useCreateContactMutation, useUpdateContactMutation,
  useGetPurchaseOrdersQuery, useGetPurchaseOrderQuery, useModifyPaymentTermsMutation,
  useGetInvoicesQuery, useCreateInvoiceMutation,
  useGetBidsQuery, useAddBidLineItemMutation, useUpdateBidLineItemMutation, useDeleteBidLineItemMutation, useCompleteBidMutation,
  useGetProjectsQuery,
  useGetDocumentsQuery, useUploadDocumentMutation,
  useGetAchQuery, useSaveAchMutation,
  useGetServiceItemsQuery,
} = portalApi;
