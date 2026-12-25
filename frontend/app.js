const $ = (selector) => document.querySelector(selector);
const call = (method, ...args) => window.mygo.call(`Desktop.${method}`, ...args);
const ui = window.PeekturnI18n;
const t = (key) => ui.t(key);
const icon = (name) => (window.PeekturnIcons ? window.PeekturnIcons.svg(name) : '');

const PROVIDER_PRESETS = {
  deepseek: { label: 'DeepSeek', endpoint: 'https://api.deepseek.com', model: 'deepseek-chat' },
  openai: { label: 'OpenAI', endpoint: 'https://api.openai.com', model: 'gpt-4.1-mini' },
  openrouter: { label: 'OpenRouter', endpoint: 'https://openrouter.ai/api/v1', model: 'deepseek/deepseek-chat' },
};

function applyTheme(theme) {
  const normalized = theme === 'light' || theme === 'dark' ? theme : 'system';
  if (document.documentElement) document.documentElement.dataset.theme = normalized;
}

function hydrateIcons() {
  document.querySelectorAll('[data-icon]').forEach((node) => {
    node.innerHTML = icon(node.dataset.icon);
  });
}

hydrateIcons();
ui.setLanguage('zh');

let state = null;
let resizePending = false;
let copyResetTimer = null;

function resize() {
  if (resizePending || $('#card').hidden) return;
  resizePending = true;
  requestAnimationFrame(() => {
    resizePending = false;
    const height = Math.ceil($('#content-body').scrollHeight) + 2;
    call('Resize', height).catch(() => {});
  });
}

function failure(error) {
  $('#error-section').hidden = false;
  $('#error').textContent = ui.error(error);
  resize();
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderPronunciation(answer) {
  const container = $('#pronunciation');
  container.replaceChildren();
  const parts = [];
  if (answer.usIpa) parts.push({ tag: 'US', value: answer.usIpa });
  if (answer.ukIpa && answer.ukIpa !== answer.usIpa) parts.push({ tag: 'UK', value: answer.ukIpa });
  if (answer.partOfSpeech) parts.push({ tag: '', value: answer.partOfSpeech });
  parts.forEach((part, index) => {
    if (index > 0) container.append(element('span', 'meta-sep', '·'));
    if (part.tag) container.append(element('span', 'ipa-tag', part.tag), document.createTextNode(` ${part.value}`));
    else container.append(document.createTextNode(part.value));
  });
}

function render(value) {
  if (state && value.id < state.id) return;
  state = value;
  const answer = value.answer || {};
  const chinese = (value.language || 'zh') === 'zh';
  ui.setLanguage(chinese ? 'zh' : 'en');
  if (value.theme) applyTheme(value.theme);

  const spoken = value.passage?.selection || answer.term;
  $('#term').textContent = answer.term || value.passage?.selection || 'Peekturn';
  $('#speak').disabled = !spoken;
  renderPronunciation(answer);
  $('#meaning').textContent = answer.meaning || '';
  $('#loading').hidden = !value.busy;
  $('#loading').textContent = t('loading');

  $('#context-section').hidden = !answer.context;
  $('#context-label').textContent = t('context');
  $('#context').textContent = answer.context || '';

  const passage = value.passage || {};

  $('#examples-section').hidden = !answer.examples?.length;
  $('#examples').replaceChildren(...(answer.examples || []).map((example) => {
    const row = element('div', 'example');
    const content = element('div', 'example-copy');
    const text = element('p', '', example.text);
    text.lang = 'en';
    content.append(text);
    if (example.translation) {
      const translation = element('p', 'translation', example.translation);
      translation.lang = 'zh-Hans';
      content.append(translation);
    }
    const speak = element('button', 'icon-button');
    speak.innerHTML = icon('speaker');
    speak.title = t('readExample');
    speak.setAttribute('aria-label', t('readExample'));
    speak.onclick = () => call('Speak', example.text).catch(failure);
    row.append(content, speak);
    return row;
  }));

  const relations = [];
  for (const [key, label] of [['synonyms', t('similar')], ['antonyms', t('opposite')]]) {
    if (!answer[key]) continue;
    const item = element('span', 'relation-item');
    item.append(element('span', 'relation-label', label), document.createTextNode(answer[key]));
    relations.push(item);
  }
  $('#relations').replaceChildren(...relations);
  $('#relations').hidden = relations.length === 0;

  const pinButton = $('#pin');
  if (pinButton) {
    const pinned = Boolean(value.pinned);
    pinButton.setAttribute('aria-pressed', String(pinned));
    pinButton.innerHTML = icon(pinned ? 'pinFill' : 'pin');
  }

  $('#error-section').hidden = !value.error;
  $('#error').textContent = value.error ? ui.error(value.error) : '';
  $('#retry').hidden = !passage.selection;
  $('#retry').textContent = t('retry');
  $('#error-settings').textContent = t('settings');
  $('#copy').disabled = !answer.meaning;
  resize();
}

async function initCard() {
  $('#error-settings').onclick = () => call('OpenSettings');
  $('#speak').onclick = () => {
    const term = state?.passage?.selection || state?.answer?.term;
    if (!term) return;
    $('#speak').innerHTML = icon('speakerFill');
    setTimeout(() => { $('#speak').innerHTML = icon('speaker'); }, 700);
    call('SpeakWord', term).catch(failure);
  };
  $('#copy').onclick = () => call('Copy').then(() => {
    $('#copy').title = t('copied');
    $('#copy').innerHTML = icon('check');
    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      $('#copy').innerHTML = icon('copy');
      $('#copy').title = t('copy');
    }, 1200);
  }).catch(failure);
  if ($('#pin')) $('#pin').onclick = () => call('TogglePin').catch(failure);
  if ($('#close')) $('#close').onclick = () => call('Hide').catch(() => {});
  $('#retry').onclick = () => call('Retry').catch(failure);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') call('Hide'); });
  new ResizeObserver(resize).observe($('#content-body'));
  window.mygo.on('lookup:changed', render);
  render(await call('Read'));
}

