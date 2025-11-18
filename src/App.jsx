import { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
  Navigate,
} from "react-router-dom";
import { useToast } from "@chakra-ui/react";
import { setToastInstance } from "./components/toastService";
import { useSelector } from "react-redux";
import { useGetCommonDataQuery } from "./redux/apiSlices/commonApi";

// Pages
import HomePage from "./pages/HomePage";
import FormPage from "./pages/userAuthentication/FormPage";
import PageHeader from "./components/PageHeader";
import Navbar from "./components/Navbar";
import PaymentDashboard from "./pages/dashboards/PaymentDasboard";
import ErrorPage from "./pages/ErrorPage";
import PendingPage from "./pages/trackstatus/PendingPage";
import OldPendingPage from "./pages/trackstatus/OldPendingPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import StateForm from "./pages/admin/StateForm";
import PatRegForm from "./pages/admin/PatRegForm";
import OrganizationOptionsCRUD from "./pages/admin/OrganizationOptionForm";
import FormFieldsManager from "./pages/admin/FormFieldsManager";
import FinancialYearManager from "./pages/admin/FinancialYearManager";
import CppNew from "./pages/forms/cpp/CppNew";
import AEARegistration from "./pages/userAuthentication/AEARegistration";
import SLDCDashboard from "./pages/sldc/Main";
import DiscomNew from "./pages/forms/discom/DiscomNew";
import AEADashboard from "./pages/aea/Main";
import FirmDashboard from "./pages/firm/Main";
import AboutBEE from "./pages/AboutBEE";
import AboutRCO from "./pages/AboutRCO";
import SessionModal from "./components/SessionModal";
import { useSessionTimer } from "./Hooks/useSessionTimmerHook";
import SLRMain from "./pages/slr/Main";
import SDADashboard from "./pages/sda/Main";
import MopMain from "./pages/mop/Main";
const DefaultLayout = () => (
  <div className="flex flex-col w-screen h-screen">
    <PageHeader />
    <Navbar />
  
    <SessionModal />
    <div className="overflow-y-auto h-[100%] w-[100%]">
      <Outlet />
    </div>
  </div>
);

const AppInitializer = ({ children }) => {
  const toast = useToast();
  useEffect(() => {
    setToastInstance(toast);
  }, [toast]);

  return children;
};

const ProtectedRoute = ({ children, roles }) => {
  const { session_id, role_code } = useSelector((state) => state.login);

  if (!session_id) {
    return (
      <ErrorPage
        statusCode={403}
        customMessage="Access Denied! Please log in."
        initialTimer={3}
      />
    );
  }

  if (roles && !roles.includes(role_code)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  const { data, isLoading, isError } = useGetCommonDataQuery(undefined);
  useSessionTimer();
  
  return (
    <AppInitializer>
      <Router>
        <Routes>
          <Route element={<DefaultLayout />}>
            {/* Public routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/formpage" element={<FormPage />} />
            <Route path="/about-bee" element={<AboutBEE />} />
            <Route path="/about-rco" element={<AboutRCO />} />
            <Route path="/status-pending" element={<OldPendingPage />} />
            <Route path="/payment-dashboard" element={<PaymentDashboard />} />

            {/* Role-protected routes */}
            <Route
              path="/mop-dashboard"
              element={
                <ProtectedRoute roles={["MOP", "ADM"]}>
                  <MopMain />
                </ProtectedRoute>
              }
            />
            <Route
              path="/slr-dashboard"
              element={
                <ProtectedRoute roles={["SLR", "USR", "ADM"]}>
                  <SLRMain />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sldc-dashboard"
              element={
                <ProtectedRoute roles={["SLDC", "ADM"]}>
                  <SLDCDashboard/>
                </ProtectedRoute>
              }
            />
            <Route
              path="/sda-dashboard"
              element={
                <ProtectedRoute roles={["SDA", "ADM"]}>
                  <SDADashboard/>
                </ProtectedRoute>
              }
            />
            <Route
              path="/aea-dashboard"
              element={
                <ProtectedRoute roles={["AEA", "ADM"]}>
                  <AEADashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/firm-dashboard"
              element={
                <ProtectedRoute roles={["FIRM", "ADM"]}>
                  <FirmDashboard />
                </ProtectedRoute>
              }
            />
            
            {/* Admin only */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute roles={["ADM"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/state-form"
              element={
                <ProtectedRoute roles={["ADM"]}>
                  <StateForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pat-reg-form"
              element={
                <ProtectedRoute roles={["ADM"]}>
                  <PatRegForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/org-options"
              element={
                <ProtectedRoute roles={["ADM"]}>
                  <OrganizationOptionsCRUD />
                </ProtectedRoute>
              }
            />
            <Route
              path="/discom-form"
              element={
                <ProtectedRoute>
                  <DiscomNew/>
                </ProtectedRoute>
              }
            />
            <Route
              path="/form-fields"
              element={
                <ProtectedRoute roles={["ADM"]}>
                  <FormFieldsManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cpp-form"
              element={
                <ProtectedRoute>
                  <CppNew />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fy-manager"
              element={
                <ProtectedRoute roles={["ADM"]}>
                  <FinancialYearManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/aea-registration"
              element={
                <ProtectedRoute roles={["ADM"]}>
                  <AEARegistration />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<ErrorPage statusCode={404} />} />
          </Route>
        </Routes>
      </Router>
    </AppInitializer>
  );
}

export default App;
