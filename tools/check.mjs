#!/usr/bin/env node
/**
 * Verify the generated static site:
 * - required Pages files exist
 * - internal links and assets resolve
 * - original portfolio copy is preserved
 * - HTML validates
 * - debug overlay and CDN import maps are gone
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = [
  'index.html',
  '404.html',
  'works/pubg.html',
  'works/retention.html',
  'works/olist.html',
  'works/ops-plan.html',
  'works/delta.html',
];

const errors = [];

function fail(message) {
  errors.push(message);
}

function read(rel) {
  return fs.readFileSync(path.join(rootDir, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(rootDir, rel));
}

function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function collectRefs(html) {
  const refs = [];
  const attrRe = /\s(?:href|src)=["']([^"']+)["']/gi;
  let match;
  while ((match = attrRe.exec(html))) refs.push(match[1]);
  return refs;
}

function resolveRef(fromFile, ref) {
  if (
    ref.startsWith('http://') ||
    ref.startsWith('https://') ||
    ref.startsWith('mailto:') ||
    ref.startsWith('data:') ||
    ref.startsWith('#')
  ) {
    return null;
  }
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean) return null;
  const fromDir = path.posix.dirname(fromFile);
  return path.posix.normalize(path.posix.join(fromDir === '.' ? '' : fromDir, clean));
}

if (!exists('.nojekyll')) fail('Missing .nojekyll for GitHub Pages');
if (!exists('index.html')) fail('Missing index.html at repository root for GitHub Pages');

for (const page of pages) {
  if (!exists(page)) {
    fail(`Missing generated page: ${page}`);
    continue;
  }
  const html = read(page);
  if (!html.includes('lang="zh-CN"')) fail(`${page} is missing lang="zh-CN"`);
  if (!html.includes('href="#main"') && page !== '404.html') {
    // 404 also has skip link via layout
  }
  if (!html.includes('class="skip-link"')) fail(`${page} is missing skip link`);
  if (!html.includes('id="main"')) fail(`${page} is missing main landmark`);
  if (!html.includes('aria-label="作品集导航"')) fail(`${page} is missing nav label`);
  if (html.includes('molten-debug')) fail(`${page} still references debug overlay`);
  if (html.includes('importmap')) fail(`${page} still uses an import map`);
  if (html.includes('cdn.') || html.includes('unpkg.com') || html.includes('jsdelivr')) {
    fail(`${page} still depends on a third-party JS CDN`);
  }
  if (/style="/.test(html)) fail(`${page} still contains inline styles`);

  const currentCount = [...html.matchAll(/aria-current="page"/g)].length;
  if (page === '404.html') {
    if (currentCount !== 0) fail(`${page} should not mark a nav item as current`);
  } else if (currentCount !== 1) {
    fail(`${page} must contain exactly one aria-current="page" (found ${currentCount})`);
  }

  for (const ref of collectRefs(html)) {
    if (ref.startsWith('/css/') || ref.startsWith('/js/') || ref.startsWith('/works/')) {
      fail(`${page} uses a root-absolute asset path that would break /portfolio/: ${ref}`);
    }
    const resolved = resolveRef(page, ref);
    if (!resolved) continue;
    if (!exists(resolved)) fail(`${page} has broken reference: ${ref} -> ${resolved}`);
  }
}

const workPages = [
  'works/pubg.html',
  'works/retention.html',
  'works/olist.html',
  'works/ops-plan.html',
  'works/delta.html',
];
let tableCount = 0;
for (const page of workPages) {
  const html = read(page);
  tableCount += [...html.matchAll(/<table\b/g)].length;
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map((match) => match[0]);
  for (const img of images) {
    if (!/\sloading="lazy"/.test(img)) {
      fail(`${page} has a below-the-fold chart without loading="lazy": ${img}`);
    }
  }
}
if (tableCount !== 19) {
  fail(`Expected 19 data tables across the 5 work pages, found ${tableCount}`);
}

const manifest = JSON.parse(read('tools/content-manifest.json'));
for (const [page, anchors] of Object.entries(manifest.anchors)) {
  const text = visibleText(read(page));
  for (const anchor of anchors) {
    if (!text.includes(anchor)) fail(`${page} is missing preserved copy: ${anchor}`);
  }
}

for (const [page, original] of Object.entries(manifest.originalVisible)) {
  const current = visibleText(read(page));
  const originalTokens = original.split(' ').filter((token) => token.length >= 2);
  const missing = [];
  for (const token of originalTokens) {
    if (!current.includes(token) && !missing.includes(token)) missing.push(token);
  }
  // Allow numbering/chrome tokens to change after the site-wide work-number unification.
  // Remaining body copy tokens must still be present.
  const allowedChrome = new Set([
    '作品一',
    '作品二',
    '作品三',
    '作品四',
    '作品五',
    '行为分层',
    '留存分析',
    '生命周期',
    '运营方案',
    '三角洲',
    'PUBG',
    '电商生命周期',
    '三角洲拆解',
    '核心项目',
    '03',
    '作品二先建立框架,作品一在同一套框架上做游戏场景落地。',
    '这是作品二的核心产出——一套可复用的用户分析框架。',
    '作品一(游戏)和作品二(电商)用同一套方法论落地,证明可迁移性。',
  ]);
  const unexpected = missing.filter((token) => !allowedChrome.has(token));
  if (unexpected.length) {
    fail(`${page} dropped original copy tokens: ${unexpected.slice(0, 12).join(', ')}`);
  }
}

const moltenInit = read('js/molten-init.js');
if (moltenInit.includes('molten-debug')) fail('js/molten-init.js still creates the debug badge');

const htmlValidate = spawnSync(
  'npx',
  ['html-validate', 'index.html', '404.html', 'works/pubg.html', 'works/retention.html', 'works/olist.html', 'works/ops-plan.html', 'works/delta.html'],
  { cwd: rootDir, encoding: 'utf8' }
);
if (htmlValidate.status !== 0) {
  fail(`html-validate failed:\n${htmlValidate.stdout}${htmlValidate.stderr}`);
}

if (errors.length) {
  console.error(`Check failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Check passed for ${pages.length} pages.`);
