import type { MetadataRoute } from 'next';
import { BASE_URL } from '@/app/config';
import {
  PATH_SITEMAP,
  PREFIX_ALBUM,
  PREFIX_CAMERA,
  PREFIX_FILM,
  PREFIX_FOCAL_LENGTH,
  PREFIX_LENS,
  PREFIX_RECENTS,
  PREFIX_RECIPE,
  PREFIX_TAG,
  PREFIX_YEAR,
} from '@/app/path';

// Every photo has one page under each category it belongs to
// (/tag/<tag>/<photoId>, /focal/<focal>/<photoId>, …): about 1,000 URLs for 79
// photos on 2026-12-01. They render on demand, and one full crawl of them read
// ~450k rows from the Turso database, whose free quota is shared with other
// sites. /p/<photoId> and the category index pages carry the same content and
// stay crawlable.
const ONE_SEGMENT_CATEGORIES = [
  PREFIX_ALBUM,
  PREFIX_FILM,
  PREFIX_FOCAL_LENGTH,
  PREFIX_RECIPE,
  PREFIX_TAG,
  PREFIX_YEAR,
];
const TWO_SEGMENT_CATEGORIES = [PREFIX_CAMERA, PREFIX_LENS];

const PHOTO_IN_CATEGORY_PATHS = [
  `${PREFIX_RECENTS}/`,
  ...ONE_SEGMENT_CATEGORIES.map(prefix => `${prefix}/*/`),
  ...TWO_SEGMENT_CATEGORIES.map(prefix => `${prefix}/*/*/`),
];

// Category share images sit one level below their index page, like a photo.
const CATEGORY_IMAGE_PATHS = PHOTO_IN_CATEGORY_PATHS
  .map(path => `${path}image$`);

// Link-preview fetchers that honor robots.txt: a shared photo-in-category link
// should still unfurl.
const LINK_PREVIEW_AGENTS = [
  'Twitterbot',
  'facebookexternalhit',
  'LinkedInBot',
  'Slackbot',
  'Discordbot',
  'TelegramBot',
  'WhatsApp',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: LINK_PREVIEW_AGENTS, allow: '/' },
      {
        userAgent: '*',
        allow: CATEGORY_IMAGE_PATHS,
        disallow: PHOTO_IN_CATEGORY_PATHS,
      },
    ],
    ...BASE_URL && { sitemap: `${BASE_URL}${PATH_SITEMAP}` },
  };
}
