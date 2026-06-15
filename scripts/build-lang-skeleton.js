// One-off script: builds /uk/ and /kk/ directory skeletons from the EN source pages.
// Output files keep all EN text content (to be translated separately) but have
// correct relative paths, lang attribute, canonical/og URLs, and language switcher
// hrefs/active-states for their new location.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

const depth0 = [
  'index.html',
  'services.html',
  'serm.html',
  'seo.html',
  'website-architecture.html',
  'ai-monitoring.html',
  'behavioral-motivation.html',
  'strategic-communications.html',
  'case-studies.html',
  'about.html',
  'contact.html',
];

const depth1 = [
  'how-to-build-a-website-correctly/index.html',
  'how-to-become-a-recognized-expert/index.html',
];

const langs = {
  uk: { other: 'kk', otherLabel: 'KZ', selfLabel: 'UA' },
  kk: { other: 'uk', otherLabel: 'UA', selfLabel: 'KZ' },
};

function buildFile(srcRelPath, code) {
  const { other, otherLabel, selfLabel } = langs[code];
  let content = fs.readFileSync(path.join(root, srcRelPath), 'utf8');
  const isDepth1 = srcRelPath.includes('/');

  // 1. lang attribute
  content = content.replace('<html lang="en">', `<html lang="${code}">`);

  // 2. asset paths - prepend one more "../"
  content = content.replace(/(["'])((?:\.\.\/)*)(assets\/)/g, `$1../$2$3`);

  // 3. logo root link
  content = content.replace('href="/" class="nav__logo"', `href="/${code}/" class="nav__logo"`);

  // 4. canonical + og:url -> insert /<code>/ after domain
  content = content.replace(
    /(<link rel="canonical" href="https:\/\/kesefserm\.agency\/)(.*?)(">)/,
    `$1${code}/$2$3`
  );
  content = content.replace(
    /(<meta property="og:url" content="https:\/\/kesefserm\.agency\/)(.*?)(">)/,
    `$1${code}/$2$3`
  );

  // 5. language switcher (desktop)
  if (!isDepth1) {
    const filename = srcRelPath;
    const enHref = `../${filename}`;
    const selfHref = filename;
    const otherHref = `../${other}/${filename}`;
    content = rewriteSwitcher(content, code, enHref, selfHref, otherHref, selfLabel, otherLabel);
  } else {
    const folder = srcRelPath.split('/')[0];
    const enHref = `../../${folder}/`;
    const selfHref = `../${folder}/`;
    const otherHref = `../../${other}/${folder}/`;
    content = rewriteSwitcher(content, code, enHref, selfHref, otherHref, selfLabel, otherLabel);
  }

  const outPath = path.join(root, code, srcRelPath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, content, 'utf8');
  console.log('Wrote', path.relative(root, outPath));
}

function rewriteSwitcher(content, code, enHref, selfHref, otherHref, selfLabel, otherLabel) {
  // Desktop switcher
  const desktopRegex = /<div class="nav__lang">\n\s*<a href="[^"]*" class="nav__lang-link active">EN<\/a>\n\s*<a href="[^"]*" class="nav__lang-link">UA<\/a>\n\s*<a href="[^"]*" class="nav__lang-link">KZ<\/a>\n\s*<\/div>/;
  const desktopReplacement =
`<div class="nav__lang">
        <a href="${enHref}" class="nav__lang-link">EN</a>
        <a href="${code === 'uk' ? selfHref : otherHref}" class="nav__lang-link${code === 'uk' ? ' active' : ''}">UA</a>
        <a href="${code === 'kk' ? selfHref : otherHref}" class="nav__lang-link${code === 'kk' ? ' active' : ''}">KZ</a>
      </div>`;
  content = content.replace(desktopRegex, desktopReplacement);

  // Mobile switcher
  const mobileRegex = /<div class="nav__mobile-lang">\n\s*<a href="[^"]*" class="active">EN<\/a>\n\s*<a href="[^"]*">UA<\/a>\n\s*<a href="[^"]*">KZ<\/a>\n\s*<\/div>/;
  const mobileReplacement =
`<div class="nav__mobile-lang">
      <a href="${enHref}">EN</a>
      <a href="${code === 'uk' ? selfHref : otherHref}"${code === 'uk' ? ' class="active"' : ''}>UA</a>
      <a href="${code === 'kk' ? selfHref : otherHref}"${code === 'kk' ? ' class="active"' : ''}>KZ</a>
    </div>`;
  content = content.replace(mobileRegex, mobileReplacement);

  return content;
}

for (const code of Object.keys(langs)) {
  for (const f of [...depth0, ...depth1]) {
    buildFile(f, code);
  }
}
