// Downloads several Figma files as `.fig`, Figma having no bulk "Save local copy".
//
// To paste into the browser console from a folder of the Figma file browser. A panel lists the folders of the team and
// their files, asked to Figma with the session of the browser. Only the subfolders have no known address: they are read
// in the pages of the folders. The chosen files are then opened one after the other in a frame of this same page, so
// that the script keeps running, and "Save local copy" is found in their menu.
//
// DRY_RUN only checks that the menu entry is there: nothing is downloaded. Nothing is sent anywhere.
(() => {
  const DRY_RUN = false;
  // To see what happens in the frame
  const SHOW_FRAME = false;

  const isFrench = navigator.language.toLowerCase().startsWith('fr');
  const t = (english, french) => (isFrench ? french : english);
  const FAILED = t('FAILED: ', 'ÉCHEC : ');

  const LOAD_TIMEOUT = 90_000;
  const DOWNLOAD_TIMEOUT = 300_000;
  const DELAY_BETWEEN_FILES = DRY_RUN ? 2_000 : 10_000;
  const STORAGE_KEY = 'export-figma-files-9';
  const SAVE_LABEL = /^(save local copy|(enregistrer|sauvegarder) une copie locale)/i;

  if (location.hostname !== 'www.figma.com') throw new Error(t('To be run from www.figma.com', 'À lancer depuis www.figma.com'));
  document.getElementById('export-figma-files')?.remove();

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (find, timeout, message) => {
    for (const end = Date.now() + timeout; Date.now() < end; await wait(300)) {
      const found = find();
      if (found) return found;
    }
    throw new Error(message);
  };
  // No `innerHTML`: pages may forbid it
  const el = (tag, style, ...children) => {
    const node = document.createElement(tag);
    node.style.cssText = style;
    node.append(...children);
    return node;
  };

  // --- Folders and files of the team. Kept for this tab, in case the page is reloaded

  const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}');
  // By id: { name, parent, filesRead, subfoldersRead, open, wanted, status }, `wanted` being ticked while not fully read
  const folders = new Map(stored.folders);
  // By key: { name, folder, selected, status }
  const files = new Map(stored.files);
  for (const folder of folders.values()) folder.status = '';
  const save = () => sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ folders: [...folders], files: [...files] }));

  const folderIdOf = (url) => new URL(url, location.href).pathname.match(/^\/files\/(?:.*\/)?(?:project|folder)\/(\d+)/)?.[1];

  // The folder that a page shows. The pages that are not folders (recents, drafts…) go by their title
  const currentFolder = (page) => {
    const name = page.title.replace(/\s*[–-]\s*Figma$/, '') || 'Figma';
    return { id: folderIdOf(page.location.href) ?? name, name };
  };

  // The tiles are links or, failing that, their data is in the React properties of the elements shown
  const addFoundFile = (data, found) => {
    const folder = data.folder_id ?? data.folderId;
    if (folder) found.places.set(data.key, String(folder));
    found.files.set(data.key, data.name);
  };

  // The cards of the folders are buttons, whose data is in one of the React components around them
  const findInCard = (node, currentId, found) => {
    const fiber = Object.keys(node).find((name) => name.startsWith('__reactFiber$'));
    for (let parent = fiber && node[fiber], level = 0; parent && level < 60; parent = parent.return, level++) {
      const props = parent.memoizedProps;
      if (!props || typeof props !== 'object') continue;
      // The files previewed in the card of a folder belong to this folder
      if (props.file?.key && props.file.name) {
        findInData(props.file, 0, found);
        return;
      }
      const folder = props.folder ?? props.folderData;
      const name = folder?.name ?? folder?.path;
      if (!/^\d{4,}$/.test(String(folder?.id ?? '')) || typeof name !== 'string') continue;
      // Further up is the folder that the page shows, not a card
      if (String(folder.id) !== currentId && !folder.trashed_at && !folder.trashedAt && !folder.deleted_at && !folder.deletedAt) {
        found.folders.set(String(folder.id), name);
      }
      return;
    }
  };

  const findInData = (data, depth, found) => {
    if (!data || typeof data !== 'object' || depth < 0 || typeof data.nodeType === 'number') return;
    if (typeof data.name === 'string') {
      if (typeof data.key === 'string' && /^[A-Za-z0-9]{22}$/.test(data.key)) {
        if ((data.editor_type ?? data.editorType ?? 'design') === 'design') addFoundFile(data, found);
        return;
      }
      const kind = String(data.__typename ?? data.type ?? data.resourceType ?? '');
      if (/^\d{4,}$/.test(String(data.id ?? '')) && (/project|folder/i.test(kind) || 'path' in data || 'parent_id' in data || 'parentId' in data)) {
        found.folders.set(String(data.id), data.name);
        return;
      }
    }
    for (const name of Object.keys(data).slice(0, 40)) {
      if (name === '_owner' || name === 'children') continue;
      try {
        findInData(data[name], depth - 1, found);
      } catch {
        // Some properties cannot be read
      }
    }
  };

  const NAVIGATION = 'nav, aside, header, [role="navigation"], [role="menu"], [class*="sidebar" i], [class*="breadcrumb" i]';
  const CARDS = '[data-card-main-action], [class*="fileTile"], [role="group"][aria-label], [role="row"]';
  const TILES = '[role="row"], [role="gridcell"], [role="listitem"], [data-testid*="tile" i], [class*="tile" i]';

  const readPage = (page) => {
    const found = { files: new Map(), folders: new Map(), places: new Map() };
    const { id: currentId } = currentFolder(page);
    // Figma asks for the files to preview in the card of each subfolder: the addresses tell their ids
    for (const { name } of page.defaultView?.performance.getEntriesByType('resource') ?? []) {
      const id = name.match(/\/api\/folders\/(\d+)\/paginated_files/)?.[1];
      if (id && id !== currentId) found.folders.set(id, id);
    }
    const isIgnored = (node) => panel.contains(node) || node.closest(NAVIGATION);
    for (const node of page.querySelectorAll(CARDS)) {
      if (!isIgnored(node)) findInCard(node, currentId, found);
    }
    for (const node of page.querySelectorAll(TILES)) {
      if (isIgnored(node)) continue;
      const props = Object.keys(node).find((name) => name.startsWith('__reactProps$'));
      const fiber = Object.keys(node).find((name) => name.startsWith('__reactFiber$'));
      if (props) findInData(node[props], 3, found);
      let parent = fiber && node[fiber];
      for (let level = 0; parent && level < 4; level++, parent = parent.return) findInData(parent.memoizedProps, 2, found);
    }
    for (const link of page.querySelectorAll('a[href]')) {
      if (isIgnored(link)) continue;
      const name = (link.getAttribute('aria-label') || link.innerText || '').trim().split('\n')[0];
      const key = link.href.match(/^https:\/\/www\.figma\.com\/(?:design|file)\/([A-Za-z0-9]{22})/)?.[1];
      const id = folderIdOf(link.href);
      if (key && !found.files.has(key)) found.files.set(key, name || key);
      if (id && name && !found.folders.has(id)) found.folders.set(id, name);
    }
    return found;
  };

  const ancestorsOf = (id) => {
    const ids = [];
    for (let current = id; current && !ids.includes(current); current = folders.get(current)?.parent) ids.push(current);
    return ids;
  };
  const isWanted = (id) => ancestorsOf(id).some((ancestor) => folders.get(ancestor)?.wanted);

  const api = async (path) => {
    const response = await fetch(`/api/${path}`);
    if (!response.ok) throw new Error(`${path.split('?')[0]}: ${response.status}`);
    const { meta } = await response.json();
    await wait(200);
    return meta;
  };

  const addFolder = (data, parent = null) => {
    const id = String(data.id);
    if (data.trashed_at || data.deleted_at) return null;
    if (!folders.has(id)) {
      folders.set(id, {
        name: data.name || data.path || id,
        parent,
        filesRead: false,
        subfoldersRead: false,
        open: false,
        wanted: false,
        status: '',
      });
    }
    return id;
  };

  const addFiles = (id, list) => {
    folders.get(id).filesRead = true;
    for (const { key, name, editor_type: type, trashed_at: trashed } of list) {
      if (files.has(key) || trashed || (type ?? 'design') !== 'design') continue;
      files.set(key, { name, folder: id, selected: isWanted(id), status: '' });
    }
  };

  const readFiles = async (id) => {
    if (!folders.get(id).filesRead) addFiles(id, (await api(`folders/${id}/files`)).files);
  };

  // What a page shows may also come from its menus: a subfolder is checked to really be in the folder
  const checkedSubfolders = new Set();
  const addSubfolders = async (id, candidates) => {
    for (const candidate of candidates) {
      if (checkedSubfolders.has(`${id}/${candidate}`) || ancestorsOf(id).includes(candidate) || folders.has(candidate)) continue;
      checkedSubfolders.add(`${id}/${candidate}`);
      try {
        const { folder, files: list } = await api(`folders/${candidate}/files`);
        const parent = folder.parent_folder_id;
        if (parent ? String(parent) !== id : String(folder.team_id) !== teamOf.get(id)) continue;
        if (addFolder(folder, id)) {
          teamOf.set(candidate, String(folder.team_id));
          addFiles(candidate, list);
        }
      } catch (error) {
        console.warn(error);
      }
      render();
    }
  };

  // Subfolders are read in the page of the folder, opened in the frame
  const readSubfolders = async (id) => {
    const folder = folders.get(id);
    if (folder.subfoldersRead) return;
    if (folder.team) {
      await readTeam(folder.team);
      folder.subfoldersRead = true;
      return;
    }
    frameBox.style.display = 'block';
    try {
      // Same form of address as the current page, which has the organization
      const org = location.pathname.match(/^\/files\/(\d+)/)?.[1];
      const base =
        location.pathname.match(/^\/files\/(?:.*\/)?(?:project|folder)\/(?=\d)/)?.[0] ?? (org ? `/files/${org}/folder/` : '/files/project/');
      frame.src = `https://www.figma.com${base}${id}`;
      const page = () => (folderIdOf(frame.contentWindow.location.href) === id ? frame.contentDocument : null);
      const read = () => {
        const found = page()?.body ? readPage(page()) : null;
        return found && (found.files.size || found.folders.size) ? found : null;
      };
      let found = null;
      const isEmpty = ![...files.values()].some((file) => file.folder === id);
      try {
        found = await waitFor(read, isEmpty ? 15_000 : 45_000, t('subfolders could not be read', 'sous-dossiers illisibles'));
      } catch (error) {
        // Nothing to show in an empty folder
        if (!isEmpty || !page()) throw error;
      }
      const candidates = new Set();
      for (let quiet = 0; found && quiet < 4;) {
        const { size } = candidates;
        for (const candidate of read()?.folders.keys() ?? []) candidates.add(candidate);
        quiet = candidates.size > size ? 0 : quiet + 1;
        for (const node of page()?.querySelectorAll('*') ?? []) {
          if (node.scrollHeight > node.clientHeight + 50 && node.clientHeight > 200) node.scrollBy(0, node.clientHeight * 0.8);
        }
        await wait(800);
      }
      await addSubfolders(id, candidates);
      folder.subfoldersRead = true;
    } finally {
      frame.src = 'about:blank';
      frameBox.style.display = 'none';
    }
  };

  // Folders are read one at a time
  let reading = 0;
  let queue = Promise.resolve();
  const enqueue = (id, action) => {
    reading++;
    render();
    queue = queue.then(async () => {
      const folder = () => folders.get(id) ?? {};
      folder().status = t('reading…', 'lecture…');
      if (!id) notice.textContent = '';
      render();
      try {
        await action();
        folder().status = '';
      } catch (error) {
        console.warn(error);
        folder().status = FAILED + error.message;
        if (!folders.has(id)) notice.textContent = FAILED + error.message;
      }
      reading--;
      save();
      render();
    });
  };

  // To see a folder
  const readFolder = (id) => {
    const { filesRead, subfoldersRead } = folders.get(id);
    if (filesRead && subfoldersRead) return;
    enqueue(id, async () => {
      await readFiles(id);
      render();
      await readSubfolders(id);
    });
  };

  // To export a folder: everything inside is read, unless it is unticked in the meantime
  const readTree = (id) => {
    enqueue(id, async () => {
      if (!isWanted(id)) return;
      await readFiles(id);
      await readSubfolders(id);
      for (const [childId, child] of [...folders]) if (child.parent === id) readTree(childId);
    });
  };

  // --- Page being visited: its team, its folder and the subfolders that it shows

  const teamOf = new Map();
  const readTeams = new Set();
  const teamNode = (team) => (folders.has(`team:${team}`) ? `team:${team}` : null);
  const readTeam = async (team) => {
    if (!team || readTeams.has(team)) return;
    const rows = (await api(`teams/${team}/folders`)).folder_rows ?? [];
    readTeams.add(team);
    for (const row of rows) {
      const id = addFolder(row, row.parent_folder_id ? String(row.parent_folder_id) : teamNode(team));
      if (!id) continue;
      teamOf.set(id, String(team));
      folders.get(id).parent ??= teamNode(team);
    }
  };

  const findTeams = (data, depth, found) => {
    if (!data || typeof data !== 'object' || depth < 0) return;
    if (/^\d{6,}$/.test(String(data.id ?? '')) && typeof data.name === 'string') {
      if (!data.deleted_at && !data.trashed_at) found.set(String(data.id), data.name);
      return;
    }
    for (const value of Object.values(data)) findTeams(value, depth - 1, found);
  };

  // The pages of an organization that are not in a team: its teams
  const readOrganization = async (org) => {
    const teams = new Map();
    findTeams(await api(`orgs/${org}/teams`), 4, teams);
    if (!teams.size) throw new Error(t('teams not found', 'équipes introuvables'));
    for (const [team, name] of teams) {
      const id = `team:${team}`;
      if (folders.has(id)) continue;
      folders.set(id, { name, team, parent: null, filesRead: true, subfoldersRead: false, open: false, wanted: false, status: '' });
      for (const [key, folder] of folders) if (teamOf.get(key) === team && !folder.parent) folder.parent = id;
      // To be read again, now that the folders have a place
      readTeams.delete(team);
    }
  };

  const readVisitedFolder = (id) =>
    enqueue(id, async () => {
      const chain = [];
      for (let next = id; next && chain.length < 10; next = chain[0].parent_folder_id) chain.unshift(await api(`folders/${next}`));
      let parent = teamNode(chain[0].team_id);
      if (parent) folders.get(parent).open = true;
      for (const data of chain) {
        parent = addFolder(data, parent);
        if (!parent) return;
        teamOf.set(parent, String(data.team_id));
        folders.get(parent).open = true;
      }
      await readFiles(id);
      render();
      await readTeam(chain[0].team_id);
    });

  let visited = { path: null, id: null, since: 0 };
  const scan = () => {
    if (visited.path !== location.pathname) {
      visited = { path: location.pathname, id: folderIdOf(location.href) ?? null, since: Date.now() };
      const team = location.pathname.match(/\/team\/(\d+)/)?.[1];
      if (visited.id) readVisitedFolder(visited.id);
      else if (team) enqueue(null, () => readTeam(team));
      else {
        const org = location.pathname.match(/^\/files\/(\d+)/)?.[1];
        if (org) enqueue(null, () => readOrganization(org));
      }
      render();
    }
    const elapsed = Date.now() - visited.since;
    // The previous page is still shown for a while
    if (elapsed < 3_000) return;
    const found = readPage(document);
    if (!visited.id) {
      // The drafts are a folder too, which only their files tell
      const draft = /draft/.test(location.pathname) && [...found.places.values()][0];
      if (draft) {
        visited.id = draft;
        readVisitedFolder(draft);
      }
      return;
    }
    const { id } = visited;
    const folder = folders.get(id);
    if (!folder || !teamOf.has(id)) return;
    const candidates = [...found.folders.keys()].filter((candidate) => !folders.has(candidate) && !checkedSubfolders.has(`${id}/${candidate}`));
    if (candidates.length && !reading) enqueue(id, () => addSubfolders(id, candidates));
    else if (elapsed > 6_000 && found.files.size + found.folders.size) folder.subfoldersRead = true;
  };

  // --- Opening of a file in the frame

  const click = (node) => {
    const view = node.ownerDocument.defaultView;
    const { left, top, width, height } = node.getBoundingClientRect();
    const init = { bubbles: true, cancelable: true, composed: true, view, button: 0, clientX: left + width / 2, clientY: top + height / 2 };
    const pointer = { ...init, pointerId: 1, pointerType: 'mouse', isPrimary: true };
    for (const type of ['pointerover', 'pointerenter', 'pointermove']) node.dispatchEvent(new view.PointerEvent(type, pointer));
    for (const type of ['mouseover', 'mouseenter', 'mousemove']) node.dispatchEvent(new view.MouseEvent(type, init));
    node.dispatchEvent(new view.PointerEvent('pointerdown', { ...pointer, buttons: 1 }));
    node.dispatchEvent(new view.MouseEvent('mousedown', { ...init, buttons: 1 }));
    node.dispatchEvent(new view.PointerEvent('pointerup', pointer));
    node.dispatchEvent(new view.MouseEvent('mouseup', init));
    node.dispatchEvent(new view.MouseEvent('click', init));
  };

  const processFile = async (key, setStatus) => {
    setStatus(t('opening…', 'ouverture…'));
    frame.src = `https://www.figma.com/design/${key}/`;
    const page = () => {
      try {
        // The previous file is still there until the new one answers
        return frame.contentWindow.location.pathname.includes(key) ? frame.contentDocument : null;
      } catch {
        return null;
      }
    };
    const find = (selector) => page()?.querySelector(selector);
    const menu = await waitFor(() => find("[data-tooltip='main-menu']"), LOAD_TIMEOUT, t('main menu not found', 'menu principal introuvable'));
    await wait(2_000);
    click(menu);
    click(await waitFor(() => find("[aria-controls^='mainMenu.file-menu']"), 10_000, t('"File" menu not found', 'menu « Fichier » introuvable')));
    const entry = await waitFor(
      () =>
        [...(page()?.querySelectorAll('[role^="menuitem"], li, span, div') ?? [])].find(
          (node) => node.childElementCount === 0 && SAVE_LABEL.test(node.textContent.trim())
        ),
      10_000,
      t('"Save local copy" not found', '« Save local copy » introuvable')
    );
    if (entry.closest('[aria-disabled="true"], [disabled]')) throw new Error(t('copying this file is not allowed', 'copie interdite sur ce fichier'));
    if (DRY_RUN) return t('OK (nothing downloaded)', 'OK (rien téléchargé)');

    // Figma hands the file to the browser through a link to a blob. It is taken from there, as a download waiting for the
    // agreement of the user would be lost once the frame shows another file
    let received = null;
    const view = frame.contentWindow;
    const { HTMLAnchorElement: Anchor, URL: Url } = view;
    const { click: clickLink, dispatchEvent } = Anchor.prototype;
    const { createObjectURL } = Url;
    const blobs = new Map();
    Url.createObjectURL = (blob) => {
      const url = createObjectURL.call(Url, blob);
      blobs.set(url, blob);
      return url;
    };
    const receive = (link) => {
      received = blobs.get(link.href) ?? view.fetch(link.href).then((response) => response.blob());
      return true;
    };
    Anchor.prototype.click = function () {
      return this.hasAttribute('download') ? receive(this) : clickLink.call(this);
    };
    Anchor.prototype.dispatchEvent = function (event) {
      return event.type === 'click' && this.hasAttribute('download') ? receive(this) : dispatchEvent.call(this, event);
    };
    // Would ask where to save each file, which needs a real click
    view.showSaveFilePicker = undefined;
    setStatus(t('downloading…', 'téléchargement…'));
    click(entry);
    await waitFor(() => received, DOWNLOAD_TIMEOUT, t('file not received', 'fichier non reçu'));
    // Now belongs to this page, without being loaded in memory
    const blob = new Blob([await received]);
    if (!blob.size) throw new Error(t('empty file', 'fichier vide'));
    const file = files.get(key);
    const name = cleanName(file.name);
    // Team, folder, subfolders
    const path = ancestorsOf(file.folder)
      .reverse()
      .map((id) => cleanName(folders.get(id).name));
    if (directory) {
      await writeFile(path, name, blob);
      return t('saved', 'enregistré');
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    // Pages cannot create folders among the downloads
    link.download = `${[path.join(' - ').slice(0, 100).trim(), name].join(' - ')}.fig`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 600_000);
    return t('download started', 'téléchargement lancé');
  };

  // Chosen once by the user, in the browsers that allow it. The others download each file as usual
  let directory = null;
  const chooseDirectory = async () => {
    if (DRY_RUN || directory || !window.showDirectoryPicker) return true;
    try {
      directory = await window.showDirectoryPicker({ id: 'export-figma-files', mode: 'readwrite' });
      return true;
    } catch (error) {
      if (error.name !== 'AbortError') notice.textContent = FAILED + error.message;
      return false;
    }
  };

  const cleanName = (name) =>
    name
      .replace(/[\\/:*?"<>|\x00-\x1f]/g, '-')
      .slice(0, 80)
      .replace(/^[. ]+|[. ]+$/g, '') || 'figma';

  const writeFile = async (path, name, blob) => {
    let parent = directory;
    for (const folder of path) parent = await parent.getDirectoryHandle(folder, { create: true });
    // Existing files are never replaced
    const names = new Set();
    for await (const existing of parent.keys()) names.add(existing.normalize().toLowerCase());
    let target = `${name}.fig`;
    for (let i = 2; names.has(target.normalize().toLowerCase()); i++) target = `${name} (${i}).fig`;
    const handle = await parent.getFileHandle(target, { create: true });
    try {
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
    } catch (error) {
      await parent.removeEntry(target).catch(() => {});
      throw error;
    }
  };

  let running = false;
  const withFrame = async (action) => {
    if (running) return;
    running = true;
    frameBox.style.display = 'block';
    render();
    try {
      await action();
    } catch (error) {
      console.warn(error);
    } finally {
      running = false;
      progress.textContent = '';
      frame.src = 'about:blank';
      frameBox.style.display = 'none';
      save();
      render();
    }
  };

  const selectedKeys = () => [...files.keys()].filter((key) => files.get(key).selected).join();
  let exportedKeys = '';
  const run = async () => {
    const selection = [...files].filter(([, file]) => file.selected);
    exportedKeys = selectedKeys();
    for (const file of files.values()) file.status = '';
    for (const [index, [key, file]] of selection.entries()) {
      if (!running) break;
      notice.textContent =
        DRY_RUN || directory
          ? ''
          : t(
              'If the browser asks, at the top of the window, accept the download of multiple files.',
              'Si le navigateur le demande, en haut de la fenêtre, acceptez le téléchargement de plusieurs fichiers.'
            );
      progress.textContent = t(`File ${index + 1} of ${selection.length}: `, `Fichier ${index + 1} sur ${selection.length} : `) + file.name;
      const setStatus = (status) => {
        file.status = status;
        save();
        render();
      };
      try {
        setStatus(await processFile(key, setStatus));
      } catch (error) {
        console.warn(file.name, error);
        setStatus(FAILED + error.message);
      }
      if (index < selection.length - 1) await wait(DELAY_BETWEEN_FILES);
    }
    console.table(selection.map(([, { folder, name, status }]) => ({ folder: folders.get(folder)?.name, name, status })));
  };

  // Figma reports any error left uncaught
  const attempt = (action) => {
    try {
      action();
    } catch (error) {
      console.warn(error);
    }
  };

  // --- Panel

  const button = (label, onClick) => {
    const node = el('button', 'padding:6px 10px;border:1px solid #000091;border-radius:4px;background:#fff;color:#000091;cursor:pointer', label);
    node.onclick = onClick;
    return node;
  };
  const notice = el('div', 'font-size:12px;color:#ce0500');
  const list = el('div', 'flex:1;overflow:auto;margin:8px 0');
  const actions = el('div', 'display:flex;gap:8px;flex-wrap:wrap');
  // Reduced, as Figma hides parts of its interface in a small window. Transparent rather than removed or out of the
  // screen, as Figma would not display its content there. Never clickable: a click would close the menu being used
  const frame = el('iframe', 'width:1280px;height:900px;border:0;transform:scale(.278);transform-origin:0 0');
  frame.tabIndex = -1;
  const frameBox = el(
    'div',
    `display:none;pointer-events:none;width:356px;height:250px;overflow:hidden;${SHOW_FRAME ? 'flex:none' : 'position:absolute;bottom:0;left:12px;opacity:0'}`,
    frame
  );
  frameBox.setAttribute('aria-hidden', 'true');
  const progress = el('div', 'font-weight:bold');
  const spinner = el('div', 'flex:none;width:12px;height:12px;border:3px solid #ddd;border-top-color:#000091;border-radius:50%');
  const activity = el('div', 'display:none;align-items:center;gap:8px;margin-bottom:8px', spinner, progress);
  progress.setAttribute('role', 'status');
  const panel = el(
    'div',
    'position:fixed;z-index:2147483647;top:0;right:0;bottom:0;width:380px;padding:12px;box-sizing:border-box;display:flex;flex-direction:column;background:#fff;color:#161616;font:14px sans-serif;box-shadow:0 0 12px #0004',
    el(
      'strong',
      '',
      DRY_RUN ? t('File export (trial, no download)', 'Export de fichiers (essai, sans téléchargement)') : t('File export', 'Export de fichiers')
    ),
    el(
      'p',
      'margin:6px 0;font-size:13px',
      t(
        'Arrows show what is in a folder, boxes choose what to export. Ticking a folder takes everything inside, subfolders included.',
        'Les flèches montrent le contenu d’un dossier, les cases choisissent ce qui sera exporté. Cocher un dossier prend tout son contenu, sous-dossiers compris.'
      )
    ),
    notice,
    list,
    frameBox,
    activity,
    actions
  );
  panel.id = 'export-figma-files';
  // Figma would take what is typed or clicked here for its own shortcuts and menus
  for (const type of ['keydown', 'keyup', 'keypress', 'copy', 'paste', 'pointerdown', 'mousedown', 'contextmenu']) {
    panel.addEventListener(type, (event) => event.stopPropagation());
  }

  const checkbox = (label, checked, onChange, status = '') => {
    const input = el('input', 'margin:0 6px 0 0');
    input.type = 'checkbox';
    input.checked = checked;
    input.disabled = running;
    input.onchange = () => {
      onChange(input.checked);
      save();
      render();
    };
    const color = status.startsWith(FAILED) ? '#ce0500' : '#18753c';
    return el(
      'label',
      'display:block;padding:2px 0;cursor:pointer',
      input,
      label,
      el('span', `font-size:12px;color:${color}`, status && ` · ${status}`)
    );
  };

  const descendantFiles = (id) => [...files.values()].filter((file) => ancestorsOf(file.folder).includes(id));
  const isFullyRead = (id) => [...folders].every(([key, folder]) => (folder.filesRead && folder.subfoldersRead) || !ancestorsOf(key).includes(id));

  const toggleFolder = (id, selected) => {
    for (const file of descendantFiles(id)) file.selected = selected;
    for (const [key, folder] of folders) if (ancestorsOf(key).includes(id)) folder.wanted = false;
    if (!selected) {
      for (const ancestor of ancestorsOf(id)) folders.get(ancestor).wanted = false;
      return;
    }
    // Also selects the files found later
    folders.get(id).wanted = true;
    if (!isFullyRead(id)) readTree(id);
  };

  const toggleFile = (file, selected) => {
    file.selected = selected;
    if (!selected) for (const ancestor of ancestorsOf(file.folder)) folders.get(ancestor).wanted = false;
  };

  // "v1.9" comes before "v1.15"
  const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  const sortFolders = (ids) => ids.sort((a, b) => byName(folders.get(a), folders.get(b)));

  const renderFolder = (id) => {
    const folder = folders.get(id);
    const items = descendantFiles(id);
    const count = items.filter((file) => file.selected).length;
    const title = checkbox(
      `${folder.team ? '👥' : '📁'} ${folder.name}`,
      isWanted(id) || (count > 0 && count === items.length && isFullyRead(id)),
      (selected) => toggleFolder(id, selected),
      folder.status
    );
    title.style.cssText += ';font-weight:bold;flex:1';
    const input = title.querySelector('input');
    input.indeterminate = !input.checked && count > 0;
    const arrow = el('button', 'width:20px;padding:0;border:0;background:none;color:inherit;cursor:pointer', folder.open ? '▾' : '▸');
    arrow.setAttribute('aria-expanded', String(folder.open));
    arrow.setAttribute('aria-label', folder.name);
    arrow.onclick = () => {
      folder.open = !folder.open;
      if (folder.open && !running) readFolder(id);
      save();
      render();
    };
    const row = el('div', 'display:flex;align-items:baseline', arrow, title);
    if (!folder.open) return el('div', '', row);
    const children = sortFolders([...folders.keys()].filter((key) => folders.get(key).parent === id)).map(renderFolder);
    const ownFiles = [...files.values()]
      .filter((file) => file.folder === id)
      .sort(byName)
      .map((file) => {
        const node = checkbox(file.name, file.selected, (selected) => toggleFile(file, selected), file.status);
        node.style.paddingLeft = '20px';
        return node;
      });
    const isEmpty = folder.filesRead && folder.subfoldersRead && !children.length && !ownFiles.length;
    return el('div', '', row, el('div', 'padding-left:18px', ...children, ...ownFiles, isEmpty ? t('Empty', 'Vide') : ''));
  };

  const render = () => {
    const { scrollTop } = list;
    // The folder being visited comes first
    const root = ancestorsOf(visited.id).at(-1);
    const roots = sortFolders([...folders.keys()].filter((id) => !folders.has(folders.get(id).parent)));
    list.replaceChildren(...roots.sort((a, b) => Number(b === root) - Number(a === root)).map(renderFolder));
    if (!folders.size)
      list.append(reading ? t('Reading…', 'Lecture…') : t('Open one of your folders in Figma.', 'Ouvrez un de vos dossiers dans Figma.'));
    list.scrollTop = scrollTop;
    activity.style.display = running || reading ? 'flex' : 'none';
    if (!running) progress.textContent = reading ? t('Reading the folders…', 'Lecture des dossiers…') : '';
    const count = [...files.values()].filter((file) => file.selected).length;
    const isAgain = count > 0 && selectedKeys() === exportedKeys;
    const label = DRY_RUN ? t('Test', 'Tester') : isAgain ? t('Export again', 'Exporter à nouveau') : t('Export', 'Exporter');
    const start = button(`${label} (${count})`, async () => (await chooseDirectory()) && withFrame(run));
    start.disabled = reading > 0 || !count;
    if (start.disabled) start.style.cssText += ';border-color:#ddd;background:#eee;color:#777;cursor:not-allowed';
    actions.replaceChildren(
      ...(running
        ? [button(t('Stop as soon as possible', 'Arrêter dès que possible'), () => (running = false))]
        : [
            start,
            button(t('Close', 'Fermer'), () => {
              clearInterval(timer);
              panel.remove();
            }),
          ])
    );
  };

  document.body.append(panel);
  spinner.animate({ transform: ['rotate(0deg)', 'rotate(360deg)'] }, { duration: 900, iterations: Infinity });
  performance.setResourceTimingBufferSize(5_000);
  const timer = setInterval(() => !running && attempt(scan), 1_500);
  // A full page change would stop the script: the browser asks first
  addEventListener('beforeunload', (event) => running && event.preventDefault());
  attempt(scan);
  render();
})();
