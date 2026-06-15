// One-off script: adds hreflang tags + EN/UK/KK language switcher to all root EN pages
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

// depth0 files: [filename, slugForHreflang]
const depth0 = [
  ['index.html', ''],
  ['services.html', 'services'],
  ['serm.html', 'serm'],
  ['seo.html', 'seo'],
  ['website-architecture.html', 'website-architecture'],
  ['ai-monitoring.html', 'ai-monitoring'],
  ['behavioral-motivation.html', 'behavioral-motivation'],
  ['strategic-communications.html', 'strategic-communications'],
  ['case-studies.html', 'case-studies'],
  ['about.html', 'about'],
  ['contact.html', 'contact'],
];

// depth1 files: [relative path, folder name]
const depth1 = [
  ['how-to-build-a-website-correctly/index.html', 'how-to-build-a-website-correctly'],
  ['how-to-become-a-recognized-expert/index.html', 'how-to-become-a-recognized-expert'],
];

function processFile(filePath, hreflangEn, hreflangUk, hreflangKk, enHref, ukHref, kkHref) {
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Insert hreflang tags after canonical link
  const canonicalRegex = /(<link rel="canonical" href="[^"]+">\n)/;
  const hreflangBlock =
    `  <link rel="alternate" hreflang="en" href="${hreflangEn}">\n` +
    `  <link rel="alternate" hreflang="uk" href="${hreflangUk}">\n` +
    `  <link rel="alternate" hreflang="kk" href="${hreflangKk}">\n` +
    `  <link rel="alternate" hreflang="x-default" href="${hreflangEn}">\n`;
  content = content.replace(canonicalRegex, `$1${hreflangBlock}`);

  // 2. Insert desktop language switcher before nav__cta
  const ctaRegex = /(\s*)(<a href="[^"]+" class="nav__cta">Get a Consultation<\/a>)/;
  const desktopSwitcher =
    `\n      <div class="nav__lang">\n` +
    `        <a href="${enHref}" class="nav__lang-link active">EN</a>\n` +
    `        <a href="${ukHref}" class="nav__lang-link">UA</a>\n` +
    `        <a href="${kkHref}" class="nav__lang-link">KZ</a>\n` +
    `      </div>`;
  content = content.replace(ctaRegex, `${desktopSwitcher}$1$2`);

  // 3. Insert mobile language switcher after nav__mobile-cta, before closing </div>
  const mobileCtaRegex = /(<a href="[^"]+" class="nav__mobile-cta">Get a Consultation<\/a>\n)(\s*<\/div>)/;
  const mobileSwitcher =
    `    <div class="nav__mobile-lang">\n` +
    `      <a href="${enHref}" class="active">EN</a>\n` +
    `      <a href="${ukHref}">UA</a>\n` +
    `      <a href="${kkHref}">KZ</a>\n` +
    `    </div>\n`;
  content = content.replace(mobileCtaRegex, `$1${mobileSwitcher}$2`);

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Updated', filePath);
}

for (const [file, slug] of depth0) {
  const hreflangEn = `https://kesefserm.agency/${slug}`;
  const hreflangUk = `https://kesefserm.agency/uk/${slug}`;
  const hreflangKk = `https://kesefserm.agency/kk/${slug}`;
  const enHref = file;
  const ukHref = `uk/${file}`;
  const kkHref = `kk/${file}`;
  processFile(path.join(root, file), hreflangEn, hreflangUk, hreflangKk, enHref, ukHref, kkHref);
}

for (const [file, folder] of depth1) {
  const hreflangEn = `https://kesefserm.agency/${folder}/`;
  const hreflangUk = `https://kesefserm.agency/uk/${folder}/`;
  const hreflangKk = `https://kesefserm.agency/kk/${folder}/`;
  const enHref = `../${folder}/`;
  const ukHref = `../uk/${folder}/`;
  const kkHref = `../kk/${folder}/`;
  processFile(path.join(root, file), hreflangEn, hreflangUk, hreflangKk, enHref, ukHref, kkHref);
}
