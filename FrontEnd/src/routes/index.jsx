import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RequireAuth, GuestOnly, RequireUnlocked } from './guards';
import AuthSplitLayout from '@/layouts/AuthSplitLayout';
import RegisterLayout from '@/layouts/RegisterLayout';
import AppLayout from '@/layouts/AppLayout';

import Login from '@/pages/auth/Login';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import Register from '@/pages/register/Register';
import RegisterResult from '@/pages/register/RegisterResult';

import Dashboard from '@/pages/app/Dashboard';
import Contacts from '@/pages/app/Contacts';
import ContactDetails from '@/pages/app/ContactDetails';
import ContactForm from '@/pages/app/ContactForm';
import PurchaseOrders from '@/pages/app/PurchaseOrders';
import PurchaseOrderDetail from '@/pages/app/PurchaseOrderDetail';
import Invoices from '@/pages/app/Invoices';
import Bids from '@/pages/app/Bids';
import BidDetail from '@/pages/app/BidDetail';
import Projects from '@/pages/app/Projects';
import Documents from '@/pages/app/Documents';
import PaymentSettings from '@/pages/app/PaymentSettings';
import NotFound from '@/pages/NotFound';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace /> },

  // Guest-only screens
  {
    element: <GuestOnly />,
    children: [
      {
        element: <AuthSplitLayout />,
        children: [
          { path: '/login', element: <Login /> },
          { path: '/forgot-password', element: <ForgotPassword /> },
        ],
      },
      {
        element: <RegisterLayout />,
        children: [
          { path: '/register', element: <Register /> },
          { path: '/register/complete', element: <RegisterResult variant="complete" /> },
          { path: '/register/email-in-use', element: <RegisterResult variant="emailInUse" /> },
          { path: '/approval-needed', element: <RegisterResult variant="approval" /> },
        ],
      },
    ],
  },

  // Authenticated portal
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: <Dashboard /> },
          { path: '/contacts', element: <Contacts /> },
          { path: '/contacts/new', element: <ContactForm /> },
          { path: '/contacts/:id', element: <ContactDetails /> },
          { path: '/contacts/:id/edit', element: <ContactForm /> },
          { path: '/documents', element: <Documents /> },
          {
            // Locked while any compliance document is expired
            element: <RequireUnlocked />,
            children: [
              { path: '/purchase-orders', element: <PurchaseOrders /> },
              { path: '/purchase-orders/:id', element: <PurchaseOrderDetail /> },
              { path: '/invoices', element: <Invoices /> },
              { path: '/bids', element: <Bids /> },
              { path: '/bids/:id', element: <BidDetail /> },
              { path: '/projects', element: <Projects /> },
              { path: '/payment-settings', element: <PaymentSettings /> },
            ],
          },
        ],
      },
    ],
  },

  { path: '*', element: <NotFound /> },
]);
