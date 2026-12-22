import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const DATA_URL_PATTERN = /^data:image\/(jpeg|jpg|png);base64,(.+)$/i;

export const uploadRoot = path.resolve(
  process.cwd(),
  process.env.UPLOAD_DIR || "uploads",
);

export interface StoredImage {
  url: string;
  remove: () => Promise<void>;
}

const decodeDataUrl = (dataUrl: string): Buffer => {
  const match = DATA_URL_PATTERN.exec(dataUrl.trim());
  if (!match) {
    throw new Error("Foto harus berupa data URL JPEG/PNG yang valid.");
  }

  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) {
    throw new Error("Foto harus berukuran maksimal 5 MB.");
  }
  return buffer;
};

/**
 * Menyimpan foto base64 (hasil capture kamera) ke folder uploads lokal.
 * Untuk deployment multi-server, ganti implementasi ini dengan object storage
 * (mis. Azure Blob/S3) tanpa mengubah kontrak pemanggil.
 */
export const saveBase64Image = async (
  dataUrl: string,
  folder: "attendance" | "visit",
): Promise<StoredImage> => {
  const buffer = decodeDataUrl(dataUrl);
  const directory = path.join(uploadRoot, folder);
  await mkdir(directory, { recursive: true });

  const filename = `${randomUUID()}.jpg`;
  const filePath = path.join(directory, filename);
  await writeFile(filePath, buffer);

  return {
    url: `/uploads/${folder}/${filename}`,
    remove: async () => {
      try {
        await unlink(filePath);
      } catch {
        // File mungkin sudah dihapus, abaikan.
      }
    },
  };
};
