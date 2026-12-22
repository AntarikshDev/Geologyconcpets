import type { ImageMetadata } from 'astro';

const photos = import.meta.glob<{ default: ImageMetadata }>('/src/assets/students/*.webp', { eager: true });

export const studentSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** Photo cropped from that year's result poster, if the student appears on one. */
export const studentPhoto = (name: string): ImageMetadata | undefined => photos[`/src/assets/students/${studentSlug(name)}.webp`]?.default;
