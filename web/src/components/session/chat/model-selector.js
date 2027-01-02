import { t } from '../../../shared/i18n.js';
import { createRedrawAfterPress } from './redraw-after-press.js';
import {
  detectCurrentModel,
  findModel,
  groupModelsByProvider,
  isScopedModel,
  modelDisplayLabel,
} from '../../../session/chat/chat-selectors.js';

export function renderModelList(
  models,
  { filter = '', selectedModel = null, escapeHtml = String } = {},
) {
  const byProvider = groupModelsByProvider(models, filter);
  const providers = Object.keys(byProvider).sort();
  if (providers.length === 0) return '<div class="model-empty">No models match</div>';

  let html = '';
  providers.forEach((provider) => {
    html += `<div class="model-provider">${escapeHtml(provider)}</div>`;
    byProvider[provider].forEach((model) => {
      const id = model.id || model.modelId || '';
      const name = model.name || id;
      const scoped = isScopedModel(model) ? '<span class="model-scope-badge">scoped</span>' : '';
      const active =
        selectedModel &&
        selectedModel.provider === provider &&
        (selectedModel.id === id || selectedModel.modelId === id)
          ? ' selected'
          : '';
      html += `<button type="button" class="model-item${active}" data-provider="${escapeHtml(provider)}" data-model-id="${escapeHtml(id)}">${escapeHtml(name)}${scoped}</button>`;
    });
  });
  return html;
}

