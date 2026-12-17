import { Skia, type SkPath } from '@shopify/react-native-skia';

const cache = new Map<string, SkPath>();

/** Parses an SVG path string once and reuses the SkPath. */
export function skPath(d: string): SkPath {
  let path = cache.get(d);
  if (!path) {
    const parsed = Skia.Path.MakeFromSVGString(d);
    if (!parsed) throw new Error(`Invalid SVG path: ${d}`);
    path = parsed;
    cache.set(d, path);
  }
  return path;
}
