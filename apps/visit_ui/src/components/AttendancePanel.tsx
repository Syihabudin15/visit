import { useCallback, useEffect, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Clock3,
  MapPin,
  ScanFace,
  ShieldCheck,
} from "lucide-react";
import type { IAttendance } from "@visitapp/shared-types";
import { useAuth } from "../contexts/AuthContext";
import {
  api,
  assetUrl,
  blobToDataUrl,
  getPosition,
} from "../lib/api";
import { formatTime, dateLabel } from "../lib/format";
import { useToast } from "./Toast";
import FaceScanner from "./FaceScanner";
import { Badge, Button, Card, Modal, Spinner } from "./ui";

interface AttendanceStatus {
  attendance: IAttendance | null;
  has_face: boolean;
  need_register_face: boolean;
  need_in: boolean;
  need_leave: boolean;
  now: string;
  date: string;
}

type ScanMode = "register" | "in" | "leave";

const scanTitle: Record<ScanMode, string> = {
  register: "Registrasi wajah",
  in: "Scan absen masuk",
  leave: "Scan absen keluar",
};

export default function AttendancePanel({
  onChanged,
}: {
  onChanged?: () => void;
}) {
  const { user, checkSession } = useAuth();
  const toast = useToast();
  const [status, setStatus] = useState<AttendanceStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [scanMode, setScanMode] = useState<ScanMode | null>(null);
  const [busy, setBusy] = useState(false);
  const [scanError, setScanError] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const [todayLabel] = useState(() => dateLabel(new Date()));

  const loadStatus = useCallback(async () => {
    setLoading(true);
    const result = await api<AttendanceStatus>("/api/attendance/status");
    if (result.ok && result.data) {
      setStatus(result.data);
      setLoadError("");
    } else {
      setStatus(null);
      setLoadError(result.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const openScan = (mode: ScanMode) => {
    setScanError("");
    setMismatch(false);
    setScanMode(mode);
  };

  const handleCapture = async (descriptor: number[], photo: Blob) => {
    if (!scanMode) {
      return;
    }
    setBusy(true);
    setScanError("");
    setMismatch(false);
    try {
      if (scanMode === "register") {
        const result = await api("/api/auth/face", {
          method: "POST",
          body: JSON.stringify({ descriptor }),
        });
        if (!result.ok) {
          if (result.code === "FACE_MISMATCH") {
            setScanError(result.message);
            setMismatch(true);
            return;
          }
          throw new Error(result.message);
        }
        toast.success(result.message || "Wajah berhasil didaftarkan");
        setMismatch(false);
        setScanMode(null);
        await checkSession();
        await loadStatus();
        onChanged?.();
        return;
      }

      const position = await getPosition();
      const dataUrl = await blobToDataUrl(photo);
      const result = await api("/api/attendance", {
        method: "POST",
        body: JSON.stringify({
          type: scanMode,
          descriptor,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          photo: dataUrl,
        }),
      });
      if (!result.ok) {
        if (result.code === "FACE_MISMATCH") {
          setScanError(result.message);
          setMismatch(true);
          return;
        }
        throw new Error(result.message);
      }
      toast.success(result.message || "Absensi berhasil");
      setMismatch(false);
      setScanMode(null);
      await loadStatus();
      onChanged?.();
    } catch (error) {
      setScanError(
        error instanceof Error ? error.message : "Absensi gagal diproses",
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading && !status) {
    return (
      <Card>
        <Spinner label="Memuat status absensi..." />
      </Card>
    );
  }

  if (!status) {
    return (
      <Card className="p-5">
        <p className="text-sm font-semibold text-slate-800">
          Status absensi belum tersedia
        </p>
        <p className="mt-1 text-xs text-slate-500">{loadError}</p>
        <Button
          className="mt-3"
          variant="outline"
          size="sm"
          onClick={() => void loadStatus()}
        >
          Coba lagi
        </Button>
      </Card>
    );
  }

  const checkIn = status.attendance?.Details.find(
    (detail) => detail.type === "in",
  );
  const checkOut = status.attendance?.Details.find(
    (detail) => detail.type === "leave",
  );


  return (
    <>
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-br from-slate-900 to-teal-900 p-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-teal-200">Absensi hari ini</p>
              <h2 className="mt-1 truncate text-lg font-bold">
                {user?.fullname}
              </h2>
              <p className="mt-1 text-xs text-teal-100/80">
                {user?.branch}
                {user?.regional ? ` · ${user.regional}` : ""}
              </p>
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10">
              <ScanFace size={22} />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-white/15 pt-3 text-xs text-teal-50">
            <Clock3 size={14} />
            <span>{status.now}</span>
          </div>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-800">
              Kehadiran {todayLabel}
            </p>
            {status.has_face ? (
              <Badge tone="emerald">
                <ShieldCheck size={12} /> Wajah terdaftar
              </Badge>
            ) : (
              <Badge tone="amber">Belum daftar wajah</Badge>
            )}
          </div>

          <AttendanceRow label="Absen masuk" detail={checkIn} />
          <AttendanceRow label="Absen keluar" detail={checkOut} />

          {status.need_register_face ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              Daftarkan wajah terlebih dahulu. Registrasi hanya dilakukan sekali
              dan digunakan untuk verifikasi absensi berikutnya.
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2 pt-1">
            {status.need_register_face && (
              <Button
                icon={<Camera size={16} />}
                onClick={() => openScan("register")}
              >
                Registrasi wajah
              </Button>
            )}
            {status.need_in && (
              <Button
                icon={<Camera size={16} />}
                onClick={() => openScan("in")}
              >
                Scan absen masuk
              </Button>
            )}
            {status.need_leave && (
              <Button
                icon={<Camera size={16} />}
                onClick={() => openScan("leave")}
              >
                Scan absen keluar
              </Button>
            )}
            {!status.need_register_face &&
              !status.need_in &&
              !status.need_leave && (
                <div className="flex w-full items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 size={16} />
                  Absensi hari ini sudah lengkap.
                </div>
              )}
          </div>
        </div>
      </Card>

      <Modal
        open={scanMode !== null}
        title={scanMode ? scanTitle[scanMode] : ""}
        description={
          scanMode === "register"
            ? "Scan pertama akan menyimpan data wajah Anda."
            : "Verifikasi wajah dan lokasi sebelum absensi disimpan."
        }
        onClose={() => {
          if (!busy) {
            setScanMode(null);
          }
        }}
        size="md"
      >
        {scanMode && (
          <FaceScanner
            mode={scanMode === "register" ? "register" : "verify"}
            busy={busy}
            error={scanError}
            mismatch={mismatch}
            onCapture={handleCapture}
          />
        )}
      </Modal>
    </>
  );
}

function AttendanceRow({
  label,
  detail,
}: {
  label: string;
  detail?: IAttendance["Details"][number];
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
      <div
        className={`grid size-10 shrink-0 place-items-center rounded-xl ${
          detail ? "bg-emerald-100 text-emerald-700" : "bg-white text-slate-400"
        }`}
      >
        {detail ? <CheckCircle2 size={18} /> : <Clock3 size={18} />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="mt-0.5 flex items-start gap-1 text-xs text-slate-500">
          {detail ? (
            <>
              <MapPin size={12} className="mt-0.5 shrink-0" />
              <span className="break-words">
                {formatTime(detail.time)} WIB
                {detail.geo ? ` · ${detail.geo}` : ""}
              </span>
            </>
          ) : (
            "Belum tercatat"
          )}
        </p>
      </div>
      {detail?.file && (
        <a
          href={assetUrl(detail.file)}
          target="_blank"
          rel="noreferrer"
          className="shrink-0"
        >
          <img
            src={assetUrl(detail.file)}
            alt={`Bukti ${label}`}
            className="size-12 rounded-lg object-cover"
          />
        </a>
      )}
    </div>
  );
}