export function setupModelSelector({
  documentImpl = document,
  sessionId,
  getEntries = () => [],
  chatApi,
  escapeHtml = String,
  setModelLabel = () => {},
  setChatStatus = () => {},
  setKnownModelLabel = () => {},
  getKnownModelLabel = () => '',
  setCurrentModelForThinking = () => {},
  setWorkerModelUpdate = () => {},
} = {}) {
  let allModels = [];
  let selectedModel = null;

  function setSelected(model) {
    selectedModel = model;
    setCurrentModelForThinking(model || null);
  }

  const popup = documentImpl.getElementById('pi-chat-model-popup');
  const popupSearch = documentImpl.getElementById('pi-chat-model-search');
  const popupList = documentImpl.getElementById('pi-chat-model-list');
  const modelLabelBtn = documentImpl.getElementById('pi-chat-model-label');
  const refreshBtn = documentImpl.getElementById('pi-chat-model-refresh');

  // Always show the label button so the user can open the model picker.
  // Server may have hidden it when no model was detected at page load.
  if (modelLabelBtn) modelLabelBtn.style.display = '';

  function renderPopupList(filter) {
    if (!popupList) return;
    popupList.innerHTML = renderModelList(allModels, { filter, selectedModel, escapeHtml });
    popupList.dataset.activeIndex = '-1';
  }

  function openPopup() {
    if (!popup) return;
    popup.style.display = 'flex';
    if (popupSearch) {
      popupSearch.value = '';
      popupSearch.focus();
    }
    renderPopupList('');
  }

  function closePopup(focusTextarea = false) {
    if (popup) popup.style.display = 'none';
    if (focusTextarea) {
      const textarea = documentImpl.getElementById('pi-chat-message');
      if (textarea) textarea.focus();
    }
  }

  const onDocumentClick = (e) => {
    if (popup && popup.style.display !== 'none') {
      if (!popup.contains(e.target) && e.target !== modelLabelBtn) closePopup();
    }
  };
  documentImpl.addEventListener('click', onDocumentClick);

  const api = {
    open: openPopup,
    close: closePopup,
    dispose: () => {
      redrawAfterPress?.dispose();
      documentImpl.removeEventListener('click', onDocumentClick);
    },
  };

  // Attach click handlers immediately so the button is responsive
  // even before the model list finishes loading.
  modelLabelBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (popup && popup.style.display !== 'none') closePopup();
    else openPopup();
  });

  popupSearch?.addEventListener('input', () => renderPopupList(popupSearch.value));
  popupSearch?.addEventListener('keydown', (e) => {
    const items = popupList ? popupList.querySelectorAll('.model-item') : [];
    let popupActive = parseInt((popupList && popupList.dataset.activeIndex) || '-1', 10);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      popupActive = Math.min(popupActive + 1, items.length - 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      popupActive = Math.max(popupActive - 1, 0);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (popupActive >= 0 && items[popupActive]) items[popupActive].click();
      return;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closePopup();
      modelLabelBtn?.focus();
      return;
    }
    if (popupList) popupList.dataset.activeIndex = popupActive;
    items.forEach((item, i) => item.classList.toggle('active', i === popupActive));
    items[popupActive]?.scrollIntoView?.({ block: 'nearest' });
  });

  popupList?.addEventListener('click', async (e) => {
    const item = e.target.closest('.model-item');
    if (!item) return;
    const provider = item.dataset.provider;
    const modelId = item.dataset.modelId;
    if (!provider || !modelId) return;
    closePopup(true);
    try {
      const setRes = await chatApi.setModel(sessionId, { provider, modelId });
      const setData = await setRes.json();
      if (!setRes.ok) throw new Error(setData.error || 'set model failed');
      const model = findModel(allModels, provider, modelId);
      setSelected(model || { provider, id: modelId, name: modelId });
      const newLabel = modelDisplayLabel(model || { provider, id: modelId, name: modelId });
      setKnownModelLabel(newLabel);
      setModelLabel(newLabel);
    } catch (err) {
      setChatStatus(err.message || String(err), 'error');
    }
  });

  // After the listener above, which makes the choice.
  const redrawAfterPress = popupList && createRedrawAfterPress(popupList, { documentImpl });

  function updateToggleFromStatus(provider, modelId) {
    if (!provider || !modelId) return;
    const model = findModel(allModels, provider, modelId);
    if (model) setSelected(model);
  }

  // Fetch the model list and redraw the popup. refresh=true asks pi again
  // instead of the server's cached list (the popup's refresh button).
  function loadModels({ refresh = false } = {}) {
    return chatApi
      .listModels(refresh ? { refresh: true } : undefined)
      .then((res) => {
        if (!res.ok) {
          return res.json().then((data) => {
            throw new Error(data.error);
          });
        }
        return res.json();
      })
      .then((data) => {
        if (!data.models || data.models.length === 0) {
          allModels = [];
          if (popupList) {
            popupList.innerHTML = '<div class="model-empty"><span></span><br><small></small></div>';
            popupList.querySelector('span').textContent = t('composer.noModels');
            popupList.querySelector('small').textContent = t('composer.noModelsHint');
          }
          return;
        }
        allModels = data.models;
        redrawAfterPress?.redraw(() => {
          if (popup && popup.style.display !== 'none') {
            renderPopupList(popupSearch ? popupSearch.value : '');
          }
        });
        setWorkerModelUpdate(updateToggleFromStatus);
        const detected = detectCurrentModel(getEntries());
        if (detected.modelId) {
          const model = findModel(allModels, detected.provider, detected.modelId);
          if (model) {
            setSelected(model);
            const detectedLabel = modelDisplayLabel(model);
            if (detectedLabel && !getKnownModelLabel()) {
              setKnownModelLabel(detectedLabel);
              setModelLabel(detectedLabel);
            }
          }
        }
      })
      .catch((err) => {
        // Model list fetch failed; button still works (shows empty list).
        if (popupList) {
          popupList.innerHTML =
            '<div class="model-empty">Failed to load models<br><small></small></div>';
          popupList.querySelector('small').textContent = err.message;
        }
      });
  }

  refreshBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (refreshBtn.disabled) return;
    refreshBtn.disabled = true;
    refreshBtn.classList.add('loading');
    loadModels({ refresh: true }).finally(() => {
      refreshBtn.disabled = false;
      refreshBtn.classList.remove('loading');
      popupSearch?.focus();
    });
  });

  // Load the model list asynchronously; the button is already wired.
  // Fire-and-forget: the popup opens immediately (Ctrl+L) and renders
  // available models as they load.
  loadModels();

  return api;
}
