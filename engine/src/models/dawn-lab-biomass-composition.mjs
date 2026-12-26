// Read-only composition adapter, stage 04c-2: input boundary only.
// All numeric fields are elemental kg within one caller-reconciled compartment.
// Omitted subpools are unknown, not inferred or credited as a stock.
const bulkKeys = ['C', 'N', 'P'];
const subpoolKeys = ['carbohydrateC', 'tripalmitinC', 'biomassOrganicN', 'biomassAssociatedP'];
const validMass = x => Number.isFinite(x) && x >= 0;

function record(value, allowed, required, label) {
  if (value === null || typeof value !== 'object' ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    throw new TypeError(label + ' must be a plain record');
  }
  for (const key of Reflect.ownKeys(value)) {
    const d = Object.getOwnPropertyDescriptor(value, key);
    if (!allowed.includes(key) || !Object.hasOwn(d, 'value')) {
      throw new TypeError(label + ' has unknown or non-data field');
    }
  }
  for (const key of required) {
    if (!Object.hasOwn(value, key)) throw new TypeError(label + ' missing ' + key);
  }
}

function masses(value, keys, required, label) {
  record(value, keys, required, label);
  return Object.fromEntries(keys.filter(key => Object.hasOwn(value, key)).map(key => {
    const mass = value[key];
    if (!validMass(mass)) throw new RangeError(label + '.' + key + ' must be finite nonnegative elemental kg');
    return [key, mass === 0 ? 0 : mass];
  }));
}

// The single compartment ID and disjoint named pools are a caller assertion,
// not a proof of provenance. No conversions, summation or residuals yet.
export function validateBiomassCompositionInput(input) {
  record(input, ['compartmentId', 'unit', 'bulk', 'subpools'],
    ['compartmentId', 'unit', 'bulk'], 'composition');
  if (typeof input.compartmentId !== 'string' || !input.compartmentId.trim()) {
    throw new TypeError('composition requires explicit compartmentId');
  }
  if (input.unit !== 'kg') throw new RangeError('composition unit must be kg');
  const bulk = masses(input.bulk, bulkKeys, bulkKeys, 'bulk');
  const subpools = Object.hasOwn(input, 'subpools')
    ? masses(input.subpools, subpoolKeys, [], 'subpools') : {};
  return {compartmentId: input.compartmentId, unit: 'kg', bulk, subpools};
}
