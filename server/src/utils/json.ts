type JsonLike = unknown;

export function asStringArray(value: JsonLike): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}
