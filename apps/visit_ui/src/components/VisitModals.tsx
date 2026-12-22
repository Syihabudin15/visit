import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  MapPin,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { IVisit } from "@visitapp/shared-types";
import { api, blobToDataUrl, getPosition } from "../lib/api";
import { jakartaToday } from "../lib/format";
import { useToast } from "./Toast";
import { Button, Field, Input, Modal, Select, Textarea } from "./ui";

interface VisitUserOption {
  id: string;
  User: { fullname: string };
  Branch: { name: string };
}

const MAX_PHOTOS = 3;

export function VisitTaskModal({
  open,
  canAssign,
  onClose,
  onSaved,
}: {
  open: boolean;
  canAssign: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [desc, setDesc] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [ward, setWard] = useState("");
  const [date, setDate] = useState(jakartaToday());
  const [detailUserId, setDetailUserId] = useState("");
  const [options, setOptions] = useState<VisitUserOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }
    setDesc("");
    setProvince("");
    setCity("");
    setDistrict("");
    setWard("");
    setDate(jakartaToday());
    setDetailUserId("");
    setError("");
    void api<VisitUserOption[]>("/api/visits/options").then((result) => {
      if (result.ok && result.data) {
        setOptions(result.data);
      }
    });
  }, [open]);

  const submit = async () => {
    if (!desc.trim()) {
      setError("Keterangan visit wajib diisi.");
      return;
    }
    setSaving(true);
    setError("");
    const result = await api<IVisit>("/api/visits", {
      method: "POST",
      body: JSON.stringify({
        desc: desc.trim(),
        province: province.trim(),
        city: city.trim(),
        district: district.trim(),
        ward: ward.trim(),
        date,
        ...(canAssign && detailUserId ? { detailUserId } : {}),
      }),
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    toast.success(result.message || "Visit berhasil ditambahkan");
    onSaved();
    onClose();
  };

  return (
    <Modal
      open={open}
      title="Tambah Daily Visit"
      description="Buat rencana kunjungan yang akan dicatat pada daftar harian."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button onClick={() => void submit()} loading={saving}>
            Simpan Visit
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Keterangan kunjungan" required>
          <Textarea
            value={desc}
            onChange={(event) => setDesc(event.target.value)}
            placeholder="Contoh: Kunjungan penagihan nasabah wilayah Jakarta Pusat"
            maxLength={1000}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Provinsi">
            <Input
              value={province}
              onChange={(event) => setProvince(event.target.value)}
              placeholder="Opsional"
            />
          </Field>
          <Field label="Kota/Kabupaten">
            <Input
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Opsional"
            />
          </Field>
          <Field label="Kecamatan">
            <Input
              value={district}
              onChange={(event) => setDistrict(event.target.value)}
              placeholder="Opsional"
            />
          </Field>
          <Field label="Kelurahan">
            <Input
              value={ward}
              onChange={(event) => setWard(event.target.value)}
              placeholder="Opsional"
            />
          </Field>
          <Field label="Tanggal">
            <Input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </Field>
          {canAssign && (
            <Field label="Petugas">
              <Select
                value={detailUserId}
                onChange={(event) => setDetailUserId(event.target.value)}
              >
                <option value="">Saya sendiri</option>
                {options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.User.fullname} · {option.Branch.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </div>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}


interface CapturedPhoto {
  id: string;
  blob: Blob;
  preview: string;
}

export function VisitRecordModal({
  open,
  visit,
  onClose,
  onSaved,
}: {
  open: boolean;
  visit: IVisit | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [desc, setDesc] = useState("");
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!open) {
      return;
    }
    setDesc(visit?.desc || "");
    setError("");
    setCameraError("");
  }, [open, visit]);

  useEffect(() => {
    if (!open) {
      return;
    }
    let cancelled = false;
    let stream: MediaStream | null = null;

    const start = async () => {
      setCameraReady(false);
      setCameraError("");
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Browser tidak mendukung kamera. Gunakan browser terbaru melalui HTTPS.",
        );
      }
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: facing },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });
      if (cancelled) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) {
        throw new Error("Tampilan kamera tidak ditemukan.");
      }
      video.srcObject = stream;
      await video.play();
      if (!cancelled) {
        setCameraReady(true);
      }
    };

    void start().catch((startError: unknown) => {
      if (cancelled) {
        return;
      }
      setCameraError(
        startError instanceof DOMException &&
          startError.name === "NotAllowedError"
          ? "Izin kamera ditolak. Aktifkan akses kamera untuk mengambil foto."
          : startError instanceof Error
            ? startError.message
            : "Kamera tidak dapat dibuka.",
      );
    });

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
      if (streamRef.current === stream) {
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [open, facing]);

  useEffect(
    () => () => {
      previewsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewsRef.current.clear();
    },
    [],
  );

  const releasePhotos = () => {
    previewsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewsRef.current.clear();
    setPhotos([]);
  };


  const capture = () => {
    const video = videoRef.current;
    if (
      !video ||
      video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
      !video.videoWidth
    ) {
      setError("Kamera belum siap mengambil foto.");
      return;
    }
    if (photos.length >= MAX_PHOTOS) {
      setError(`Maksimal ${MAX_PHOTOS} foto untuk satu visit.`);
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setError("Foto kamera tidak dapat diproses.");
      return;
    }
    if (facing === "user") {
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError("Gagal mengambil foto dari kamera.");
          return;
        }
        const preview = URL.createObjectURL(blob);
        previewsRef.current.add(preview);
        setError("");
        setPhotos((current) => [
          ...current,
          { id: crypto.randomUUID(), blob, preview },
        ]);
      },
      "image/jpeg",
      0.88,
    );
  };

  const removePhoto = (photo: CapturedPhoto) => {
    URL.revokeObjectURL(photo.preview);
    previewsRef.current.delete(photo.preview);
    setPhotos((current) => current.filter((item) => item.id !== photo.id));
  };

  const submit = async () => {
    if (!visit) {
      return;
    }
    if (!desc.trim()) {
      setError("Keterangan kunjungan wajib diisi.");
      return;
    }
    if (!photos.length) {
      setError("Ambil minimal satu foto kunjungan.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const position = await getPosition();
      const dataUrls = await Promise.all(
        photos.map((photo) => blobToDataUrl(photo.blob)),
      );
      const result = await api<IVisit>(`/api/visits/${visit.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "selesai",
          desc: desc.trim(),
          photos: dataUrls,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      });
      if (!result.ok) {
        throw new Error(result.message);
      }
      toast.success(result.message || "Visit berhasil disimpan");
      releasePhotos();
      onSaved();
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Gagal menyimpan visit.",
      );
    } finally {
      setSaving(false);
    }
  };

  const close = () => {
    if (saving) {
      return;
    }
    releasePhotos();
    onClose();
  };


  return (
    <Modal
      open={open}
      title="Catat Kunjungan"
      description="Foto dan lokasi wajib diambil langsung dari perangkat."
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close} disabled={saving}>
            Batal
          </Button>
          <Button
            onClick={() => void submit()}
            loading={saving}
            disabled={!cameraReady || !photos.length || !desc.trim()}
            icon={<CheckCircle2 size={16} />}
          >
            Simpan Kunjungan
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {visit && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">{visit.desc}</p>
            <p className="mt-1 flex items-center gap-1">
              <MapPin size={12} />
              {[visit.city, visit.district, visit.province]
                .filter(Boolean)
                .join(" · ") || "Lokasi belum ditentukan"}
            </p>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl bg-slate-950">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="aspect-[4/3] w-full object-cover"
          />
        </div>

        {cameraError && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {cameraError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-500">
            {photos.length}/{MAX_PHOTOS} foto
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<RefreshCw size={14} />}
              disabled={saving}
              onClick={() => {
                setCameraReady(false);
                setFacing((current) =>
                  current === "environment" ? "user" : "environment",
                );
              }}
            >
              {facing === "environment" ? "Kamera depan" : "Kamera belakang"}
            </Button>
            <Button
              size="sm"
              icon={<Camera size={14} />}
              disabled={!cameraReady || photos.length >= MAX_PHOTOS}
              onClick={capture}
            >
              Ambil foto
            </Button>
          </div>
        </div>

        {photos.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="relative overflow-hidden rounded-xl border border-slate-200"
              >
                <img
                  src={photo.preview}
                  alt={`Foto kunjungan ${index + 1}`}
                  className="aspect-square w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removePhoto(photo)}
                  aria-label={`Hapus foto ${index + 1}`}
                  className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-rose-600 text-white shadow"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        <Field label="Keterangan kunjungan" required>
          <Textarea
            value={desc}
            onChange={(event) => setDesc(event.target.value)}
            placeholder="Tuliskan tujuan atau hasil kunjungan..."
            maxLength={1000}
          />
        </Field>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}



