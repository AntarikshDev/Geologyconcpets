import type { ImageMetadata } from 'astro';
import items from '@/data/atlas.json';

const images = import.meta.glob<{ default: ImageMetadata }>('/src/assets/atlas/*.webp', { eager: true });

export interface AtlasItem { slug: string; title: string; topic: string; file: string; image: ImageMetadata }
export const atlas: AtlasItem[] = (items as Omit<AtlasItem, 'image'>[])
  .map((i) => ({ ...i, image: images[`/src/assets/atlas/${i.file}`]?.default }))
  .filter((i): i is AtlasItem => !!i.image);

export const topics = [...new Set(atlas.map((a) => a.topic))].sort();
export const topicSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
