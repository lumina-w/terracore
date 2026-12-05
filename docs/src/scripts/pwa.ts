import {
  formatBytes,
  MEDIA_HASH_HEADER,
  type OfflineAsset,
  type OfflineManifest,
} from '@utils/pwa';
import { MANIFEST_URL, MEDIA_CACHE_NAME } from '@utils/sw-template';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const CONCURRENCY = 4;

const modal = document.getElementById('offline-modal');
const triggers = Array.from(document.querySelectorAll<HTMLElement>('[data-offline-trigger]'));

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let waitingWorker: ServiceWorker | null = null;
let cachedManifest: OfflineManifest | null = null;
let activeAbort: AbortController | null = null;

function isStandalone(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true;
}

function isIosSafari(): boolean {
  const ua = navigator.userAgent;
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  return isIos && isSafari;
}

function setTriggerState(state: 'idle' | 'ready' | 'update'): void {
  triggers.forEach((btn) => {
    btn.dataset.offlineState = state;
  });
}

async function fetchManifest(): Promise<OfflineManifest | null> {
  try {
    const res = await fetch(MANIFEST_URL, { cache: 'no-cache' });
    if (!res.ok) return null;
    const data = (await res.json()) as OfflineManifest;
    if (!data || !Array.isArray(data.media)) return null;
    cachedManifest = data;
    return data;
  } catch {
    return cachedManifest;
  }
}

async function getCachedMediaHashes(): Promise<Map<string, string | null>> {
  const result = new Map<string, string | null>();
  if (!('caches' in window)) return result;
  try {
    const cache = await caches.open(MEDIA_CACHE_NAME);
    const keys = await cache.keys();
    await Promise.all(
      keys.map(async (req) => {
        const res = await cache.match(req);
        result.set(new URL(req.url).pathname, res?.headers.get(MEDIA_HASH_HEADER) ?? null);
      }),
    );
  } catch {
    // Cache Storage unavailable.
  }
  return result;
}

function isAssetUpToDate(item: OfflineAsset, cachedHashes: Map<string, string | null>): boolean {
  if (!cachedHashes.has(item.url)) return false;
  if (!item.hash) return true;
  return cachedHashes.get(item.url) === item.hash;
}

async function stampResponse(res: Response, hash: string): Promise<Response> {
  const headers = new Headers(res.headers);
  if (hash) headers.set(MEDIA_HASH_HEADER, hash);
  const body = await res.arrayBuffer();
  return new Response(body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

async function requestPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage?.persist) {
      await navigator.storage.persist();
    }
  } catch {
    // Non-fatal: browser decides storage persistence.
  }
}

