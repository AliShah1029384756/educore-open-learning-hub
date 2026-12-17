(() => {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(error => {
            console.warn('EduCore offline support could not be registered:', error);
        });
    }, { once: true });
})();