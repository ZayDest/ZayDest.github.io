import type { ImageMetadata } from 'astro';
import type { ShapeName } from './shapes.ts';

/** Still pictures of the 3D forms, for cards and for browsers without hardware graphics. */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/forms/*.webp', { eager: true });
export const forms = Object.fromEntries(
  Object.entries(files).map(([path, { default: image }]) => [path.split('/').pop()!.replace('.webp', ''), image]),
) as Record<ShapeName, ImageMetadata>;
