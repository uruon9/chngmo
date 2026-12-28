/* 常模 / NORM — 异常报告 / 复核台 / 档案库 */
NORM.Reports = (function () {
  const D = NORM.DATA, S = NORM.State;

  function esc (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, m =>
      ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[m]);
  }
  function pad (n) { return String(n).padStart(2,'0'); }

  function fillSelects () {
    const $ = id => document.getElementById(id);
    function opts (el, arr, emptyLabel) {
      el.innerHTML = '';
      if (emptyLabel !== undefined) {
        const o=document.createElement('option'); o.value=''; o.textContent=emptyLabel; el.appendChild(o);
      }
      arr.forEach(v => { const o=document.createElement('option'); o.value=v; o.textContent=v; el.appendChild(o); });
    }
    opts($('f-view'), D.VIEWS.filter(v => D.viewOnline(v, S.cur().shift)).map(v => v.id+' / '+v.name));
    opts($('f-frame'), Array.from({length:D.TOTAL_FRAMES},(_,i)=>pad(i+1)));
    opts($('f-cat'), D.CATEGORIES);
    opts($('f-obj'), D.OBJECTS);
    opts($('f-disp'), D.DISPOSALS);
    opts($('f-attach'), Array.from({length:D.TOTAL_FRAMES},(_,i)=>pad(i+1)), '— 无 —');
    const anom = S.active();
    $('f-view').value = (anom ? anom.view : 'C-01') + ' / ' +
      (D.VIEWS.filter(v => v.id === (anom ? anom.view : 'C-01'))[0] || {name:''}).name;
    $('f-frame').value = '01';
    $('f-cat').value = '增溢'; $('f-obj').value = '陈设'; $('f-disp').value = '封存';
  }

  function readForm () {
    const $ = id => document.getElementById(id).value;
    return { view:$('f-view').split(' / ')[0], frame:$('f-frame'),
      category:$('f-cat'), object:$('f-obj'), disposal:$('f-disp'), attach:$('f-attach') };
  }

  /* 复核台不报错、不提示：只统计不符处并划去一个数字 */
  function validate (report, mark, anom) {
    const c = anom.correct;
    const keys = ['view','frame','category','object','disposal','attach'];
    const errors = [];
    keys.forEach(k => { if (report[k] !== c[k]) errors.push(k); });
    if (!NORM.Monitors.checkMark(mark, anom)) errors.push('mark');
    const strikeDigit = errors.indexOf('frame') >= 0 ? parseInt(report.frame,10)%10 : 4;
    const residue = [];
    if (report.object !== c.object) residue.push({ kind:'object-text', value:report.object, anomaly:anom.id });
    if (report.object === '人员' && report.object !== c.object)
      residue.push({ kind:'person', value:'前任制服 / 不说话', anomaly:anom.id });
    return { errors, misruling:errors.length>0, strikeDigit, residue,
      verdict:errors.length ? '按报告固化' : '定位有效' };
  }

  function buildRecord (report, mark, result, anom) {
    const s = S.cur();
    return { no:'F-'+pad(s.reports.length+1), shift:s.shift, anomaly:anom.id,
      report, mark, strikeDigit:result.strikeDigit, errors:result.errors.length, verdict:result.verdict };
  }

  function renderReview (rec) {
    const el = document.getElementById('review-paper');
    if (!rec) { el.innerHTML = '<div class="paper-empty">暂无回执</div>'; return; }
    const r = rec.report;
    el.innerHTML =
      '<h4>复核台 · 回执</h4>' +
      '<div class="pl"><span>报告 '+esc(rec.no)+' / 异常 '+esc(rec.anomaly)+'</span><span>班次 '+pad(rec.shift)+'</span></div>' +
      '<div class="pl"><span>定位 '+esc(r.view)+' / 帧 '+esc(r.frame)+'</span><span>'+esc(r.category)+'</span></div>' +
      '<div class="pl"><span>对象 '+esc(r.object)+'</span><span>处置 '+esc(r.disposal)+'</span></div>' +
      '<div class="pl"><span>附件帧</span><span>'+(r.attach || '—')+'</span></div>' +
      '<div class="pl"><span>槽位校验不符</span><span>'+rec.errors+' 处 / 已划去 <span class="strike">'+rec.strikeDigit+'</span></span></div>' +
      '<div class="pl"><span>参数更新</span><span>'+esc(rec.verdict)+'</span></div>' +
      '<div class="pl"><span>视差通道</span><span>已开启</span></div>' +
      '<span class="stamp">常模维持局 · 复核台</span>';
  }

  function renderHandbook () {
    const anom = S.active();
    const rel = anom ? anom.scene.rules : [];
    document.getElementById('handbook-list').innerHTML = D.HANDBOOK.map(h =>
      '<div class="hb-item'+(rel.indexOf(h.no)>=0?' rel':'')+'"><span class="no">'+h.no+'</span><span>'+esc(h.text)+'</span></div>'
    ).join('');
    const tip = document.getElementById('hb-tip');
    if (tip) tip.textContent = rel.length ? '当前异常相关条号：'+rel.join(' / ') : '';
  }

  /* 复核台划去之数字，按班次/报告升序 → A-03 的 7 位序列 */
  function strikeSequence () {
    const seq = S.cur().reports.map(r => String(r.strikeDigit)).join('');
    return (seq + '4444444').slice(0, 7);
  }

  function renderArchive (onOpen) {
    const s = S.cur();
    const list = document.getElementById('archive-list');
    const detail = document.getElementById('archive-detail');
    if (!s.reports.length) {
      list.innerHTML = '<div class="arc-empty">历史帧档案：暂无已结案画面。<br>已提交报告 0 份。<br>规程 3.7：固化画面不保证与原始画面一致。</div>';
      detail.innerHTML = ''; return;
    }
    list.innerHTML = s.reports.map((r,i) =>
      '<div class="arc-item" data-i="'+i+'"><span>'+esc(r.no)+' / 班次 '+pad(r.shift)+' / '+esc(r.anomaly || '—')+'</span><span class="arc-tag">'+esc(r.verdict)+'</span></div>'
    ).join('');
    list.querySelectorAll('.arc-item').forEach(el => {
      el.onclick = function () {
        const r = s.reports[+el.dataset.i], f = r.report;
        detail.innerHTML =
          '<h4>'+esc(r.no)+' 全文</h4>' +
          '<div>视角 <b>'+esc(f.view)+'</b>　帧 <b>'+esc(f.frame)+'</b>　异常 '+esc(r.anomaly||'—')+'</div>' +
          '<div>类别 '+esc(f.category)+'　对象 '+esc(f.object)+'</div>' +
          '<div>处置 '+esc(f.disposal)+'　附件 '+(f.attach||'—')+'</div>' +
          '<div>复核批注：不符 '+r.errors+' 处；划去 <span class="strike">'+r.strikeDigit+'</span></div>' +
          '<div>规程 4.2：序列取自复核台划去之数字，按班次升序 → '+strikeSequence()+'</div>';
        NORM.Audio.click();
        if (onOpen) onOpen(r);
      };
    });
  }

  return { fillSelects, readForm, validate, buildRecord, renderReview,
    renderHandbook, renderArchive, strikeSequence, esc, pad };
})();
