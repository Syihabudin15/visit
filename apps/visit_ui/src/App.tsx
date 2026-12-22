import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastProvider } from "./components/Toast";
import { FaceRoute, GuestRoute, ProtectedRoute } from "./lib/RouteGuard";
import Login from "./Login";
import Layout from "./components/Layout";
import Dashboard from "./pages/dashboard/Dashboard";
import Attendance from "./pages/attendance/Attendance";
import DailyVisit from "./pages/visit/DailyVisit";
import VisitRecap from "./pages/visit/VisitRecap";
import VerifyFace from "./pages/verify-face/VerifyFace";
import Roles from "./pages/master/Roles";
import Regionals from "./pages/master/Regionals";
import Branches from "./pages/master/Branches";
import Partners from "./pages/master/Partners";
import PayOffices from "./pages/master/PayOffices";
import Users from "./pages/master/Users";

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Route khusus tamu (belum login) */}
            <Route element={<GuestRoute />}>
              <Route path="/" element={<Login />} />
            </Route>

            {/* Verifikasi wajah setelah login */}
            <Route element={<FaceRoute />}>
              <Route path="/verify-face" element={<VerifyFace />} />
            </Route>

            {/* Route terproteksi */}
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/attendance" element={<Attendance />} />
                <Route path="/daily-visit" element={<DailyVisit />} />
                <Route path="/visit-recap" element={<VisitRecap />} />
                <Route path="/master/roles" element={<Roles />} />
                <Route path="/master/regionals" element={<Regionals />} />
                <Route path="/master/branches" element={<Branches />} />
                <Route path="/master/partners" element={<Partners />} />
                <Route path="/master/payoffices" element={<PayOffices />} />
                <Route path="/master/users" element={<Users />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

