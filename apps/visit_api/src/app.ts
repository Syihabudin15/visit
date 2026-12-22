import express, { Request, Response, NextFunction, Express } from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import attendanceRouter from "./routes/attendance.js";
import visitRouter from "./routes/visit.js";
import dashboardRouter from "./routes/dashboard.js";
import masterRouter from "./routes/master.js";
import { isPartnerOriginAllowed } from "./libs/redis.js";
import { requireAuth } from "./libs/auth.js";
import { attachAuthContext } from "./libs/scope.js";
import { uploadRoot } from "./libs/upload.js";

const app: Express = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

const corsOriginError = "Origin tidak diizinkan oleh CORS";

function isLocalDevelopmentOrigin(origin: string): boolean {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.ALLOW_LOCALHOST_ORIGINS !== "true"
  ) {
    return false;
  }

  try {
    const url = new URL(origin);
    const isLoopbackHost =
      url.hostname === "localhost" ||
      url.hostname.endsWith(".localhost") ||
      url.hostname === "127.0.0.1" ||
      url.hostname === "[::1]";

    return (
      url.origin === origin &&
      (url.protocol === "http:" || url.protocol === "https:") &&
      isLoopbackHost
    );
  } catch {
    return false;
  }
}

const internalCors = cors({
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }

    if (isLocalDevelopmentOrigin(origin)) {
      return callback(null, true);
    }

    void isPartnerOriginAllowed(origin).then(
      (allowed) => {
        if (allowed) {
          callback(null, true);
        } else {
          callback(new Error(corsOriginError));
        }
      },
      (error: unknown) => {
        callback(
          error instanceof Error ? error : new Error("Gagal memeriksa origin"),
        );
      },
    );
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-API-KEY"],
});

app.use("/api", internalCors);

app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok", code: 200 });
});

app.use("/api/auth", authRouter);
app.use("/api/dashboard", requireAuth, attachAuthContext, dashboardRouter);
app.use("/api/attendance", requireAuth, attachAuthContext, attendanceRouter);
app.use("/api/visits", requireAuth, attachAuthContext, visitRouter);
app.use("/api/master", requireAuth, attachAuthContext, masterRouter);

app.use("/uploads", express.static(uploadRoot, { fallthrough: true }));

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err.message === corsOriginError) {
    return res.status(403).json({ message: err.message });
  }
  console.error(err);
  return res.status(500).json({ message: "Terjadi kesalahan pada server" });
});

export default app;