function detectPreset(endpoint) {
  const normalized = (endpoint || '').trim().replace(/\/+$/, '').toLowerCase();
  for (const [id, preset] of Object.entries(PROVIDER_PRESETS)) {
    if (normalized === preset.endpoint.toLowerCase() || normalized.startsWith(preset.endpoint.toLowerCase() + '/')) {
      return id;
    }
  }
  return 'custom';
}

function providerDisplayName(endpoint) {
  const preset = detectPreset(endpoint);
  if (PROVIDER_PRESETS[preset]) return PROVIDER_PRESETS[preset].label;
  try {
    return new URL(endpoint).hostname;
  } catch {
    return t('presetCustom');
  }
}

async function initSettings() {
  $('#card').hidden = true;
  $('#settings-page').hidden = false;
  let saved = null;
  const draft = {};
  let editingLanguage = 'en';
  let promptLanguagePinned = false;
  let refreshID = 0;
  let pendingSave = null;
  let latestRevision = -1;
  let latestPreferences = null;

  const promptKey = () => editingLanguage === 'zh' ? 'chinesePrompt' : 'englishPrompt';
  const status = (message, error = false) => {
    $('#save-status').textContent = error ? ui.error(message) : message;
    $('#save-status').classList.toggle('error', error);
  };
  const fields = {
    endpoint: '#endpoint-input',
    model: '#model-input',
    temperature: '#temperature-input',
    language: '#language-input',
    theme: '#theme-input',
    shortcut: '#shortcut-input',
  };

  function edit(key, value) {
    if (!pendingSave && saved && value === saved[key]) delete draft[key];
    else draft[key] = value;
  }

  function syncVisualControls(current, preferences) {
    const activeTheme = current.theme || 'system';
    applyTheme(activeTheme);
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      const choice = btn.dataset.themeChoice;
      const active = choice === activeTheme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
      const iconHost = btn.querySelector('.seg-icon');
      if (iconHost) {
        const map = { system: active ? 'desktopFill' : 'desktop', light: active ? 'sunFill' : 'sun', dark: active ? 'moonFill' : 'moon' };
        iconHost.innerHTML = icon(map[choice] || 'desktop');
      }
    });

    const activePreset = detectPreset(current.endpoint);
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      const active = btn.dataset.preset === activePreset;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    const hasKey = preferences.hasKey && current.endpoint === saved.endpoint;
    const pill = $('#provider-status-pill');
    const pillText = $('#provider-status-text');
    if (pill && pillText) {
      pill.classList.toggle('unconfigured', !hasKey);
      const label = providerDisplayName(current.endpoint);
      pillText.textContent = hasKey ? `${label} · ${t('statusActive')}` : `${label} · ${t('statusNeedsKey')}`;
    }

    const permBadge = $('#permission-badge');
    if (permBadge) {
      permBadge.innerHTML = icon(preferences.screenRecording ? 'shieldCheckFill' : 'shieldCheck');
    }

    document.querySelectorAll('[data-prompt-lang]').forEach((btn) => {
      const active = btn.dataset.promptLang === editingLanguage;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function display(preferences) {
    const revision = preferences.revision ?? 0;
    if (revision < latestRevision) return;
    latestRevision = revision;
    latestPreferences = preferences;
    $('#app-version').textContent = preferences.version || 'dev';
    saved = { theme: 'system', ...preferences.settings };
    if (!pendingSave) for (const key of Object.keys(draft)) if (draft[key] === saved[key]) delete draft[key];
    const current = { ...saved, ...draft };
    ui.setLanguage(current.language);
    for (const [key, selector] of Object.entries(fields)) {
      const el = $(selector);
      if (el) el.value = current[key];
    }
    $('#auto-pronounce-input').checked = Boolean(current.autoPronounce);
    if (!promptLanguagePinned) editingLanguage = current.language;
    $('#prompt-input').value = current[promptKey()];
    const hasKey = preferences.hasKey && current.endpoint === saved.endpoint;
    $('#key-input').placeholder = t(hasKey ? 'keySaved' : 'keyAdd');
    $('#key-note').textContent = t(hasKey ? 'keySavedNote' : 'keyMissingNote');
    $('#permission-note').textContent = t(preferences.screenRecording ? 'screenAllowed' : 'screenMissing');
    $('#permission-button').textContent = t(preferences.screenRecording ? 'screenOpen' : 'screenAllow');
    syncVisualControls(current, preferences);
  }

  async function refresh() {
    const id = ++refreshID;
    const preferences = await call('Preferences');
    if (id === refreshID) display(preferences);
  }

  for (const [key, selector] of Object.entries(fields)) {
    const el = $(selector);
    if (!el) continue;
    el.oninput = () => {
      edit(key, key === 'temperature' ? Number(el.value) : el.value.trim());
      if (latestPreferences) syncVisualControls({ ...saved, ...draft }, latestPreferences);
    };
  }

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.onclick = () => {
      const presetKey = btn.dataset.preset;
      const preset = PROVIDER_PRESETS[presetKey];
      if (preset) {
        $('#endpoint-input').value = preset.endpoint;
        edit('endpoint', preset.endpoint);
        $('#model-input').value = preset.model;
        edit('model', preset.model);
      } else {
        const adv = $('#advanced-details');
        if (adv) adv.open = true;
        $('#endpoint-input').focus();
      }
      if (latestPreferences) display(latestPreferences);
    };
  });

  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.onclick = () => {
      const choice = btn.dataset.themeChoice;
      $('#theme-input').value = choice;
      edit('theme', choice);
      if (latestPreferences) syncVisualControls({ ...saved, ...draft }, latestPreferences);
    };
  });

  document.querySelectorAll('[data-prompt-lang]').forEach((btn) => {
    btn.onclick = () => {
      edit(promptKey(), $('#prompt-input').value);
      editingLanguage = btn.dataset.promptLang === 'zh' ? 'zh' : 'en';
      promptLanguagePinned = true;
      $('#prompt-input').value = ({ ...saved, ...draft })[promptKey()];
      if (latestPreferences) syncVisualControls({ ...saved, ...draft }, latestPreferences);
    };
  });

  $('#auto-pronounce-input').onchange = () => edit('autoPronounce', $('#auto-pronounce-input').checked);
  $('#prompt-input').oninput = () => edit(promptKey(), $('#prompt-input').value);
  $('#language-input').onchange = () => {
    edit(promptKey(), $('#prompt-input').value);
    edit('language', $('#language-input').value);
    editingLanguage = $('#language-input').value;
    promptLanguagePinned = false;
    $('#prompt-input').value = ({ ...saved, ...draft })[promptKey()];
    if (latestPreferences) display(latestPreferences);
  };
  $('#permission-button').onclick = async () => {
    try { await call('RequestScreenRecording'); await call('OpenScreenSettings'); $('#permission-note').textContent = t('screenReopen'); }
    catch (error) { status(error.message || String(error), true); }
  };
  $('#reset-prompt').onclick = async () => {
    const language = editingLanguage;
    const value = await call('DefaultPrompt', language);
    edit(language === 'zh' ? 'chinesePrompt' : 'englishPrompt', value);
    if (editingLanguage === language) $('#prompt-input').value = value;
    status(t('resetDone'));
  };
  $('#settings-form').onsubmit = async (event) => {
    event.preventDefault();
    edit(promptKey(), $('#prompt-input').value);
    for (const [key, selector] of Object.entries(fields)) {
      const el = $(selector);
      if (el) edit(key, key === 'temperature' ? Number(el.value) : el.value.trim());
    }
    edit('autoPronounce', $('#auto-pronounce-input').checked);
    const submitted = { ...draft };
    const apiKey = $('#key-input').value;
    const button = event.submitter;
    button.disabled = true;
    status(t('saving'));
    pendingSave = submitted;
    ++refreshID;
    try {
      const preferences = await call('Save', submitted, apiKey);
      ++refreshID;
      for (const key of Object.keys(submitted)) if (draft[key] === submitted[key]) delete draft[key];
      if ($('#key-input').value === apiKey) $('#key-input').value = '';
      display(preferences);
      status(t(preferences.hasKey ? 'saved' : 'savedNoKey'));
    } catch (error) { status(error.message || String(error), true); }
    finally {
      ++refreshID;
      pendingSave = null;
      if (latestPreferences) display(latestPreferences);
      button.disabled = false;
    }
  };
  window.mygo.on('preferences:refresh', () => refresh().catch((error) => status(error.message || String(error), true)));
  await refresh();
}

if (new URLSearchParams(location.search).get('view') === 'settings') initSettings().catch((error) => { $('#save-status').textContent = ui.error(error); });
else initCard().catch(failure);
