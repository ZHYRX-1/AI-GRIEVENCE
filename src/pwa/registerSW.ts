import { registerSW } from 'virtual:pwa-register';

export function registerPWA() {
  if ('serviceWorker' in navigator) {
    const updateSW = registerSW({
      onNeedRefresh() {
        if (confirm('New version of AFRO App is available. Reload to update?')) {
          updateSW(true);
        }
      },
      onOfflineReady() {
        console.log('AFRO App is ready for offline use.');
      },
    });
  }
}

