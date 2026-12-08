// Shared by the console scripts, inserted where a script has `// @include shared/api.js` (see `index.ts`).
// Defines `log`, `warnLoudly`, `enableWebglRenderer`, `call` (Penpot RPC API with the session of the user) and `toVerbose`.
const started = Date.now();
const log = (message) => console.log(`[${Math.round((Date.now() - started) / 1000)} s] ${message}`);

// A problem the user must not miss among the progress lines: framed with "!" lines (visible even when the console
// ignores the styles) and in large bold text
const warnLoudly = (title, lines) => {
  const frame = '!'.repeat(70);
  console.warn(
    `%c${frame}\n!!! ${title}\n${frame}\n\n${lines.join('\n')}\n\n${frame}`,
    'font-size: 15px; font-weight: bold; line-height: 1.5; color: #b34000; background: #fff4f3; padding: 8px'
  );
};

// The WebGL renderer is a choice of each person ("Your account > Settings"), offered unless the instance disables the
// `render-switch` flag (enabled by default, so absent from `penpotFlags` on most instances). Without it, the DSFR files
// are slow and some elements are drawn wrong (one-sided borders…), so it is enabled like the settings switch does
// (a profile prop the open tabs only read again once reloaded)
const enableWebglRenderer = async () => {
  if (String(globalThis.penpotFlags ?? '').includes('disable-render-switch')) return;
  const profile = await call('get-profile', {});
  if (profile?.props?.renderer === 'wasm') return;
  try {
    await call('update-profile-props', { '~:props': { '~:renderer': '~:wasm' } }, true);
    log('Rendu WebGL activé sur votre compte : rechargez les onglets Penpot déjà ouverts pour en profiter.');
  } catch (error) {
    console.warn(error);
    warnLoudly('LE RENDU WEBGL N’EST PAS ACTIVÉ SUR VOTRE COMPTE', [
      'Sans lui, les fichiers du DSFR sont lents et certains éléments s’affichent mal',
      '(par exemple les bordures des champs de formulaire).',
      '',
      'Pour l’activer : menu de votre profil en bas à gauche > Votre compte > Configuration > Rendu WebGL.',
    ]);
  }
};

// Large files take a while to download, so the progress is reported every few seconds
const call = async (method, body, transit = false) => {
  const response = await fetch(`/api/main/methods/${method}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': transit ? 'application/transit+json' : 'application/json',
      Accept: transit ? 'application/transit+json' : 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const text = await response.text();
    // The SIG instance is behind Cloudflare, which answers its bot check page instead of the API when the session of
    // the page has to be checked again
    if (response.status === 403 && (response.headers.get('Content-Type') ?? '').includes('text/html')) {
      throw new Error('Penpot a refusé la requête : rechargez la page Penpot (F5), puis collez à nouveau le script.');
    }
    const error = new Error(`${method} : erreur ${response.status} ${text.slice(0, 500)}`);
    // Kept whole for the validation errors of `update-file`, whose details tell how to fix the file
    try {
      error.body = toVerbose(JSON.parse(text));
    } catch {}
    throw error;
  }

  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  let lastReport = Date.now();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
    if (Date.now() - lastReport > 3000) {
      // Below the line announcing what is loaded, so it needs no name
      log(`  ${(size / 1e6).toFixed(0)} Mo téléchargés, patientez…`);
      lastReport = Date.now();
    }
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  // Some mutations answer an empty body
  const text = new TextDecoder().decode(bytes);
  const result = text ? JSON.parse(text) : null;
  return transit ? toVerbose(result) : result;
};

// Production instances answer the compact transit JSON (maps as `["^ ", key, value…]`, repeated keys replaced by
// cache references `^0`, `^1`…). It is converted into the verbose one (maps as objects, no cache), simpler to walk
// and also accepted by the backend.
const toVerbose = (root) => {
  if (!Array.isArray(root)) return root;
  let cache = [];
  const read = (value, asMapKey = false) => {
    if (typeof value === 'string') {
      if (value[0] === '^' && value !== '^ ') {
        const index = value.length === 2 ? value.charCodeAt(1) - 48 : (value.charCodeAt(1) - 48) * 44 + value.charCodeAt(2) - 48;
        return cache[index];
      }
      // Cached: map keys, keywords, symbols and tags, longer than 3 characters
      if (value.length > 3 && (asMapKey || (value[0] === '~' && ':$#'.includes(value[1])))) {
        if (cache.length === 44 * 44) cache = [];
        cache.push(value);
      }
      return value;
    }
    if (!Array.isArray(value) || value.length === 0) return value;
    if (value[0] === '^ ') {
      const map = {};
      for (let i = 1; i < value.length; i += 2) {
        const key = read(value[i], true);
        map[key] = read(value[i + 1]);
      }
      return map;
    }
    // Tagged values (`["~#set", […]]`…), read in order since the tag can be cached
    const first = read(value[0]);
    if (value.length === 2 && typeof first === 'string' && first.startsWith('~#')) return { [first]: read(value[1]) };
    return [first, ...value.slice(1).map((item) => read(item))];
  };
  return read(root);
};
