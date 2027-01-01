import type { ImageMetadata } from 'astro';
import type { ShapeName } from './shapes.ts';

/** Stills of the 3D pictures, for cards and for browsers without hardware graphics. Each picture has one for the dark page and one for the light page. */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/forms/*.webp', { eager: true });
export const forms = Object.fromEntries(
  Object.entries(files).map(([path, { default: image }]) => [path.split('/').pop()!.replace('.webp', ''), image]),
) as Record<ShapeName | `${ShapeName}-light`, ImageMetadata>;
