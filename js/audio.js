/* 常模 / NORM — WebAudio 程序化音效，零音频文件 */
NORM.Audio = (function () {
  let ctx = null, hum = null, noiseGain = null, noiseBuf = null;

  function makeNoise () {
    const len = ctx.sampleRate * 2;
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.4;
    return b;
  }

  function start () {
    if (ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      noiseBuf = makeNoise();

      const src = ctx.createBufferSource();
      src.buffer = noiseBuf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
      noiseGain = ctx.createGain(); noiseGain.gain.value = 0.014;
      src.connect(lp).connect(noiseGain).connect(ctx.destination); src.start();

      hum = ctx.createOscillator(); hum.type = 'sine'; hum.frequency.value = 54;
      const hg = ctx.createGain(); hg.gain.value = 0.009;
      hum.connect(hg).connect(ctx.destination); hum.start();
    } catch (e) { ctx = null; }
  }

  function burst (freq, dur, vol, type) {
    if (!ctx) return;
    try {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = type || 'bandpass';
      f.frequency.value = freq; f.Q.value = 1.2;
      const g = ctx.createGain();
      const t = ctx.currentTime;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f).connect(g).connect(ctx.destination);
      s.start(t); s.stop(t + dur + 0.02);
    } catch (e) {}
  }

  function tick ()  { burst(2400, 0.022, 0.09); }
  function click () { burst(1300, 0.045, 0.07); }
  function alertTone () { burst(420, 0.09, 0.05, 'lowpass'); }
  function print () {
    burst(900, 0.05, 0.05);
    setTimeout(() => burst(1500, 0.03, 0.04), 90);
    setTimeout(() => burst(700, 0.07, 0.045), 175);
  }
  function dive () {
    if (!ctx) return;
    try {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth';
      const t = ctx.currentTime;
      o.frequency.setValueAtTime(110, t);
      o.frequency.exponentialRampToValueAtTime(38, t + 1.3);
      g.gain.setValueAtTime(0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1.35);
    } catch (e) {}
  }
  function tension (n) {
    if (!noiseGain || !ctx) return;
    try { noiseGain.gain.setTargetAtTime(0.014 + Math.min(n, 6) * 0.006, ctx.currentTime, 0.4); } catch (e) {}
  }

  return { start, tick, click, print, dive, alertTone, tension };
})();
