window.__ModuleLoader__.load({
  id: '@local/dsh-workspace-sort-options',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const PKG_NAME = '@local/dsh-workspace-sort-options';
    const NS = 'workspaceSortOptions';
    const PREFS_KEY = 'dsh.plugin.workspace-sort-options.v1';
    const WORKSPACE_VIEW_KEY = 'dsh.workspace.view.v5';
    const API_ENDPOINT = '/api/plugins/workspace-sort/timestamps';
    const UNGROUPED_ORDER = 1000000;
    const FETCH_DEBOUNCE_MS = 250;
    const SVG_NS = 'http://www.w3.org/2000/svg';

    const DEFAULT_PREFS = Object.freeze({ mode: 'default' });
    const DEFAULT_VIEW = Object.freeze({ archivedFilter: 'default', groupBy: 'workspace' });

    const ZH_DICT = {
      'option.lastPrompt': '最后提示',
      'option.lastResponse': '最后响应',
      'config.title': '工作区排序选项',
      'config.modeLabel': '当前工作区排序方式',
      'config.modeDefault': '跟随内置',
      'config.modeLastPrompt': '最后提示',
      'config.modeLastResponse': '最后响应',
      'config.description': '选择“最后提示”或“最后响应”后，每个工作区按当前过滤条件下可见对话中对应时间的最大值降序排列（新的在前）。也可直接在侧边栏“视图选项”菜单的“排序方式”中切换。',
      'config.status.idle': '尚未同步响应时间戳。',
      'config.status.loading': '正在读取会话时间戳…',
      'config.status.ready': '已索引 {sessions} 个会话（提示时间 {prompts} 个，响应时间 {responses} 个）。',
      'config.status.error': '读取响应时间戳失败：{error}。“最后提示”仍可基于本地元数据排序。',
      'config.status.summaryDefault': '当前：跟随内置排序',
      'config.status.summaryPrompt': '当前：最后提示',
      'config.status.summaryResponse': '当前：最后响应',
      'config.status.flatNote': '当前为单列表视图（无工作区分组）；切换回工作区视图后生效。',
      'config.action.refresh': '刷新',
    };

    const EN_DICT = {
      'option.lastPrompt': 'Last prompt',
      'option.lastResponse': 'Last response',
      'config.title': 'Workspace sort options',
      'config.modeLabel': 'Active workspace sort mode',
      'config.modeDefault': 'Built-in',
      'config.modeLastPrompt': 'Last prompt',
      'config.modeLastResponse': 'Last response',
      'config.description': 'Ranks each workspace newest first by the latest user prompt or assistant response timestamp among its currently visible filtered sessions. You can also switch this directly from Order by in the sidebar View options menu.',
      'config.status.idle': 'Response timestamps have not synced yet.',
      'config.status.loading': 'Loading session timestamps…',
      'config.status.ready': 'Indexed {sessions} sessions ({prompts} with prompts, {responses} with responses).',
      'config.status.error': 'Failed to load response timestamps: {error}. Last prompt still uses local metadata.',
      'config.status.summaryDefault': 'Active: built-in order',
      'config.status.summaryPrompt': 'Active: Last prompt',
      'config.status.summaryResponse': 'Active: Last response',
      'config.status.flatNote': 'Flat list view is active (no workspace groups); sorting applies once you switch back to workspace view.',
      'config.action.refresh': 'Refresh',
    };

    // Exact strings from @deepseek-ai/dsh-client-ui-workspace locales.ts across all shipped locales.
    const GROUP_BY_LABELS = new Set([
      '分组方式', 'Group by', 'グループ化', 'Agrupar por',
      'Regrouper par', 'Gruppieren nach', 'Группировать по', 'Agrupar por',
    ]);
    const ORDER_BY_LABELS = new Set([
      '排序方式', 'Order by', '並び順', 'Ordenar por',
      'Commander par', 'Bestellen nach', 'Заказать по', 'Сортировать по', 'Encomendar por',
    ]);
    const FILTER_BY_LABELS = new Set([
      '筛选会话', 'Filter sessions', 'セッションを絞り込む', 'Filtrar sesiones',
      'Filtrer les sessions', 'Sitzungen filtern', 'Фильтровать сеансы', 'Фильтровать сессии', 'Filtrar sessões',
    ]);
    const ORDER_MANUAL_LABELS = new Set([
      '手动排序', 'Manual', '手動', 'manuales',
      'Manuel', 'Handbuch', 'Руководство', 'Вручную', 'Manuais',
    ]);
    const ORDER_UPDATED_LABELS = new Set([
      '最近更新', 'Last updated', '最終更新', 'Última actualización',
      'Dernière mise à jour', 'Zuletzt aktualisiert', 'Последнее обновление', 'Última atualização',
    ]);

    const BASE_CSS = [
      'button[data-wso-suppress-check="true"] > svg:last-child {',
      '  visibility: hidden !important;',
      '}',
      '.wso-menu-check {',
      '  flex: none;',
      '  width: 14px;',
      '  height: 14px;',
      '  color: var(--dsw-alias-label-primary);',
      '}',
      '.wso-menu-glyph {',
      '  width: 14px;',
      '  height: 14px;',
      '  flex: none;',
      '}',
      '.wso-panel {',
      '  border: 0.5px solid var(--dsw-alias-border-l2);',
      '  border-radius: 12px;',
      '  background: var(--dsw-alias-bg-layer-1);',
      '  padding: 12px 16px;',
      '  color: var(--dsw-alias-label-primary);',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '}',
      '.wso-panel-desc {',
      '  font-size: 12px;',
      '  line-height: 18px;',
      '  color: var(--dsw-alias-label-secondary);',
      '}',
      '.wso-modes {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '}',
      '.wso-mode-btn {',
      '  appearance: none;',
      '  border: 0.5px solid var(--dsw-alias-border-l2);',
      '  background: var(--dsw-alias-bg-layer-2);',
      '  color: var(--dsw-alias-label-primary);',
      '  border-radius: 8px;',
      '  padding: 5px 12px;',
      '  font-size: 13px;',
      '  line-height: 20px;',
      '  cursor: pointer;',
      '  transition: border-color 140ms ease, background 140ms ease, color 140ms ease;',
      '}',
      '.wso-mode-btn:hover {',
      '  border-color: var(--dsw-alias-brand-primary);',
      '}',
      '.wso-mode-btn[aria-checked="true"] {',
      '  border-color: var(--dsw-alias-brand-primary);',
      '  background: var(--dsw-alias-brand-primary);',
      '  color: var(--dsw-alias-label-primary-foreground);',
      '}',
      '.wso-mode-btn:focus-visible,',
      '.wso-refresh-btn:focus-visible {',
      '  outline: 2px solid var(--dsw-alias-brand-primary);',
      '  outline-offset: 1px;',
      '}',
      '.wso-footer {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  flex-wrap: wrap;',
      '  border-top: 0.5px solid var(--dsw-alias-border-l1);',
      '  padding-top: 8px;',
      '}',
      '.wso-status {',
      '  font-size: 12px;',
      '  line-height: 18px;',
      '  color: var(--dsw-alias-label-secondary);',
      '}',
      '.wso-status-error {',
      '  color: var(--dsw-alias-state-error-primary);',
      '}',
      '.wso-refresh-btn {',
      '  appearance: none;',
      '  border: 0.5px solid var(--dsw-alias-border-l2);',
      '  background: transparent;',
      '  color: var(--dsw-alias-label-primary);',
      '  border-radius: 6px;',
      '  padding: 4px 10px;',
      '  font-size: 12px;',
      '  line-height: 18px;',
      '  cursor: pointer;',
      '}',
      '.wso-refresh-btn:disabled {',
      '  opacity: 0.5;',
      '  cursor: not-allowed;',
      '}',
    ].join('\n');

    function cssEscape(value) {
      if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
        return CSS.escape(value);
      }
      return String(value).replace(/["\\\n\r\f]/g, '\\$&');
    }

    function normalizeMode(value) {
      if (value === 'lastPrompt' || value === 'lastResponse') return value;
      return 'default';
    }

    function normalizeArchivedFilter(value) {
      return value === 'show' || value === 'only' ? value : 'default';
    }

    function normalizeGroupBy(value) {
      return value === 'workspace-tree' || value === 'flat' ? value : 'workspace';
    }

    function readRawLocalStorage(key) {
      try {
        if (typeof localStorage === 'undefined') return null;
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    }

    function parsePrefs(raw) {
      if (!raw) return DEFAULT_PREFS;
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return DEFAULT_PREFS;
        return { mode: normalizeMode(parsed.mode) };
      } catch {
        return DEFAULT_PREFS;
      }
    }

    function parseWorkspaceView(raw) {
      if (!raw) return DEFAULT_VIEW;
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return DEFAULT_VIEW;
        return {
          archivedFilter: normalizeArchivedFilter(parsed.archivedFilter),
          groupBy: normalizeGroupBy(parsed.groupBy),
        };
      } catch {
        return DEFAULT_VIEW;
      }
    }

    function isValidTimestamp(value) {
      return typeof value === 'number' && Number.isFinite(value) && value >= 0;
    }

    function currentRowSessionId(list) {
      if (!list || !list.byId) return undefined;
      let session = Object.values(list.byId).find((row) => row && row.retainedBy && (row.retainedBy.mainView || 0) > 0);
      const seen = new Set();
      while (
        session &&
        (session.origin === 'subagent' || session.origin === 'side') &&
        session.parentId !== undefined &&
        !seen.has(session.id)
      ) {
        seen.add(session.id);
        const parent = list.byId[session.parentId];
        if (!parent) break;
        session = parent;
      }
      return session ? session.id : undefined;
    }

    function sessionVisible(summary, currentId, archivedSet, archivedFilter) {
      if (!summary) return false;
      if (summary.origin === 'subagent' || summary.origin === 'side') return false;
      if (summary.blank && summary.id !== currentId) return false;
      if (archivedFilter === 'default') return !archivedSet.has(summary.id);
      if (archivedFilter === 'show') return true;
      if (archivedFilter === 'only') return archivedSet.has(summary.id);
      return !archivedSet.has(summary.id);
    }

    function resolveSessionTimestamp(sessionId, mode, list, hostTimestamps) {
      const hostEntry = hostTimestamps && hostTimestamps[sessionId];
      if (mode === 'lastResponse') {
        return hostEntry && isValidTimestamp(hostEntry.lastResponseAt) ? hostEntry.lastResponseAt : null;
      }
      // mode === 'lastPrompt'
      const hostPrompt = hostEntry && isValidTimestamp(hostEntry.lastPromptAt) ? hostEntry.lastPromptAt : null;
      const projFromMap = list && list.projectionsBySession && list.projectionsBySession[sessionId]
        && list.projectionsBySession[sessionId].values
        && list.projectionsBySession[sessionId].values.sessionListMetadata
        ? list.projectionsBySession[sessionId].values.sessionListMetadata.lastPromptAt
        : null;
      const summary = list && list.byId ? list.byId[sessionId] : undefined;
      const projFromSummary = summary && summary.projectionValues && summary.projectionValues.sessionListMetadata
        ? summary.projectionValues.sessionListMetadata.lastPromptAt
        : null;

      let best = hostPrompt;
      if (isValidTimestamp(projFromMap) && (best === null || projFromMap > best)) best = projFromMap;
      if (isValidTimestamp(projFromSummary) && (best === null || projFromSummary > best)) best = projFromSummary;
      return best;
    }

    /**
     * Compute workspace sort order under the active mode and archived filter.
     * Returns { active: boolean, orderedIds: string[], scores: Record<string, number | null> }.
     */
    function computeWorkspaceOrder(input) {
      const {
        mode,
        list,
        workspaces,
        archivedSessionIds,
        workspaceReady,
        viewState,
        hostTimestamps,
      } = input;

      if (mode !== 'lastPrompt' && mode !== 'lastResponse') {
        return { active: false, orderedIds: [], scores: {} };
      }
      if (!viewState || viewState.groupBy === 'flat') {
        return { active: false, orderedIds: [], scores: {} };
      }
      if (!workspaceReady || !list || list.phase !== 'ready' || !list.byId) {
        return { active: false, orderedIds: [], scores: {} };
      }

      const items = Array.isArray(workspaces) ? workspaces : [];
      if (items.length === 0) {
        return { active: false, orderedIds: [], scores: {} };
      }

      const archivedSet = new Set(Array.isArray(archivedSessionIds) ? archivedSessionIds : []);
      const archivedFilter = viewState.archivedFilter || 'default';
      const currentId = currentRowSessionId(list);
      const scores = {};
      const entries = [];

      for (let i = 0; i < items.length; i += 1) {
        const ws = items[i];
        const sessionIds = Array.isArray(ws.sessionIds) ? ws.sessionIds : [];
        let maxTime = null;
        for (let j = 0; j < sessionIds.length; j += 1) {
          const sid = sessionIds[j];
          const summary = list.byId[sid];
          if (!sessionVisible(summary, currentId, archivedSet, archivedFilter)) continue;
          const ts = resolveSessionTimestamp(sid, mode, list, hostTimestamps);
          if (ts !== null && (maxTime === null || ts > maxTime)) {
            maxTime = ts;
          }
        }
        scores[ws.workspaceId] = maxTime;
        entries.push({ id: ws.workspaceId, score: maxTime, index: i });
      }

      entries.sort((a, b) => {
        const aHas = a.score !== null;
        const bHas = b.score !== null;
        if (aHas && bHas && a.score !== b.score) return b.score - a.score;
        if (aHas !== bHas) return aHas ? -1 : 1;
        return a.index - b.index;
      });

      return {
        active: true,
        orderedIds: entries.map((e) => e.id),
        scores,
      };
    }

    function buildSortCss(orderResult) {
      if (!orderResult || !orderResult.active || orderResult.orderedIds.length === 0) {
        return '';
      }

      const rules = [
        [
          '[data-sidebar-list-area] [role="tree"]:has(> div > span > [data-row-key^="workspace:"]),',
          '[data-sidebar-list-area] [role="tree"]:has(> div > [data-row-key^="workspace:"]),',
          '[data-sidebar-list-area] [role="tree"] [role="group"]:has(> div > span > [data-row-key^="workspace:"]),',
          '[data-sidebar-list-area] [role="tree"] [role="group"]:has(> div > [data-row-key^="workspace:"]) {',
          '  display: flex !important;',
          '  flex-direction: column !important;',
          '  gap: 4px !important;',
          '}',
        ].join('\n'),
        [
          '[data-sidebar-list-area] [role="tree"] > div:has(> span > [data-row-key^="workspace:"]),',
          '[data-sidebar-list-area] [role="tree"] > div:has(> [data-row-key^="workspace:"]),',
          '[data-sidebar-list-area] [role="tree"] [role="group"] > div:has(> span > [data-row-key^="workspace:"]),',
          '[data-sidebar-list-area] [role="tree"] [role="group"] > div:has(> [data-row-key^="workspace:"]) {',
          '  margin-top: 0 !important;',
          '}',
        ].join('\n'),
      ];

      for (let i = 0; i < orderResult.orderedIds.length; i += 1) {
        const attrVal = cssEscape('workspace:' + orderResult.orderedIds[i]);
        rules.push([
          '[data-sidebar-list-area] [role="tree"] > div:has(> span > [data-row-key="' + attrVal + '"]),',
          '[data-sidebar-list-area] [role="tree"] > div:has(> [data-row-key="' + attrVal + '"]),',
          '[data-sidebar-list-area] [role="tree"] [role="group"] > div:has(> span > [data-row-key="' + attrVal + '"]),',
          '[data-sidebar-list-area] [role="tree"] [role="group"] > div:has(> [data-row-key="' + attrVal + '"]) {',
          '  order: ' + (i + 1) + ' !important;',
          '}',
        ].join('\n'));
      }

      const ungroupedAttr = cssEscape('workspace:');
      rules.push([
        '[data-sidebar-list-area] [role="tree"] > div:has(> span > [data-row-key="' + ungroupedAttr + '"]),',
        '[data-sidebar-list-area] [role="tree"] > div:has(> [data-row-key="' + ungroupedAttr + '"]) {',
        '  order: ' + UNGROUPED_ORDER + ' !important;',
        '}',
      ].join('\n'));

      return rules.join('\n');
    }

    function resolveMenuLabels(localeId) {
      const id = typeof localeId === 'string' ? localeId.toLowerCase() : '';
      if (id.startsWith('zh')) {
        return {
          lastPrompt: '最后提示',
          lastResponse: '最后响应',
        };
      }
      return {
        lastPrompt: 'Last prompt',
        lastResponse: 'Last response',
      };
    }

    function findViewOptionsMenuParts(menuEl) {
      if (!menuEl || menuEl.getAttribute('role') !== 'menu') return null;
      if (menuEl.getAttribute('data-anchor-align') !== 'end') return null;
      if (menuEl.getAttribute('data-anchor-side') !== 'bottom') return null;

      const labelEls = menuEl.querySelectorAll('[role="presentation"]');
      let hasGroupBy = false;
      let hasOrderBy = false;
      let hasFilterBy = false;
      for (let i = 0; i < labelEls.length; i += 1) {
        const txt = (labelEls[i].textContent || '').trim();
        if (GROUP_BY_LABELS.has(txt)) hasGroupBy = true;
        if (ORDER_BY_LABELS.has(txt)) hasOrderBy = true;
        if (FILTER_BY_LABELS.has(txt)) hasFilterBy = true;
      }
      if (!hasGroupBy || !hasOrderBy || !hasFilterBy) return null;

      const buttons = menuEl.querySelectorAll('button[role="menuitem"]');
      let manualBtn = null;
      let updatedBtn = null;
      for (let i = 0; i < buttons.length; i += 1) {
        const btn = buttons[i];
        if (btn.hasAttribute('data-wso-option')) continue;
        const txt = (btn.textContent || '').trim();
        if (!manualBtn && ORDER_MANUAL_LABELS.has(txt)) manualBtn = btn;
        else if (!updatedBtn && ORDER_UPDATED_LABELS.has(txt)) updatedBtn = btn;
      }
      if (!manualBtn || !updatedBtn) return null;
      return { manualBtn, updatedBtn };
    }

    function createSvgEl(tag, attrs) {
      const el = document.createElementNS(SVG_NS, tag);
      const keys = Object.keys(attrs);
      for (let i = 0; i < keys.length; i += 1) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
      return el;
    }

    function createOptionIcon(option) {
      const svg = createSvgEl('svg', {
        viewBox: '0 0 16 16',
        width: '14',
        height: '14',
        fill: 'none',
        class: 'wso-menu-glyph',
        'aria-hidden': 'true',
      });
      if (option === 'lastPrompt') {
        svg.appendChild(createSvgEl('path', {
          d: 'M2.75 4.25C2.75 3.42 3.42 2.75 4.25 2.75H11.75C12.58 2.75 13.25 3.42 13.25 4.25V9.25C13.25 10.08 12.58 10.75 11.75 10.75H6.5L3.5 13.25V10.75H4.25C3.42 10.75 2.75 10.08 2.75 9.25V4.25Z',
          stroke: 'currentColor',
          'stroke-width': '1.25',
          'stroke-linejoin': 'round',
        }));
        svg.appendChild(createSvgEl('path', {
          d: 'M5.5 6.75H10.5',
          stroke: 'currentColor',
          'stroke-width': '1.25',
          'stroke-linecap': 'round',
        }));
      } else {
        svg.appendChild(createSvgEl('path', {
          d: 'M6.25 3.5L2.75 7L6.25 10.5',
          stroke: 'currentColor',
          'stroke-width': '1.25',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }));
        svg.appendChild(createSvgEl('path', {
          d: 'M3.25 7H9.5C11.57 7 13.25 8.68 13.25 10.75V12.5',
          stroke: 'currentColor',
          'stroke-width': '1.25',
          'stroke-linecap': 'round',
        }));
      }
      return svg;
    }

    function createCheckIcon() {
      const svg = createSvgEl('svg', {
        viewBox: '0 0 16 16',
        width: '14',
        height: '14',
        fill: 'none',
        class: 'wso-menu-check',
        'aria-hidden': 'true',
      });
      svg.appendChild(createSvgEl('path', {
        d: 'M3.5 8.25L6.5 11.25L12.5 4.75',
        stroke: 'currentColor',
        'stroke-width': '1.5',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }));
      return svg;
    }

    function sameShallow(a, b) {
      if (a === b) return true;
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      for (let i = 0; i < keysA.length; i += 1) {
        const k = keysA[i];
        if (a[k] !== b[k]) return false;
      }
      return true;
    }

    function createExternalStore(readSnapshot, writeValue) {
      let current = readSnapshot();
      const listeners = new Set();

      function emitIfChanged() {
        const next = readSnapshot();
        if (sameShallow(current, next)) return;
        current = next;
        for (const listener of listeners) listener();
      }

      return {
        getSnapshot: () => current,
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        sync: emitIfChanged,
        set(next) {
          current = next;
          if (writeValue) writeValue(next);
          for (const listener of listeners) listener();
        },
      };
    }

    function summarizeTimestamps(timestamps) {
      let sessions = 0;
      let prompts = 0;
      let responses = 0;
      if (timestamps && typeof timestamps === 'object') {
        const keys = Object.keys(timestamps);
        sessions = keys.length;
        for (let i = 0; i < keys.length; i += 1) {
          const entry = timestamps[keys[i]];
          if (entry && isValidTimestamp(entry.lastPromptAt)) prompts += 1;
          if (entry && isValidTimestamp(entry.lastResponseAt)) responses += 1;
        }
      }
      return { sessions, prompts, responses };
    }

    function closeOpenMenu(menuEl, triggerBtn) {
      if (typeof document === 'undefined') return;
      const target = menuEl || document;
      if (menuEl && triggerBtn && !menuEl.contains(document.activeElement)) {
        try { triggerBtn.focus({ preventScroll: true }); } catch { /* ignore */ }
      }
      target.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      }));
    }

    return {
      inject: ['slots', 'locale'],
      __test__: {
        computeWorkspaceOrder,
        buildSortCss,
        currentRowSessionId,
        sessionVisible,
        resolveSessionTimestamp,
        resolveMenuLabels,
        findViewOptionsMenuParts,
        parsePrefs,
        parseWorkspaceView,
        summarizeTimestamps,
      },
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, 'zh', ZH_DICT), 'workspace-sort-options: locale zh');
        ctx.effect(() => ctx.locale.register(NS, 'en', EN_DICT), 'workspace-sort-options: locale en');

        const prefsStore = createExternalStore(
          () => parsePrefs(readRawLocalStorage(PREFS_KEY)),
          (next) => {
            try {
              if (typeof localStorage !== 'undefined') {
                localStorage.setItem(PREFS_KEY, JSON.stringify(next));
              }
            } catch {
              // Storage unavailable; keep mode in memory.
            }
          },
        );
        const viewStore = createExternalStore(
          () => parseWorkspaceView(readRawLocalStorage(WORKSPACE_VIEW_KEY)),
        );
        const hostStore = createExternalStore(() => ({
          status: 'idle',
          timestamps: {},
          error: '',
          updatedAt: 0,
        }));

        let activeAbort = null;
        let fetchTimer = null;
        let disposed = false;

        async function refreshTimestampsNow() {
          if (disposed || typeof fetch !== 'function') return;
          if (activeAbort) {
            try { activeAbort.abort(); } catch { /* ignore */ }
          }
          const controller = new AbortController();
          activeAbort = controller;
          const prev = hostStore.getSnapshot();
          hostStore.set({
            status: 'loading',
            timestamps: prev.timestamps,
            error: '',
            updatedAt: prev.updatedAt,
          });
          try {
            const res = await fetch(API_ENDPOINT, {
              method: 'GET',
              credentials: 'same-origin',
              cache: 'no-store',
              signal: controller.signal,
            });
            if (!res.ok) {
              throw new Error('HTTP ' + res.status);
            }
            const data = await res.json();
            if (!data || data.ok !== true || !data.timestamps || typeof data.timestamps !== 'object') {
              throw new Error('Invalid timestamp payload');
            }
            if (disposed || activeAbort !== controller) return;
            hostStore.set({
              status: 'ready',
              timestamps: data.timestamps,
              error: '',
              updatedAt: Date.now(),
            });
          } catch (err) {
            if (disposed || (err && err.name === 'AbortError')) return;
            const current = hostStore.getSnapshot();
            hostStore.set({
              status: 'error',
              timestamps: current.timestamps,
              error: err && err.message ? err.message : String(err),
              updatedAt: current.updatedAt,
            });
          } finally {
            if (activeAbort === controller) activeAbort = null;
          }
        }

        function scheduleRefresh(delayMs = FETCH_DEBOUNCE_MS) {
          if (disposed) return;
          if (fetchTimer !== null) {
            clearTimeout(fetchTimer);
          }
          fetchTimer = setTimeout(() => {
            fetchTimer = null;
            void refreshTimestampsNow();
          }, delayMs);
        }

        let sortStyleEl = null;
        let lastSortCss = '';
        function applySortCss(cssText) {
          if (typeof document === 'undefined' || !document.head) return;
          if (!sortStyleEl) {
            sortStyleEl = document.createElement('style');
            sortStyleEl.setAttribute('data-dsh-plugin', PKG_NAME);
            sortStyleEl.setAttribute('data-role', 'sidebar-sort-rules');
            document.head.appendChild(sortStyleEl);
          }
          if (cssText !== lastSortCss) {
            lastSortCss = cssText;
            sortStyleEl.textContent = cssText;
          }
        }

        ctx.effect(() => {
          if (typeof document === 'undefined' || !document.head) return () => {};
          const baseStyle = document.createElement('style');
          baseStyle.setAttribute('data-dsh-plugin', PKG_NAME);
          baseStyle.setAttribute('data-role', 'base-styles');
          baseStyle.textContent = BASE_CSS;
          document.head.appendChild(baseStyle);
          return () => {
            disposed = true;
            if (fetchTimer !== null) {
              clearTimeout(fetchTimer);
              fetchTimer = null;
            }
            if (activeAbort) {
              try { activeAbort.abort(); } catch { /* ignore */ }
              activeAbort = null;
            }
            baseStyle.remove();
            if (sortStyleEl) {
              sortStyleEl.remove();
              sortStyleEl = null;
              lastSortCss = '';
            }
          };
        }, 'workspace-sort-options: styles');

        // Observe localStorage changes for built-in view state and our own preference.
        ctx.effect(() => {
          if (typeof window === 'undefined') return () => {};
          let active = true;
          const syncAll = () => {
            viewStore.sync();
            prefsStore.sync();
          };
          const onStorage = (event) => {
            if (!active) return;
            if (event.key === null || event.key === WORKSPACE_VIEW_KEY) viewStore.sync();
            if (event.key === null || event.key === PREFS_KEY) prefsStore.sync();
          };
          const onFocus = () => {
            if (!active) return;
            syncAll();
            if (prefsStore.getSnapshot().mode !== 'default') {
              scheduleRefresh(100);
            }
          };
          window.addEventListener('storage', onStorage);
          window.addEventListener('focus', onFocus);

          const restorers = [];
          try {
            if (typeof Storage !== 'undefined') {
              let safeLocalStorage = null;
              try {
                safeLocalStorage = typeof localStorage !== 'undefined' ? localStorage : null;
              } catch {
                safeLocalStorage = null;
              }
              if (typeof Storage.prototype.setItem === 'function') {
                const origSetItem = Storage.prototype.setItem;
                const wrappedSetItem = function (key) {
                  const res = origSetItem.apply(this, arguments);
                  if (active && safeLocalStorage && this === safeLocalStorage) {
                    if (key === WORKSPACE_VIEW_KEY) viewStore.sync();
                    else if (key === PREFS_KEY) prefsStore.sync();
                  }
                  return res;
                };
                Storage.prototype.setItem = wrappedSetItem;
                restorers.push(() => {
                  if (Storage.prototype.setItem === wrappedSetItem) {
                    Storage.prototype.setItem = origSetItem;
                  }
                });
              }
              if (typeof Storage.prototype.removeItem === 'function') {
                const origRemoveItem = Storage.prototype.removeItem;
                const wrappedRemoveItem = function (key) {
                  const res = origRemoveItem.apply(this, arguments);
                  if (active && safeLocalStorage && this === safeLocalStorage) {
                    if (key === WORKSPACE_VIEW_KEY) viewStore.sync();
                    else if (key === PREFS_KEY) prefsStore.sync();
                  }
                  return res;
                };
                Storage.prototype.removeItem = wrappedRemoveItem;
                restorers.push(() => {
                  if (Storage.prototype.removeItem === wrappedRemoveItem) {
                    Storage.prototype.removeItem = origRemoveItem;
                  }
                });
              }
              if (typeof Storage.prototype.clear === 'function') {
                const origClear = Storage.prototype.clear;
                const wrappedClear = function () {
                  const res = origClear.apply(this, arguments);
                  if (active && safeLocalStorage && this === safeLocalStorage) {
                    syncAll();
                  }
                  return res;
                };
                Storage.prototype.clear = wrappedClear;
                restorers.push(() => {
                  if (Storage.prototype.clear === wrappedClear) {
                    Storage.prototype.clear = origClear;
                  }
                });
              }
            }
          } catch {
            // Fall back to storage/focus events if Storage.prototype is non-writable.
          }

          return () => {
            active = false;
            window.removeEventListener('storage', onStorage);
            window.removeEventListener('focus', onFocus);
            for (let i = 0; i < restorers.length; i += 1) restorers[i]();
          };
        }, 'workspace-sort-options: storage sync');

        // Enhance the portaled sidebar View options menu with Last prompt / Last response items.
        ctx.effect(() => {
          if (typeof document === 'undefined' || !document.body) return () => {};
          const boundMenus = new WeakMap();

          function syncMenuState(menuEl) {
            const parts = findViewOptionsMenuParts(menuEl);
            if (!parts) return;
            const { manualBtn, updatedBtn } = parts;
            const mode = prefsStore.getSnapshot().mode;
            const localeSnap = ctx.locale.getLocale();
            const tMenu = ctx.locale.bind(NS);
            const activeLocale = localeSnap && (localeSnap.active || localeSnap.id);
            const fallbackLabels = resolveMenuLabels(activeLocale);
            const labels = {
              lastPrompt: tMenu('option.lastPrompt') || fallbackLabels.lastPrompt,
              lastResponse: tMenu('option.lastResponse') || fallbackLabels.lastResponse,
            };

            const customActive = mode === 'lastPrompt' || mode === 'lastResponse';
            if (customActive) {
              manualBtn.setAttribute('data-wso-suppress-check', 'true');
              updatedBtn.setAttribute('data-wso-suppress-check', 'true');
            } else {
              manualBtn.removeAttribute('data-wso-suppress-check');
              updatedBtn.removeAttribute('data-wso-suppress-check');
            }

            let state = boundMenus.get(menuEl);
            if (!state) {
              const onBuiltInOrderClick = (event) => {
                const target = event.target;
                if (!(target instanceof Element)) return;
                const btn = target.closest('button[role="menuitem"]');
                if (!btn || btn.hasAttribute('data-wso-option')) return;
                const curParts = findViewOptionsMenuParts(menuEl);
                if (!curParts) return;
                if (btn === curParts.manualBtn || btn === curParts.updatedBtn) {
                  if (prefsStore.getSnapshot().mode !== 'default') {
                    prefsStore.set({ mode: 'default' });
                  }
                }
              };
              menuEl.addEventListener('click', onBuiltInOrderClick, true);
              state = { onBuiltInOrderClick };
              boundMenus.set(menuEl, state);
            }

            const updatedWrap = updatedBtn.parentElement;
            if (!updatedWrap || !updatedWrap.parentElement) return;
            const listParent = updatedWrap.parentElement;
            const iconSpanSample = updatedBtn.querySelector('span:first-of-type');
            const labelSpanSample = updatedBtn.querySelector('span:last-of-type');
            const wrapClass = updatedWrap.className || '';
            const btnClass = updatedBtn.className || '';
            const iconClass = iconSpanSample ? iconSpanSample.className : '';
            const labelClass = labelSpanSample ? labelSpanSample.className : '';

            const options = [
              { id: 'lastPrompt', label: labels.lastPrompt },
              { id: 'lastResponse', label: labels.lastResponse },
            ];

            let anchorAfter = updatedWrap;
            for (let i = 0; i < options.length; i += 1) {
              const opt = options[i];
              let wrap = menuEl.querySelector('[data-wso-item="' + opt.id + '"]');
              let btn;
              let labelSpan;
              if (!wrap) {
                wrap = document.createElement('div');
                wrap.setAttribute('data-wso-item', opt.id);
                wrap.setAttribute('data-dsh-plugin', PKG_NAME);
                wrap.className = wrapClass;

                btn = document.createElement('button');
                btn.type = 'button';
                btn.setAttribute('role', 'menuitem');
                btn.setAttribute('data-wso-option', opt.id);
                btn.className = btnClass;

                const iconSpan = document.createElement('span');
                iconSpan.setAttribute('aria-hidden', 'true');
                iconSpan.className = iconClass;
                iconSpan.appendChild(createOptionIcon(opt.id));

                labelSpan = document.createElement('span');
                labelSpan.className = labelClass;
                labelSpan.setAttribute('data-wso-label', 'true');

                btn.appendChild(iconSpan);
                btn.appendChild(labelSpan);
                btn.addEventListener('click', (event) => {
                  event.preventDefault();
                  prefsStore.set({ mode: opt.id });
                  scheduleRefresh(0);
                  // Let click finish bubbling so Menu.tsx runs stopListClick focus tracking, then close on the next tick.
                  setTimeout(() => { closeOpenMenu(menuEl, btn); }, 0);
                });

                wrap.appendChild(btn);
                if (anchorAfter.nextSibling) {
                  listParent.insertBefore(wrap, anchorAfter.nextSibling);
                } else {
                  listParent.appendChild(wrap);
                }
              } else {
                wrap.className = wrapClass;
                btn = wrap.querySelector('button[data-wso-option="' + opt.id + '"]');
                labelSpan = btn ? btn.querySelector('[data-wso-label="true"]') : null;
                if (btn) btn.className = btnClass;
              }
              if (labelSpan && labelSpan.textContent !== opt.label) {
                labelSpan.textContent = opt.label;
              }
              if (btn) {
                const selected = mode === opt.id;
                btn.setAttribute('data-wso-selected', selected ? 'true' : 'false');
                const existingCheck = btn.querySelector('svg.wso-menu-check');
                if (selected && !existingCheck) {
                  btn.appendChild(createCheckIcon());
                } else if (!selected && existingCheck) {
                  existingCheck.remove();
                }
              }
              anchorAfter = wrap;
            }
          }

          function scanAllMenus() {
            const menus = document.body.querySelectorAll('div[role="menu"]');
            for (let i = 0; i < menus.length; i += 1) {
              syncMenuState(menus[i]);
            }
          }

          const observer = new MutationObserver((mutations) => {
            let shouldScan = false;
            for (let i = 0; i < mutations.length; i += 1) {
              const m = mutations[i];
              if (m.addedNodes && m.addedNodes.length > 0) {
                for (let j = 0; j < m.addedNodes.length; j += 1) {
                  const node = m.addedNodes[j];
                  if (!(node instanceof Element)) continue;
                  if (node.getAttribute('data-dsh-plugin') === PKG_NAME) continue;
                  if (node.getAttribute('role') === 'menu' || node.querySelector('div[role="menu"]')) {
                    shouldScan = true;
                    break;
                  }
                }
              }
              if (shouldScan) break;
            }
            if (shouldScan) scanAllMenus();
          });

          observer.observe(document.body, { childList: true, subtree: true });
          const unsubPrefs = prefsStore.subscribe(scanAllMenus);
          const unsubLocale = ctx.locale.subscribe(scanAllMenus);
          scanAllMenus();

          return () => {
            observer.disconnect();
            unsubPrefs();
            unsubLocale();
            const injected = document.body.querySelectorAll('[data-dsh-plugin="' + PKG_NAME + '"]');
            for (let i = 0; i < injected.length; i += 1) injected[i].remove();
            const suppressed = document.body.querySelectorAll('[data-wso-suppress-check="true"]');
            for (let i = 0; i < suppressed.length; i += 1) suppressed[i].removeAttribute('data-wso-suppress-check');
          };
        }, 'workspace-sort-options: view options menu');

        function SidebarSortObserver(props) {
          const prefs = React.useSyncExternalStore(prefsStore.subscribe, prefsStore.getSnapshot, prefsStore.getSnapshot);
          const viewState = React.useSyncExternalStore(viewStore.subscribe, viewStore.getSnapshot, viewStore.getSnapshot);
          const hostState = React.useSyncExternalStore(hostStore.subscribe, hostStore.getSnapshot, hostStore.getSnapshot);

          const list = props.useSessions((s) => s);
          const workspaces = props.useWorkspaces((s) => s.items);
          const archivedSessionIds = props.useWorkspaces((s) => s.archivedSessionIds);
          const workspacePhase = props.useWorkspaces((s) => s.phase);
          const workspaceStreamState = props.useWorkspaces((s) => s.state);
          const workspaceReady = workspacePhase === 'ready' && workspaceStreamState !== 'loading';

          const listSignature = React.useMemo(() => {
            if (!list || !list.byId) return '';
            const ids = Array.isArray(list.ids) ? list.ids : Object.keys(list.byId);
            const parts = [];
            for (let i = 0; i < ids.length; i += 1) {
              const s = list.byId[ids[i]];
              if (!s) continue;
              parts.push(s.id + ':' + (s.updatedAt || 0) + ':' + (s.running ? '1' : '0'));
            }
            return parts.join('|');
          }, [list]);

          React.useEffect(() => {
            if (!workspaceReady || !list || list.phase !== 'ready' || prefs.mode === 'default') return;
            scheduleRefresh(150);
          }, [workspaceReady, list && list.phase, listSignature, prefs.mode]);

          const orderResult = React.useMemo(() => computeWorkspaceOrder({
            mode: prefs.mode,
            list,
            workspaces,
            archivedSessionIds,
            workspaceReady,
            viewState,
            hostTimestamps: hostState.timestamps,
          }), [prefs.mode, list, workspaces, archivedSessionIds, workspaceReady, viewState, hostState.timestamps]);

          const cssText = React.useMemo(() => buildSortCss(orderResult), [orderResult]);

          React.useEffect(() => {
            applySortCss(cssText);
          }, [cssText]);

          return null;
        }

        function ConfigPanel(props) {
          const prefs = React.useSyncExternalStore(prefsStore.subscribe, prefsStore.getSnapshot, prefsStore.getSnapshot);
          const viewState = React.useSyncExternalStore(viewStore.subscribe, viewStore.getSnapshot, viewStore.getSnapshot);
          const hostState = React.useSyncExternalStore(hostStore.subscribe, hostStore.getSnapshot, hostStore.getSnapshot);
          const [, setLocaleTick] = React.useState(0);

          React.useEffect(() => ctx.locale.subscribe(() => {
            setLocaleTick((n) => n + 1);
          }), []);

          const t = React.useMemo(() => ctx.locale.bind(NS), [ctx.locale]);

          if (props && props.view === 'summary') {
            const key = prefs.mode === 'lastPrompt'
              ? 'config.status.summaryPrompt'
              : prefs.mode === 'lastResponse'
                ? 'config.status.summaryResponse'
                : 'config.status.summaryDefault';
            return h('span', null, t(key));
          }

          const counts = summarizeTimestamps(hostState.timestamps);
          let statusText;
          if (viewState.groupBy === 'flat' && prefs.mode !== 'default') {
            statusText = t('config.status.flatNote');
          } else if (hostState.status === 'loading') {
            statusText = t('config.status.loading');
          } else if (hostState.status === 'error') {
            statusText = t('config.status.error', { error: hostState.error });
          } else if (hostState.status === 'ready') {
            statusText = t('config.status.ready', {
              sessions: counts.sessions,
              prompts: counts.prompts,
              responses: counts.responses,
            });
          } else {
            statusText = t('config.status.idle');
          }

          const modeChoices = [
            { id: 'default', label: t('config.modeDefault') },
            { id: 'lastPrompt', label: t('config.modeLastPrompt') },
            { id: 'lastResponse', label: t('config.modeLastResponse') },
          ];

          return h('div', { className: 'wso-panel', role: 'region', 'aria-label': t('config.title') },
            h('div', { className: 'wso-panel-desc' }, t('config.description')),
            h('div', { className: 'wso-modes', role: 'radiogroup', 'aria-label': t('config.modeLabel') },
              modeChoices.map((choice, idx) => h('button', {
                key: choice.id,
                type: 'button',
                role: 'radio',
                className: 'wso-mode-btn',
                'aria-checked': prefs.mode === choice.id ? 'true' : 'false',
                onClick: () => {
                  prefsStore.set({ mode: choice.id });
                  if (choice.id !== 'default') scheduleRefresh(0);
                },
                onKeyDown: (event) => {
                  if (event.key !== 'ArrowRight' && event.key !== 'ArrowDown' && event.key !== 'ArrowLeft' && event.key !== 'ArrowUp') return;
                  event.preventDefault();
                  const dir = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
                  const next = modeChoices[(idx + dir + modeChoices.length) % modeChoices.length];
                  prefsStore.set({ mode: next.id });
                  if (next.id !== 'default') scheduleRefresh(0);
                  const parent = event.currentTarget.parentElement;
                  if (parent) {
                    const buttons = parent.querySelectorAll('button[role="radio"]');
                    const nextBtn = buttons[(idx + dir + modeChoices.length) % modeChoices.length];
                    if (nextBtn) nextBtn.focus();
                  }
                },
              }, choice.label)),
            ),
            h('div', { className: 'wso-footer' },
              h('div', {
                className: 'wso-status' + (hostState.status === 'error' ? ' wso-status-error' : ''),
                role: 'status',
                'aria-live': 'polite',
              }, statusText),
              h('button', {
                type: 'button',
                className: 'wso-refresh-btn',
                disabled: hostState.status === 'loading',
                onClick: () => { void refreshTimestampsNow(); },
              }, t('config.action.refresh')),
            ),
          );
        }

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'workspace-sort-options.observer',
          order: 105,
        }, SidebarSortObserver));

        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config',
          key: PKG_NAME,
          locale: NS,
        }, ConfigPanel));
      },
    };
  },
});
