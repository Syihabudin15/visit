export const FACE_VECTOR_LENGTH = 128;
export const FACE_MATCH_THRESHOLD = 0.5;
const JAKARTA_TIME_ZONE = "Asia/Jakarta";

export const isFaceVector = (value: unknown): value is number[] =>
  Array.isArray(value) &&
  value.length === FACE_VECTOR_LENGTH &&
  value.every((item) => typeof item === "number" && Number.isFinite(item));

export const faceVectorsMatch = (
  reference: number[],
  candidate: number[],
): boolean => {
  if (!isFaceVector(reference) || !isFaceVector(candidate)) {
    return false;
  }

  const distance = Math.sqrt(
    reference.reduce(
      (sum, value, index) => sum + (value - candidate[index]) ** 2,
      0,
    ),
  );
  return distance <= FACE_MATCH_THRESHOLD;
};

export const parseFaceVector = (value: unknown): number[] | null => {
  if (isFaceVector(value)) {
    return value;
  }
  if (typeof value !== "string") {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(value);
    return isFaceVector(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export interface JakartaDay {
  start: Date;
  end: Date;
  beforeNoon: boolean;
  nowLabel: string;
  dateLabel: string;
}

export const getJakartaDay = (now = new Date()): JakartaDay => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value;
  const date = `${part("year")}-${part("month")}-${part("day")}`;
  const start = new Date(`${date}T00:00:00+07:00`);
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: JAKARTA_TIME_ZONE,
      hour: "2-digit",
      hourCycle: "h23",
    }).format(now),
  );

  return {
    start,
    end: new Date(start.getTime() + 24 * 60 * 60 * 1000),
    beforeNoon: hour < 12,
    nowLabel: new Intl.DateTimeFormat("id-ID", {
      timeZone: JAKARTA_TIME_ZONE,
      dateStyle: "full",
      timeStyle: "short",
    }).format(now),
    dateLabel: date,
  };
};

export const toJakartaDayStart = (value: string | Date): Date => {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return getJakartaDay().start;
  }
  return getJakartaDay(date).start;
};

export const jakartaDateLabel = (value: Date): string =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);

