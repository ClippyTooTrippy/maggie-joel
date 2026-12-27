(() => {
  const $ = id => document.getElementById(id);
  let ex, ctx, img, timer, loading = false;
  const cv = $('screen');
  function frame(ptr) {
    const src = new Uint8Array(memory.buffer, ptr, img.data.length), d = img.data;
    for (let i = 0; i < d.length; i += 4) { d[i] = src[i + 2]; d[i + 1] = src[i + 1]; d[i + 2] = src[i]; d[i + 3] = 255; }
    ctx.putImageData(img, 0, 0);
  }
  const none = () => {};
  const memory = new WebAssembly.Memory({ initial: 108 });
  const CODE = { ESCAPE: 27, ENTER: 13, LEFTARROW: 172, UPARROW: 173, RIGHTARROW: 174, DOWNARROW: 175, STRAFE_L: 44, STRAFE_R: 46, USE: 32, FIRE: 157 };
  cv.width = 640; cv.height = 400; ctx = cv.getContext('2d'); img = ctx.createImageData(640, 400);
  const imports = { env: { memory }, js: { js_console_log: none, js_stdout: none, js_stderr: none, js_draw_screen: frame, js_milliseconds_since_start: () => performance.now() } };
  const run = () => { if (ex && !timer) timer = setInterval(ex.doom_loop_step, 1000 / 35); };
  const stop = () => { clearInterval(timer); timer = null; };
  async function start() {
    const bytes = Uint8Array.from(atob(window.DOOM), c => c.charCodeAt(0));
    ex = (await WebAssembly.instantiate(bytes, imports)).instance.exports;
    ex.main(); if (!$('doom').hidden) run();
  }
  window.doomTab = open => {
    if (!open) return stop();
    if (ex) return run();
    if (loading) return;
    loading = true;
    const s = document.createElement('script'); s.src = 'doom-data.js'; s.onload = start; document.body.append(s);
  };
  document.querySelectorAll('[data-k]').forEach(b => {
    const k = CODE[b.dataset.k];
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); if (ex) ex.add_browser_event(0, k); };
    b.onpointerup = b.onpointercancel = () => { if (ex) ex.add_browser_event(1, k); };
  });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : !$('doom').hidden && run());
})();
