#!/usr/bin/env node
/**
 * Assemble static HTML pages from src/ into the repository root.
 * GitHub Pages publishes main:/, so generated files stay committed at the root.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(rootDir, 'src');
const pagesDir = path.join(srcDir, 'pages');
const partialsDir = path.join(srcDir, 'partials');

const site = JSON.parse(fs.readFileSync(path.join(srcDir, 'site.json'), 'utf8'));
const partials = {
  head: readPartial('head.html'),
  header: readPartial('header.html'),
  hero: readPartial('hero.html'),
  footer: readPartial('footer.html'),
};

const pages = [
  { src: 'index.html', out: 'index.html', pageId: 'home' },
  { src: 'works/pubg.html', out: 'works/pubg.html', pageId: 'pubg' },
  { src: 'works/retention.html', out: 'works/retention.html', pageId: 'retention' },
  { src: 'works/olist.html', out: 'works/olist.html', pageId: 'olist' },
  { src: 'works/ops-plan.html', out: 'works/ops-plan.html', pageId: 'ops-plan' },
  { src: 'works/delta.html', out: 'works/delta.html', pageId: 'delta' },
  { src: '404.html', out: '404.html', pageId: 'not-found' },
];

function readPartial(name) {
  return fs.readFileSync(path.join(partialsDir, name), 'utf8');
}

function parsePage(raw, filePath) {
  const match = raw.match(/^<!--\r?\n([\s\S]*?)\r?\n-->\r?\n([\s\S]*)$/);
  if (!match) {
    throw new Error(`Missing front matter in ${filePath}`);
  }
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    meta[key] = value;
  }
  return { meta, body: match[2].trim() + '\n' };
}

function posixRelative(fromFile, toPath) {
  const fromDir = path.posix.dirname(fromFile);
  const relative = path.posix.relative(fromDir === '.' ? '' : fromDir, toPath);
  return relative === '' ? './' : relative;
}

function rootPrefix(outFile) {
  const depth = outFile.split('/').length - 1;
  return depth === 0 ? '' : '../'.repeat(depth);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function render(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in values)) {
      throw new Error(`Missing template value: ${key}`);
    }
    return values[key];
  });
}

function navLinks(outFile, pageId) {
  return site.nav
    .map((item) => {
      const href = posixRelative(outFile, item.href);
      const current = item.id === pageId ? ' aria-current="page"' : '';
      return `        <a class="nav-link" href="${href}"${current}>${escapeHtml(item.label)}</a>`;
    })
    .join('\n');
}

function canonicalFor(outFile) {
  if (outFile === 'index.html') return site.baseUrl;
  return site.baseUrl + outFile;
}

function buildPage(page) {
  const srcPath = path.join(pagesDir, page.src);
  const raw = fs.readFileSync(srcPath, 'utf8');
  const { meta, body } = parsePage(raw, page.src);
  const root = rootPrefix(page.out);
  const homeHref = posixRelative(page.out, 'index.html');

  const required = ['title', 'description', 'heroEyebrow', 'heroTitle', 'heroSubtitle', 'footer'];
  for (const key of required) {
    if (!meta[key]) throw new Error(`${page.src} is missing front matter: ${key}`);
  }

  const heroTagline = meta.heroTagline
    ? `      <p class="tagline">${meta.heroTagline}</p>\n`
    : '';

  const html = [
    render(partials.head, {
      lang: site.lang,
      title: escapeHtml(meta.title),
      description: escapeHtml(meta.description),
      author: escapeHtml(site.author),
      themeColor: site.themeColor,
      canonical: canonicalFor(page.out),
      root,
    }),
    render(partials.header, {
      homeHref,
      siteName: escapeHtml(site.siteName),
      navLinks: navLinks(page.out, page.pageId),
    }),
    render(partials.hero, {
      color1: meta.color1 || '#5B6BFF',
      color2: meta.color2 || '#3DD7E5',
      color3: meta.color3 || '#F2F4F8',
      heroEyebrow: meta.heroEyebrow,
      heroTitle: meta.heroTitle,
      heroSubtitle: meta.heroSubtitle,
      heroTagline,
    }),
    `  <main id="main" class="container page-main" tabindex="-1">\n${indent(body, 4)}  </main>\n`,
    render(partials.footer, {
      footer: meta.footer,
      root,
    }),
  ].join('');

  const outPath = path.join(rootDir, page.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html);
  return page.out;
}

function indent(text, spaces) {
  const pad = ' '.repeat(spaces);
  return text
    .split('\n')
    .map((line) => (line.length ? pad + line : line))
    .join('\n');
}

const written = pages.map(buildPage);
fs.writeFileSync(path.join(rootDir, '.nojekyll'), '');
console.log(`Built ${written.length} pages:\n- ${written.join('\n- ')}`);
