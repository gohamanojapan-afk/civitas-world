export function finite(value, name) {
  if (!Number.isFinite(value)) throw new RangeError(`${name} must be finite`)
  return value
}

export function nonnegative(value, name) {
  if (finite(value, name) < 0) throw new RangeError(`${name} must be nonnegative`)
  return value
}

export function fraction(value, name) {
  if (nonnegative(value, name) > 1) throw new RangeError(`${name} must be at most one`)
  return value
}

export function count(value, name) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a nonnegative safe integer`)
  }
  return value
}

export function sameLength(values, weights) {
  if (values.length !== weights.length || values.length === 0) {
    throw new RangeError('vectors must have the same positive length')
  }
}
