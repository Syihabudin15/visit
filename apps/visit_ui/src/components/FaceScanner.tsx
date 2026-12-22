import { useEffect, useRef, useState } from "react";
import { AlertCircle, Camera, Check, Loader2, ScanFace } from "lucide-react";
import { faceVectorsMatch } from "../lib/face";

type FaceApi = typeof import("@vladmandic/face-api");
type TfRuntime = {
  setBackend: (backend: "webgl" | "cpu") => Promise<boolean>;
  ready: () => Promise<void>;
};

const STABLE_DETECTIONS_REQUIRED = 3;

const captureFrame = (video: HTMLVideoElement): Promise<Blob> =>
  new Promise((resolve, reject) => {
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      reject(new Error("Kamera belum siap mengambil foto."));
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      reject(new Error("Foto kamera tidak dapat diproses."));
      return;
    }
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Gagal mengambil foto dari kamera.")),
      "image/jpeg",
      0.88,
    );
  });

export interface FaceScannerProps {
  mode: "register" | "verify";
  busy?: boolean;
  error?: string;
  mismatch?: boolean;
  resetSignal?: number;
  onCapture: (descriptor: number[], photo: Blob) => void | Promise<void>;
}

export default function FaceScanner({
  mode,
  busy = false,
  error = "",
  mismatch = false,
  resetSignal = 0,
  onCapture,
}: FaceScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const faceApiRef = useRef<FaceApi | null>(null);
  const submittedRef = useRef(false);
  const lastSubmittedRef = useRef<number[] | null>(null);
  const rejectedRef = useRef<number[] | null>(null);
  const onCaptureRef = useRef(onCapture);
  const [cameraReady, setCameraReady] = useState(false);
  const [faceFound, setFaceFound] = useState(false);
  const [faceStable, setFaceStable] = useState(false);
  const [cameraError, setCameraError] = useState("");

  useEffect(() => {
    onCaptureRef.current = onCapture;
  }, [onCapture]);

  useEffect(() => {
    submittedRef.current = false;
    lastSubmittedRef.current = null;
    rejectedRef.current = null;
  }, [resetSignal]);

  // Setelah server menolak wajah, jangan kirim ulang descriptor yang sama
  useEffect(() => {
    if (!mismatch) {
      return;
    }
    rejectedRef.current = lastSubmittedRef.current;
    submittedRef.current = false;
  }, [mismatch]);


  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    let detecting = false;
    let stableCount = 0;
    let candidate: number[] | null = null;

    const start = async () => {
      setCameraReady(false);
      setCameraError("");
      setFaceFound(false);
      setFaceStable(false);
      submittedRef.current = false;

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Browser tidak mendukung kamera. Gunakan browser terbaru melalui HTTPS.",
        );
      }

      let faceApi = faceApiRef.current;
      if (!faceApi) {
        faceApi = await import("@vladmandic/face-api");
        const tf = faceApi.tf as unknown as TfRuntime;
        try {
          const webglReady = await tf.setBackend("webgl");
          if (!webglReady) {
            await tf.setBackend("cpu");
          }
        } catch {
          await tf.setBackend("cpu");
        }
        await tf.ready();
        await Promise.all([
          faceApi.nets.tinyFaceDetector.loadFromUri("/models/face-api"),
          faceApi.nets.faceLandmark68TinyNet.loadFromUri("/models/face-api"),
          faceApi.nets.faceRecognitionNet.loadFromUri("/models/face-api"),
        ]);
        faceApiRef.current = faceApi;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 800 },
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
      if (cancelled) {
        return;
      }
      setCameraReady(true);

      timer = window.setInterval(async () => {
        const currentVideo = videoRef.current;
        const currentApi = faceApiRef.current;
        if (detecting || !currentVideo || !currentApi) {
          return;
        }
        detecting = true;
        try {
          const result = await currentApi
            .detectSingleFace(
              currentVideo,
              new currentApi.TinyFaceDetectorOptions({
                inputSize: 320,
                scoreThreshold: 0.5,
              }),
            )
            .withFaceLandmarks(true)
            .withFaceDescriptor();

          if (cancelled) {
            return;
          }
          if (!result) {
            stableCount = 0;
            candidate = null;
            setFaceFound(false);
            setFaceStable(false);
            return;
          }

          const descriptor = Array.from(result.descriptor);
          stableCount =
            candidate && faceVectorsMatch(candidate, descriptor)
              ? stableCount + 1
              : 1;
          candidate = descriptor;
          setFaceFound(true);

          if (stableCount >= STABLE_DETECTIONS_REQUIRED) {
            setFaceStable(true);
            const rejected = rejectedRef.current;
            const isNewFace =
              !rejected || !faceVectorsMatch(rejected, descriptor);
            if (!submittedRef.current && isNewFace) {
              submittedRef.current = true;
              lastSubmittedRef.current = descriptor;
              const photo = await captureFrame(currentVideo);
              void onCaptureRef.current(descriptor, photo);
            }
          }
        } catch (scanError) {
          if (!cancelled) {
            if (timer !== undefined) {
              window.clearInterval(timer);
            }
            setCameraError(
              scanError instanceof Error
                ? `Gagal memindai wajah: ${scanError.message}`
                : "Gagal memindai wajah.",
            );
          }
        } finally {
          detecting = false;
        }
      }, 350);
    };

    void start().catch((startError: unknown) => {
      if (cancelled) {
        return;
      }
      setCameraError(
        startError instanceof DOMException &&
          startError.name === "NotAllowedError"
          ? "Izin kamera ditolak. Aktifkan akses kamera untuk melanjutkan."
          : startError instanceof Error
            ? startError.message
            : "Kamera tidak dapat dibuka.",
      );
    });

    return () => {
      cancelled = true;
      if (timer !== undefined) {
        window.clearInterval(timer);
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [mode]);


  const statusText = !cameraReady
    ? "Menyiapkan kamera..."
    : faceStable
      ? busy
        ? "Memproses..."
        : "Wajah stabil terdeteksi"
      : faceFound
        ? "Menahan posisi wajah..."
        : "Posisikan wajah di dalam bingkai";

  return (
    <div className="space-y-3">
      <div className="relative mx-auto aspect-[4/4.5] w-full max-w-sm overflow-hidden rounded-[2rem] bg-slate-950">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="absolute inset-0 size-full -scale-x-100 object-cover"
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className={`relative h-[72%] w-[64%] rounded-[50%] border-[3px] transition-colors ${
              faceFound
                ? "border-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.35)]"
                : "border-white/70"
            }`}
          >
            {cameraReady && (
              <div className="face-scan-line absolute -left-0.5 -right-0.5 h-0.5 bg-emerald-300 shadow-[0_0_16px_4px_rgba(110,231,183,0.6)]" />
            )}
          </div>
        </div>
        <div className="absolute inset-x-3 bottom-4 flex items-center justify-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-center text-[11px] font-medium text-white backdrop-blur">
          {!cameraReady ? (
            <Loader2 size={13} className="animate-spin" />
          ) : faceStable ? (
            <Check size={13} className="text-emerald-300" />
          ) : faceFound ? (
            <Camera size={13} className="text-emerald-300" />
          ) : (
            <ScanFace size={13} />
          )}
          {statusText}
        </div>
      </div>

      {cameraError && (
        <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{cameraError}</span>
        </div>
      )}

      {error && !cameraError && (
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <p className="text-center text-xs leading-5 text-slate-500">
        {mode === "register"
          ? "Pemindaian otomatis aktif. Scan pertama akan menyimpan data wajah Anda."
          : "Pemindaian otomatis aktif. Arahkan wajah ke bingkai hingga proses berjalan."}
      </p>
    </div>
  );
}


