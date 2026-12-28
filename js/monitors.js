/* 常模 / NORM — 监控画面：场景图 + 观测后处理 + 异常几何覆盖层（离屏帧缓存） */
NORM.Monitors = (function () {
  const D = NORM.DATA;
  const W = 960, H = 540;
  const AMBER = '#c8a44a', INK = '#c4d2c6';

  const imgCache = {}, viewIndex = {};
  D.VIEWS.forEach(v => { viewIndex[v.id] = v; });
  const view = id => viewIndex[id];
  function img (src) {
    if (!src) return null;
    if (!imgCache[src]) { const im = new Image(); im.src = src; imgCache[src] = im; }
    return imgCache[src];
  }
  function preload (cb) {
    const list = Array.from(new Set(
      D.VIEWS.map(v => v.img).filter(Boolean)
        .concat(Object.keys(D.ANOMALIES).map(k => D.ANOMALIES[k].scene.img))
    ));
    let n = 0;
    const done = () => { if (++n === list.length) { clearCache(); cb(); } };
    list.forEach(src => {
      const im = img(src);
      if (im.complete) done();
      else { im.onload = done; im.onerror = done; }
    });
  }

  function rng (seed) {
    let x = seed >>> 0 || 1;
    return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
  }
  function seedOf (viewId, frame, shift) {
    let h = 2166136261; const s = viewId + ':' + frame + ':' + shift;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function text (c, t, x, y, size, col, align) {
    c.font = size + 'px "Noto Sans Mono","DejaVu Sans Mono",monospace';
    c.fillStyle = col || INK; c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
    c.fillText(t, x, y);
  }

  function drawScene (c, viewId, alpha) {
    const v = view(viewId), im = img(v ? v.img : null);
    if (!im || !im.complete || !im.naturalWidth) return;
    c.save(); c.globalAlpha = alpha === undefined ? 1 : alpha;
    c.drawImage(im, 0, 0, W, H); c.restore();
    if (v && v.tint) { c.save(); c.globalAlpha = .34; c.fillStyle = v.tint; c.fillRect(0,0,W,H); c.restore(); }
  }

  /* 当前异常是否正在该视角该帧显形 */
  function showsAnomaly (anom, viewId, frame) {
    return !!anom && anom.view === viewId && frame === anom.frame;
  }

  function post (c, viewId, frame, shift, small) {
    const rand = rng(seedOf(viewId, frame, shift));
    c.fillStyle = 'rgba(0,0,0,0.09)';
    for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
    const count = small ? 200 : 720;
    for (let i = 0; i < count; i++) {
      const x = rand()*W, y = rand()*H, v = rand();
      c.fillStyle = v > .5 ? 'rgba(190,210,190,0.045)' : 'rgba(0,0,0,0.11)';
      c.fillRect(x, y, v > .97 ? 2 : 1, 1);
    }
    c.strokeStyle = 'rgba(140,175,150,0.035)'; c.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      c.beginPath(); c.moveTo(0,i*108); c.quadraticCurveTo(480,i*108+(i-2.5)*10,W,i*108); c.stroke();
    }
    const g = c.createRadialGradient(480,270,160,480,270,640);
    g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,0.62)');
    c.fillStyle = g; c.fillRect(0,0,W,H);
    c.fillStyle = 'rgba(4,8,6,0.55)'; c.fillRect(0,H-36,250,28);
    text(c, '班次 '+String(shift).padStart(2,'0')+' / '+viewId+' / 帧 '+String(frame).padStart(2,'0'), 14, H-16, 14, INK);
  }

  /* 一帧完整底图（不含框选）：相同输入只绘制一次，LRU 淘汰 */
  const frameCache = new Map();
  const CACHE_MAX = 32;
  function frameKey (viewId, frame, shift, overlay, anomId, show, small) {
    return [viewId,frame,shift,overlay?1:0,anomId||'-',show?1:0,small?1:0].join('|');
  }
  function baseFrame (viewId, frame, shift, overlay, anom, show, small) {
    const key = frameKey(viewId, frame, shift, overlay, anom ? anom.id : null, show, small);
    const hit = frameCache.get(key);
    if (hit) { frameCache.delete(key); frameCache.set(key, hit); return hit; }
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const c = off.getContext('2d');
    c.fillStyle = '#0b1210'; c.fillRect(0,0,W,H);
    drawScene(c, viewId);
    if (overlay) {
      const prev = frame === 1 ? D.TOTAL_FRAMES : frame-1;
      c.fillStyle = 'rgba(6,12,9,0.45)'; c.fillRect(0,0,W,H);
      drawScene(c, viewId, .32);
      text(c, '叠影 / 帧 '+String(prev).padStart(2,'0'), 18, 34, 13, AMBER);
      if (show && anom.id === 'A-01') {
        const vals=[2,5,8,1,7,4], xs=[235,335,432,552,668,757];
        for (let i=0;i<6;i++) {
          const x=xs[i], y=300+(i%2)*18;
          c.fillStyle='rgba(8,14,10,0.86)'; c.fillRect(x-34,y,68,26);
          c.strokeStyle=AMBER; c.lineWidth=1; c.strokeRect(x-34,y,68,26);
          text(c, String(i+1).padStart(2,'0')+'>'+vals[i], x, y+18, 14, AMBER, 'center');
        }
      }
    }
    if (show) NORM.Overlay.canvas(c, anom.scene.overlay);
    post(c, viewId, frame, shift, small);
    if (show) { c.fillStyle = AMBER; c.fillRect(W-30,16,12,12); }
    // 仅当该视角底图确实已解码时才缓存，避免把加载中的空白帧固化
    const v = view(viewId), im = img(v ? v.img : null);
    if (!im || (im.complete && im.naturalWidth > 0)) {
      frameCache.set(key, off);
      if (frameCache.size > CACHE_MAX) frameCache.delete(frameCache.keys().next().value);
    }
    return off;
  }

  function paint (canvas, viewId, frame, opts) {
    opts = opts || {};
    const c = canvas.getContext('2d');
    const shift = opts.shift || NORM.State.cur().shift;
    const anom = opts.anom || null;
    const show = !opts.noAnomaly && showsAnomaly(anom, viewId, frame);
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,canvas.width,canvas.height);
    const v = view(viewId);
    if (!v || !D.viewOnline(v, shift)) {
      c.fillStyle = '#050807'; c.fillRect(0,0,canvas.width,canvas.height);
      c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      text(c,'无信号 / 待授权',480,280,20,'#4a5e52','center');
      return;
    }
    const small = canvas.width < 400;
    c.drawImage(baseFrame(viewId, frame, shift, opts.overlay, anom, show, small),
      0, 0, canvas.width, canvas.height);
    if (opts.mark) {
      const m = opts.mark;
      c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      c.strokeStyle = AMBER; c.lineWidth = 2; c.setLineDash([7,5]);
      c.strokeRect(m.x1*W, m.y1*H, (m.x2-m.x1)*W, (m.y2-m.y1)*H);
      c.setLineDash([]);
      c.fillStyle = 'rgba(200,164,74,0.10)';
      c.fillRect(m.x1*W, m.y1*H, (m.x2-m.x1)*W, (m.y2-m.y1)*H);
    }
  }

  function clearCache () { frameCache.clear(); }

  function checkMark (mark, anom) {
    if (!mark || !anom) return false;
    const b = anom.markBox;
    const cx=(mark.x1+mark.x2)/2, cy=(mark.y1+mark.y2)/2;
    const inside = cx>=b[0] && cx<=b[2] && cy>=b[1] && cy<=b[3];
    const area=(mark.x2-mark.x1)*(mark.y2-mark.y1);
    const ref=(b[2]-b[0])*(b[3]-b[1]);
    return inside && area <= ref*3.2 && area >= ref*0.06;
  }

  return { paint, clearCache, cacheSize:()=>frameCache.size,
    checkMark, preload, showsAnomaly, view, W, H };
})();
