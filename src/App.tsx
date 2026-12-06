import React from 'react';
import { AppProvider, useApp } from './store/AppContext';
import { AppShell } from './layouts/AppShell';
import { AuthPage } from './pages/AuthPage';
import { CustomerHome } from './pages/customer/CustomerHome';
import { CustomerSearch } from './pages/customer/CustomerSearch';
import { CustomerBookings } from './pages/customer/CustomerBookings';
import { CustomerProfile } from './pages/customer/CustomerProfile';
import { BusinessHome } from './pages/business/BusinessHome';
import { BusinessBookings } from './pages/business/BusinessBookings';
import { BusinessServicesStaff } from './pages/business/BusinessServicesStaff';
import { BusinessFinance } from './pages/business/BusinessFinance';
import { BusinessProfile } from './pages/business/BusinessProfile';
import { BusinessDetailView } from './components/BusinessDetailView';
import { ReceiptModal } from './components/ReceiptModal';
import { ToastContainer } from './components/ToastContainer';

const AvenoRouter: React.FC = () => {
  const {
    role,
    isAuthenticated,
    needsCasualNameSetup,
    customerTab,
    businessTab,
    selectedBusinessId,
  } = useApp();

  if (!isAuthenticated || needsCasualNameSetup) {
    return (
      <>
        <AuthPage />
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <AppShell>
        {role === 'customer' ? (
          selectedBusinessId ? (
            <BusinessDetailView />
          ) : customerTab === 'home' ? (
            <CustomerHome />
          ) : customerTab === 'search' ? (
            <CustomerSearch />
          ) : customerTab === 'bookings' ? (
            <CustomerBookings />
          ) : (
            <CustomerProfile />
          )
        ) : businessTab === 'home' ? (
          <BusinessHome />
        ) : businessTab === 'bookings' ? (
          <BusinessBookings />
        ) : businessTab === 'services' ? (
          <BusinessServicesStaff />
        ) : businessTab === 'finance' ? (
          <BusinessFinance />
        ) : (
          <BusinessProfile />
        )}
      </AppShell>

      <ReceiptModal />
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AvenoRouter />
    </AppProvider>
  );
}
