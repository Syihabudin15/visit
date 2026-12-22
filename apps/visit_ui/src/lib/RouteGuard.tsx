import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function SessionLoader() {
  return (
    <div className="grid min-h-dvh place-items-center bg-slate-50">
      <div className="flex flex-col items-center gap-3 text-sm text-slate-500">
        <span className="size-8 animate-spin rounded-full border-2 border-slate-200 border-t-teal-600" />
        Memeriksa sesi...
      </div>
    </div>
  );
}

// Hanya boleh diakses jika SUDAH punya sesi dan wajah terverifikasi
export function ProtectedRoute() {
  const { user, isChecking, faceRequired } = useAuth();
  const location = useLocation();

  if (isChecking) {
    return <SessionLoader />;
  }

  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  if (faceRequired) {
    return <Navigate to="/verify-face" replace />;
  }

  return <Outlet />;
}

// Hanya boleh diakses jika BELUM punya sesi (misalnya /login)
export function GuestRoute() {
  const { user, isChecking, faceRequired } = useAuth();

  if (isChecking) {
    return <SessionLoader />;
  }

  if (user) {
    return <Navigate to={faceRequired ? "/verify-face" : "/dashboard"} replace />;
  }

  return <Outlet />;
}

// Halaman verifikasi wajah: butuh sesi, tetapi wajib belum terverifikasi
export function FaceRoute() {
  const { user, isChecking, faceRequired } = useAuth();

  if (isChecking) {
    return <SessionLoader />;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!faceRequired) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

