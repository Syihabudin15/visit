import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { LogOut, RefreshCw, ScanFace, ShieldCheck } from "lucide-react";
import type { IFaceStatus, IFaceVerifyResponse } from "@visitapp/shared-types";
import { useAuth } from "../../contexts/AuthContext";
import { api, setAccessToken } from "../../lib/api";
import { brand } from "../../config/app";
import FaceScanner from "../../components/FaceScanner";
import { useToast } from "../../components/Toast";
import { Button, Spinner } from "../../components/ui";

export default function VerifyFace() {
  const { user, checkSession, clearSession } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [status, setStatus] = useState<IFaceStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await api<IFaceStatus>("/api/auth/face");
    if (result.ok && result.data) {
      setStatus(result.data);
      setError("");
    } else {
      setError(result.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const handleCapture = async (descriptor: number[]) => {
    setBusy(true);
    setError("");
    setMismatch(false);
    const result = await api<IFaceVerifyResponse>("/api/auth/face", {
      method: "POST",
      body: JSON.stringify({ descriptor }),
    });
    setBusy(false);

    if (!result.ok) {
      if (result.code === "FACE_MISMATCH") {
        setError(result.message);
        setMismatch(true);
        return;
      }
      setError(result.message);
      return;
    }

    if (result.data?.token) {
      setAccessToken(result.data.token);
    }
    setMismatch(false);
    toast.success(result.message || "Verifikasi wajah berhasil");
    await checkSession();
    navigate("/dashboard", { replace: true });
  };

  const logout = async () => {
    try {
      await api("/api/auth", { method: "DELETE" });
    } catch {
      // Abaikan, sesi lokal tetap dibersihkan.
    }
    clearSession();
    navigate("/", { replace: true });
  };

  const registering = status?.need_register_face === true;

  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 px-4 py-6">
      <div className="w-full max-w-md">
        <div className="mb-4 flex items-center gap-3">
          <span
            className="grid size-10 place-items-center rounded-xl text-base font-bold text-white shadow-sm"
            style={{ backgroundColor: brand.color }}
          >
            {brand.image}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              {brand.name}
            </p>
            <p className="text-[11px] text-slate-500">{brand.appName}</p>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="ml-auto flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <LogOut size={14} /> Keluar
          </button>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[var(--brand-primary,#0f766e)]/10 text-[var(--brand-primary,#0f766e)]">
              {registering ? <ScanFace size={24} /> : <ShieldCheck size={24} />}
            </span>
            <h1 className="mt-3 text-lg font-bold text-slate-900">
              {registering ? "Registrasi wajah" : "Verifikasi wajah"}
            </h1>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Halo <span className="font-semibold">{user.fullname}</span>. Role
              Anda mewajibkan verifikasi wajah sebelum melanjutkan.
              {registering
                ? " Scan pertama ini akan mendaftarkan wajah Anda."
                : " Arahkan wajah ke kamera untuk melanjutkan."}
            </p>
          </div>

          {loading ? (
            <Spinner label="Memeriksa data wajah..." />
          ) : (
            <>
              <FaceScanner
                mode={registering ? "register" : "verify"}
                busy={busy}
                error={error}
                mismatch={mismatch}
                resetSignal={resetSignal}
                onCapture={handleCapture}
              />
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  icon={<RefreshCw size={14} />}
                  onClick={() => {
                    setMismatch(false);
                    setResetSignal((value) => value + 1);
                    void load();
                  }}
                  disabled={busy}
                >
                  Muat ulang kamera
                </Button>
              </div>
            </>
          )}
        </div>

        <p className="mt-4 text-center text-[11px] leading-5 text-slate-400">
          Data wajah disimpan sebagai vektor numerik dan hanya digunakan untuk
          verifikasi kehadiran.
        </p>
      </div>
    </main>
  );
}
