export type Rules = { width: number; height: number; bytes: number }
export type Photo = { blob: Blob; width: number; height: number }

export const MAX_BYTES = 10_000_000
export const MAX_PIXELS = 12_000_000
export const MAX_EDGE = 8192

export function validDimensions(width: number, height: number) {
  return [width, height].every(n => Number.isSafeInteger(n) && n > 0 && n <= MAX_EDGE)
    && width * height <= MAX_PIXELS
}

export function validRules(rules: Rules) {
  return validDimensions(rules.width, rules.height) && Number.isSafeInteger(rules.bytes)
    && rules.bytes > 0 && rules.bytes <= MAX_BYTES
}

export function validate(photo: Photo, rules: Rules) {
  return {
    format: photo.blob.type === 'image/jpeg',
    dimensions: validDimensions(rules.width, rules.height) && photo.width === rules.width && photo.height === rules.height,
    size: Number.isSafeInteger(rules.bytes) && rules.bytes <= MAX_BYTES && photo.blob.size > 0 && photo.blob.size <= rules.bytes
  }
}

export function matches(photo: Photo, rules: Rules) {
  return Object.values(validate(photo, rules)).every(Boolean)
}

export function sameShape(photo: Photo, rules: Rules) {
  return validDimensions(photo.width, photo.height) && validDimensions(rules.width, rules.height)
    && photo.width * rules.height === rules.width * photo.height
}

export function positive(value: string, max: number) {
  return /^\d+$/.test(value) && Number(value) > 0 && Number(value) <= max
}
