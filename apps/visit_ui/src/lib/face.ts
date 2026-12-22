export const FACE_VECTOR_LENGTH = 128;
export const FACE_MATCH_THRESHOLD = 0.5;

export const faceVectorsMatch = (
  reference: number[],
  candidate: number[],
): boolean => {
  if (
    reference.length !== FACE_VECTOR_LENGTH ||
    candidate.length !== FACE_VECTOR_LENGTH
  ) {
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