function initOfflineModal(): void {
  if (!modal) return;

  const dialog = modal.querySelector<HTMLElement>('[data-om-dialog]');
  const closeBtn = modal.querySelector<HTMLButtonElement>('[data-om-close]');
  const networkPill = modal.querySelector<HTMLElement>('[data-om-network-pill]');
  const networkLabel = modal.querySelector<HTMLElement>('[data-om-network-label]');
  const storageLabel = modal.querySelector<HTMLElement>('[data-om-storage-label]');
  const updateBox = modal.querySelector<HTMLElement>('[data-om-update]');
  const updateBtn = modal.querySelector<HTMLButtonElement>('[data-om-update-btn]');
  const coreStatus = modal.querySelector<HTMLElement>('[data-om-core-status]');
  const coreBadge = modal.querySelector<HTMLElement>('[data-om-core-badge]');
  const mediaStatus = modal.querySelector<HTMLElement>('[data-om-media-status]');
  const mediaBadge = modal.querySelector<HTMLElement>('[data-om-media-badge]');
  const progressWrap = modal.querySelector<HTMLElement>('[data-om-progress-wrap]');
  const progressBar = modal.querySelector<HTMLElement>('[data-om-progressbar]');
  const progressFill = modal.querySelector<HTMLElement>('[data-om-progress-fill]');
  const progressText = modal.querySelector<HTMLElement>('[data-om-progress-text]');
  const progressPct = modal.querySelector<HTMLElement>('[data-om-progress-pct]');
  const errorBox = modal.querySelector<HTMLElement>('[data-om-error]');
  const downloadBtn = modal.querySelector<HTMLButtonElement>('[data-om-download-btn]');
  const downloadLabel = modal.querySelector<HTMLElement>('[data-om-download-label]');
  const cancelBtn = modal.querySelector<HTMLButtonElement>('[data-om-cancel-btn]');
  const clearBtn = modal.querySelector<HTMLButtonElement>('[data-om-clear-btn]');
  const installActions = modal.querySelector<HTMLElement>('[data-om-install-actions]');
  const installBtn = modal.querySelector<HTMLButtonElement>('[data-om-install-btn]');
  const iosHint = modal.querySelector<HTMLElement>('[data-om-ios-hint]');
  const installedNote = modal.querySelector<HTMLElement>('[data-om-installed]');

  const showError = (msg: string | null) => {
    if (!errorBox) return;
    if (!msg) {
      errorBox.hidden = true;
      errorBox.textContent = '';
    } else {
      errorBox.hidden = false;
      errorBox.textContent = msg;
    }
  };

  const renderNetwork = () => {
    const online = navigator.onLine;
    if (networkPill) networkPill.dataset.offline = online ? 'false' : 'true';
    if (networkLabel) networkLabel.textContent = online ? 'Con conexión' : 'Sin conexión';
  };

  const renderInstallSection = () => {
    const installed = isStandalone();
    if (installedNote) installedNote.hidden = !installed;
    if (installActions) installActions.hidden = installed || !deferredInstallPrompt;
    if (iosHint) iosHint.hidden = installed || Boolean(deferredInstallPrompt) || !isIosSafari();
  };

  const renderUpdateBanner = () => {
    if (updateBox) updateBox.hidden = !waitingWorker;
    if (waitingWorker) setTriggerState('update');
  };

  const refreshStatus = async () => {
    renderNetwork();
    renderInstallSection();
    renderUpdateBanner();

    const swSupported = 'serviceWorker' in navigator && 'caches' in window;
    if (!swSupported) {
      if (coreBadge) coreBadge.textContent = 'No compatible';
      if (mediaStatus)
        mediaStatus.textContent = 'Tu navegador no permite guardar contenido sin conexión.';
      if (downloadBtn) downloadBtn.disabled = true;
      return;
    }

    const manifest = await fetchManifest();
    if (!manifest) {
      if (storageLabel) storageLabel.textContent = 'Disponible al publicar la guía';
      if (mediaStatus)
        mediaStatus.textContent = 'Modo desarrollo o sin manifiesto offline todavía.';
      if (downloadBtn) downloadBtn.disabled = true;
      return;
    }

    const cachedHashes = await getCachedMediaHashes();
    let cachedCount = 0;
    let cachedBytes = 0;
    for (const item of manifest.media) {
      if (isAssetUpToDate(item, cachedHashes)) {
        cachedCount += 1;
        cachedBytes += item.size;
      }
    }

    const totalMedia = manifest.media.length;
    const allSaved = totalMedia > 0 && cachedCount === totalMedia;

    if (storageLabel) {
      storageLabel.textContent = `Tamaño total: ${formatBytes(manifest.totalBytes)}`;
    }
    if (coreStatus) {
      coreStatus.textContent = `${manifest.coreCount} páginas y recursos base (${formatBytes(manifest.coreBytes)}).`;
    }
    if (coreBadge) {
      coreBadge.textContent = navigator.serviceWorker.controller ? 'Listo' : 'Preparando';
      coreBadge.dataset.tone = navigator.serviceWorker.controller ? 'success' : 'brand';
    }

    if (allSaved) {
      if (mediaStatus) {
        mediaStatus.textContent = `Todo guardado en tu dispositivo (${totalMedia} archivos, ${formatBytes(manifest.mediaBytes)}).`;
      }
      if (mediaBadge) {
        mediaBadge.textContent = 'Completo';
        mediaBadge.dataset.tone = 'success';
      }
      if (downloadBtn) {
        downloadBtn.hidden = true;
      }
      if (clearBtn) {
        clearBtn.hidden = false;
      }
      if (!waitingWorker) setTriggerState('ready');
    } else {
      if (mediaStatus) {
        mediaStatus.textContent =
          cachedCount > 0
            ? `${cachedCount} de ${totalMedia} archivos guardados (${formatBytes(cachedBytes)} de ${formatBytes(manifest.mediaBytes)}).`
            : `${totalMedia} archivos (${formatBytes(manifest.mediaBytes)}) listos para descargar.`;
      }
      if (mediaBadge) {
        mediaBadge.textContent = cachedCount > 0 ? 'Parcial' : 'Pendiente';
        mediaBadge.dataset.tone = cachedCount > 0 ? 'brand' : '';
      }
      if (downloadBtn) {
        downloadBtn.hidden = false;
        downloadBtn.disabled = !navigator.onLine;
      }
      if (downloadLabel) {
        const remainingBytes = Math.max(0, manifest.mediaBytes - cachedBytes);
        downloadLabel.textContent =
          cachedCount > 0
            ? `Completar descarga (${formatBytes(remainingBytes)})`
            : `Descargar todo sin conexión (${formatBytes(manifest.mediaBytes)})`;
      }
      if (clearBtn) {
        clearBtn.hidden = cachedCount === 0;
      }
      if (!waitingWorker) setTriggerState('idle');
    }
  };

  const openModal = () => {
    showError(null);
    modal.hidden = false;
    void refreshStatus();
    closeBtn?.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
  };

  triggers.forEach((btn) => btn.addEventListener('click', openModal));
  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal && dialog && !dialog.contains(event.target as Node)) {
      closeModal();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });

  downloadBtn?.addEventListener('click', async () => {
    if (activeAbort) return;
    showError(null);

    if (!navigator.onLine) {
      showError('Necesitas conexión a internet para descargar los medios.');
      return;
    }

    const manifest = await fetchManifest();
    if (!manifest) {
      showError('No se pudo cargar la lista de archivos sin conexión.');
      return;
    }

    await requestPersistentStorage();

    const cachedHashes = await getCachedMediaHashes();
    const pending = manifest.media.filter((item) => !isAssetUpToDate(item, cachedHashes));
    const alreadyBytes = manifest.media
      .filter((item) => isAssetUpToDate(item, cachedHashes))
      .reduce((sum, item) => sum + item.size, 0);

    const totalBytes = Math.max(1, manifest.mediaBytes);
    let downloadedBytes = alreadyBytes;
    let completedCount = manifest.media.length - pending.length;
    let failedCount = 0;

    const controller = new AbortController();
    activeAbort = controller;

    if (downloadBtn) downloadBtn.disabled = true;
    if (cancelBtn) cancelBtn.hidden = false;
    if (clearBtn) clearBtn.hidden = true;
    if (progressWrap) progressWrap.hidden = false;

    const updateProgress = () => {
      const pct = Math.min(100, Math.round((downloadedBytes / totalBytes) * 100));
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressBar) progressBar.setAttribute('aria-valuenow', String(pct));
      if (progressPct) progressPct.textContent = `${pct}%`;
      if (progressText) {
        progressText.textContent = `Descargando ${completedCount} de ${manifest.media.length} (${formatBytes(downloadedBytes)} / ${formatBytes(manifest.mediaBytes)})`;
      }
    };

    updateProgress();

    try {
      const cache = await caches.open(MEDIA_CACHE_NAME);
      let cursor = 0;

      const worker = async () => {
        while (cursor < pending.length) {
          if (controller.signal.aborted) return;
          const item = pending[cursor];
          cursor += 1;
          try {
            const res = await fetch(item.url, { signal: controller.signal, cache: 'reload' });
            if (res.ok && res.status === 200) {
              const stamped = await stampResponse(res, item.hash);
              await cache.put(item.url, stamped);
              downloadedBytes += item.size;
              completedCount += 1;
            } else {
              failedCount += 1;
            }
          } catch (err) {
            if (controller.signal.aborted) return;
            failedCount += 1;
            void err;
          }
          updateProgress();
        }
      };

      const workers = Array.from({ length: Math.min(CONCURRENCY, pending.length) }, () => worker());
      await Promise.all(workers);

      if (controller.signal.aborted) {
        showError('Descarga cancelada. Lo descargado hasta ahora quedó guardado.');
      } else if (failedCount > 0) {
        showError(
          `No se pudieron guardar ${failedCount} archivos. Verifica tu conexión e inténtalo de nuevo.`,
        );
      }
    } finally {
      activeAbort = null;
      if (downloadBtn) downloadBtn.disabled = false;
      if (cancelBtn) cancelBtn.hidden = true;
      if (progressWrap) progressWrap.hidden = true;
      await refreshStatus();
    }
  });

  cancelBtn?.addEventListener('click', () => {
    activeAbort?.abort();
  });

  clearBtn?.addEventListener('click', async () => {
    showError(null);
    try {
      await caches.delete(MEDIA_CACHE_NAME);
    } catch {
      showError('No se pudo liberar la caché en este navegador.');
    }
    await refreshStatus();
  });

  installBtn?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      deferredInstallPrompt = null;
    }
    renderInstallSection();
  });

  updateBtn?.addEventListener('click', () => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  });

  window.addEventListener('online', () => {
    renderNetwork();
    void refreshStatus();
  });
  window.addEventListener('offline', () => {
    renderNetwork();
    void refreshStatus();
  });
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event as BeforeInstallPromptEvent;
    renderInstallSection();
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    renderInstallSection();
  });

  // Register Service Worker and wire update detection.
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });

        const trackWaiting = (worker: ServiceWorker | null) => {
          if (!worker) return;
          waitingWorker = worker;
          renderUpdateBanner();
        };

        if (reg.waiting) {
          trackWaiting(reg.waiting);
        }

        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              trackWaiting(installing);
            }
          });
        });

        // Reload only when an update replaces a running worker; the first install
        // claiming this page must not reload a visitor mid-read.
        const hadController = navigator.serviceWorker.controller !== null;
        let reloaded = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (reloaded || !hadController) return;
          reloaded = true;
          window.location.reload();
        });

        await refreshStatus();
      } catch {
        // Registration can fail on non-HTTPS dev origins; degrade gracefully.
      }
    });
  }
}

initOfflineModal();
