#!/usr/bin/env node
/**
 * YouTube RSS Sync Script (zero external dependencies, Node 22+)
 *
 * Fetches the channel's free public Atom/RSS feed, compares video IDs
 * against data/videos.json, and writes newly discovered videos into
 * data/pending_videos.json for Gemini Agent drafting & PR review.
 *
 * Usage:
 *   node scripts/sync_youtube.mjs
 */

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'data/site.config.json');
const VIDEOS_PATH = path.join(ROOT, 'data/videos.json');
const PENDING_PATH = path.join(ROOT, 'data/pending_videos.json');

function extractTag(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? decodeXml(m[1].trim()) : '';
}

function decodeXml(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseEntries(feedXml) {
  const entries = [];
  const blocks = feedXml.match(/<entry>[\s\S]*?<\/entry>/gi) || [];
  for (const block of blocks) {
    const videoId = extractTag(block, 'yt:videoId');
    const title = extractTag(block, 'title');
    const published = extractTag(block, 'published');
    const description = extractTag(block, 'media:description');
    const url = videoId ? `https://www.youtube.com/watch?v=${videoId}` : '';
    if (videoId && title) {
      entries.push({ videoId, title, url, published, description });
    }
  }
  return entries;
}

async function main() {
  const config = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  const rssUrl = config?.youtube?.rssUrl;
  if (!rssUrl) {
    throw new Error('Missing youtube.rssUrl in data/site.config.json');
  }

  const existingVideos = JSON.parse(await readFile(VIDEOS_PATH, 'utf8'));
  const knownIds = new Set();
  for (const v of existingVideos) {
    if (v.videoId) knownIds.add(v.videoId);
    const m = String(v.url || '').match(/[?&]v=([\w-]{6,})/);
    if (m) knownIds.add(m[1]);
  }

  const existingPending = existsSync(PENDING_PATH)
    ? JSON.parse(await readFile(PENDING_PATH, 'utf8'))
    : [];
  for (const p of existingPending) {
    if (p.videoId) knownIds.add(p.videoId);
  }

  console.log(`Fetching RSS: ${rssUrl}`);
  const res = await fetch(rssUrl, { headers: { 'User-Agent': 'survival-rock-sync/1.0' } });
  if (!res.ok) {
    throw new Error(`RSS fetch failed: HTTP ${res.status}`);
  }
  const xml = await res.text();
  const entries = parseEntries(xml);
  const fresh = entries.filter((e) => !knownIds.has(e.videoId));

  if (fresh.length === 0) {
    console.log(`No new videos found. (${entries.length} checked)`);
    return;
  }

  const updatedPending = [...fresh, ...existingPending];
  await writeFile(PENDING_PATH, JSON.stringify(updatedPending, null, 2) + '\n', 'utf8');
  console.log(`Found ${fresh.length} new video(s). Staged in data/pending_videos.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
