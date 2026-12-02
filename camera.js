/* Camera preview only: frames are never uploaded or treated as attendance. */
window.FlashCamera = (() => {
  let stream = null;
  let request = 0;
  let pending = false;
  function message(text) {
    const status = document.getElementById('st');
    if (status) status.textContent = text;
  }
  function stop() {
    request++;
    pending = false;
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    const video = document.querySelector('#vf video');
    if (video) { video.srcObject = null; video.remove(); }
    const frame = document.getElementById('vf');
    if (frame) frame.classList.remove('camera-active');
    const button = document.getElementById('scanbtn');
    if (button) { button.disabled = false; button.textContent = 'Start camera'; }
  }
  async function start(facingMode) {
    if (stream || pending) { stop(); message('Camera stopped. No attendance was recorded.'); return; }
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      message('Camera access requires localhost or HTTPS and a supported browser.'); return;
    }
    if (!document.getElementById('vf') || !document.getElementById('scanbtn')) return;
    pending = true;
    const token = ++request;
    const button = document.getElementById('scanbtn');
    button.textContent = 'Cancel camera request';
    message('Allow camera access in your browser to show the preview.');
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 } } });
      if (token !== request || !document.getElementById('vf')) { media.getTracks().forEach(track => track.stop()); return; }
      stream = media;
      pending = false;
      const video = document.createElement('video');
      video.autoplay = true; video.muted = true; video.playsInline = true;
      video.setAttribute('aria-label', 'Live camera preview');
      document.getElementById('vf').appendChild(video);
      video.srcObject = media;
      await video.play();
      if (token !== request) return;
      document.getElementById('vf').classList.add('camera-active');
      button.textContent = 'Stop camera';
      message('Camera live · Prototype preview only. QR / ID validation and attendance recording are not enabled.');
      media.getVideoTracks().forEach(track => track.addEventListener('ended', () => {
        if (stream === media) { stop(); message('Camera disconnected. Reconnect it and try again.'); }
      }));
    } catch (error) {
      if (token !== request) return;
      stop();
      const errors = {
        NotAllowedError: 'Camera permission denied. Allow camera access in your browser site settings, then try again.',
        NotFoundError: 'No camera found. Connect a webcam or use a device with a camera.',
        NotReadableError: 'Camera is unavailable or in use by another application. Close it there and try again.',
        OverconstrainedError: 'The camera does not support these settings. Try another camera or browser.'
      };
      message(errors[error.name] || 'Unable to start the camera. Check your device and browser settings, then try again.');
    }
  }
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stop(); message('Camera paused. Select Start camera to resume.'); }
  });
  return { start, stop };
})();
