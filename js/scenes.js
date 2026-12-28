/* 常模 / NORM — 现场：场景图 / 隐藏热点 / 线索组合 / 回显屏 / 校准盘 */
NORM.Scenes = (function () {
  const D=NORM.DATA, S=NORM.State, R=NORM.Reports, M=NORM.Monitors;
  const $ = id => document.getElementById(id);

  function cfg () { const a=S.active(); return a?a.scene:null; }

  function clueText (id) {
    const c=D.CLUES[id];
    if (!c) return null;
    const s=S.cur();
    if (id==='reportFrame') {
      const last=s.reports[s.reports.length-1];
      const f=last?last.report.frame:'—';
      const at=last&&last.report.attach?' / 附件帧 '+last.report.attach:'';
      return { id:c.id, title:c.title, rule:c.rule,
        text:'现场留存的报告副本：异常对应报告之帧号 '+f+at+'。取其个位为校准盘末位。' };
    }
    if (id==='clock') {
      const a=S.active(), f=a?a.frame:7;
      return { id:c.id, title:c.title, rule:c.rule,
        text:'指针停在 00:'+D.pad2(f)+':13。首位 00，帧 '+D.pad2(f)+'，秒 13。' };
    }
    if (id==='strip') return { id:c.id, title:c.title, rule:c.rule,
      text:'顶部灯槽共 24 段，对应每班次 24 帧。首段常亮，班次 '+D.pad2(s.shift)+'。' };
    if (id==='batch'||id==='vatBatch') return { id:c.id, title:c.title, rule:c.rule,
      text:'复核台历次划去之数字，按班次升序：'+R.strikeSequence()+'。规程 4.2：观测员无权划去。' };
    return c;
  }

  /* ---------- 热区 ---------- */
  function renderHotspots () {
    const s=S.cur(), c=cfg();
    const layer=$('hotspot-layer');
    if (!c) { layer.innerHTML=''; return; }
    const list=c.hotspots.slice();
    if (s.misrulings>0) list.push({ clue:'watermark', x:24, y:16, w:14, h:10, label:'复核水印', tag:'批注' });
    if (s.residues.some(r=>r.kind==='person'))
      list.push({ clue:'residuePerson', x:2, y:34, w:9, h:24, label:'前任制服', tag:'条目' });
    layer.innerHTML=list.map(h=>{
      const done=S.hasClue(h.clue);
      return '<div class="hotspot '+(done?'done':'')+'" data-clue="'+h.clue+'" '+
        'style="left:'+h.x+'%;top:'+h.y+'%;width:'+h.w+'%;height:'+h.h+'%">'+
        '<span class="hs-c c1"></span><span class="hs-c c2"></span><span class="hs-c c3"></span><span class="hs-c c4"></span>'+
        '<span class="hs-tag">'+(done?'✓ ':'')+h.tag+'</span>'+
        '<span class="hs-name">'+h.label+'</span></div>';
    }).join('');
  }

  function renderOverlay () {
    const s=S.cur(), c=cfg();
    $('scene-overlay').innerHTML=(c&&!s.scene.sealed)?NORM.Overlay.svg(c.overlay):'';
  }

  function showCard (clueId) {
    const c=clueText(clueId);
    if (!c) return;
    const card=$('clue-card');
    card.innerHTML=
      '<div class="cc-head"><span>'+c.id+'</span><span>规程 '+c.rule+'</span></div>'+
      '<div class="cc-title">'+R.esc(c.title)+'</div>'+
      '<div class="cc-body">'+R.esc(c.text)+'</div>'+
      '<div class="cc-foot">'+(S.hasClue(clueId)?'已登记':'点击登记')+'</div>';
    card.classList.remove('hidden'); card.dataset.clue=clueId;
    $('scene-side').scrollTop=0;
    card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
  }

  /* ---------- 现场回显屏（规程 8.1，不离开现场） ---------- */
  let echoFrame=1, echoOverlay=false;
  function openEcho () {
    const c=cfg(), mon=c&&c.monitor;
    if (!mon) return;
    echoFrame=mon.frame===1?2:mon.frame-1;
    echoOverlay=false;
    $('echo-title').textContent='现场回显屏 / '+mon.view+' / '+mon.tag;
    $('echo-panel').classList.remove('hidden');
    paintEcho();
  }
  function closeEcho () { $('echo-panel').classList.add('hidden'); }
  function paintEcho () {
    const c=cfg(), mon=c&&c.monitor;
    if (!mon) return;
    M.paint($('echo-screen'), mon.view, echoFrame,
      { shift:S.cur().shift, overlay:echoOverlay, anom:S.active() });
    $('echo-frame').textContent=D.pad2(echoFrame);
    $('echo-overlay').textContent='叠影比对：'+(echoOverlay?'开':'关');
    $('echo-overlay').classList.toggle('on',echoOverlay);
  }
  function echoRead () {
    const c=cfg(), mon=c&&c.monitor;
    if (!mon) return;
    const ok=echoFrame===mon.frame && (mon.overlay===undefined||echoOverlay===mon.overlay);
    const msg=$('echo-msg');
    if (!ok) { msg.textContent='该帧无读数 / 参见规程 5.6'; NORM.Audio.alertTone(); return; }
    msg.textContent='读数已登记：'+D.CLUES[mon.clue].title;
    S.addClue(mon.clue); S.save(); NORM.Audio.print();
    renderClues(); renderCalib();
  }

  /* ---------- 线索栏与组合 ---------- */
  let selected=[];
  function renderClues () {
    const s=S.cur();
    selected=selected.filter(id=>S.hasClue(id));
    const el=$('clue-list');
    $('clue-count').textContent=s.clues.length;
    if (!s.clues.length) el.innerHTML='<div class="clue-empty">线索栏为空。检视场景中的物件。</div>';
    else {
      el.innerHTML=s.clues.map(id=>{
        const c=clueText(id); if(!c) return '';
        return '<div class="clue '+(selected.indexOf(id)>=0?'sel':'')+'" data-id="'+id+'">'+
          '<span class="cid">'+c.id+' · 规程 '+c.rule+'</span>'+R.esc(c.title)+'</div>';
      }).join('');
      el.querySelectorAll('.clue').forEach(x=>x.onclick=function(){
        const id=x.dataset.id, i=selected.indexOf(id);
        if (i>=0) selected.splice(i,1);
        else { if (selected.length>=3) selected.shift(); selected.push(id); }
        NORM.Audio.click(); renderClues(); updatePairBtn();
      });
    }
    updatePairBtn();
  }
  function updatePairBtn () {
    const btn=$('btn-pair'), n=selected.length;
    btn.disabled=(n!==2&&n!==3);
    btn.textContent=n===2?'对照所选两条线索':n===3?'组合所选三条线索':'选 2~3 条线索做对照 / 组合';
  }
  function combine () {
    const c=cfg();
    if (!c || (selected.length!==2&&selected.length!==3)) return null;
    let rule=null;
    if (selected.length===2) {
      rule=(c.pairings||[]).filter(p=>
        ((p.a===selected[0]&&p.b===selected[1])||(p.a===selected[1]&&p.b===selected[0])) &&
        (!p.need||S.hasClue(p.need))
      )[0]||null;
    } else {
      rule=(c.triples||[]).filter(t=>{
        const set=[t.a,t.b,t.c];
        const same=selected.every(x=>set.indexOf(x)>=0);
        const orderOk=t.ordered?selected[0]===t.a&&selected[1]===t.b&&selected[2]===t.c:true;
        return same&&orderOk;
      })[0]||null;
    }
    if (!rule) {
      $('pair-msg').textContent=selected.length===3
        ? '无可推得之条目 / 顺序敏感者须按规程依次选 / 参见规程 6.3'
        : '无可推得之条目 / 参见规程 3.1';
      NORM.Audio.alertTone(); return null;
    }
    const out=clueText(rule.out);
    $('pair-msg').innerHTML='<b>'+R.esc(out.id)+'</b> '+R.esc(rule.note)+' → '+R.esc(out.title);
    if (S.addClue(rule.out)) NORM.Audio.print();
    selected=[]; renderClues(); renderCalib();
    return rule.out;
  }

  /* ---------- 文本具象化 / 残留物 ---------- */
  function renderManifest () {
    const s=S.cur(), a=S.active();
    const el=$('manifest');
    const last=s.reports.filter(r=>r.anomaly===(a?a.id:'')).slice(-1)[0];
    const obj=last&&last.errors>0?last.report.object:'';
    el.innerHTML=obj
      ? '<div class="mf-line">对象：'+R.esc(obj)+'</div><div class="mf-sub">复核台固化文本 / 非原有陈设</div>'
      : '';
    el.classList.toggle('hidden',!obj);
    $('residue-ghost').classList.toggle('hidden',!s.residues.some(r=>r.kind==='person'));
  }

  function dialReady () {
    const c=cfg(); return c?c.requires.every(id=>S.hasClue(id)):false;
  }

  function renderCalib () {
    const s=S.cur(), c=cfg();
    const stateEl=$('calib-state'), box=$('calib-inputs');
    if (!c) return;
    if (!dialReady()) {
      const got=c.requires.filter(id=>S.hasClue(id)).length;
      stateEl.innerHTML='校准盘未启用。已登记线索 '+got+' / '+c.requires.length+'。<br>参见规程 '+c.rules.join(' / ')+'。';
      box.classList.add('hidden'); return;
    }
    stateEl.innerHTML='校准盘已启用。位数 '+c.dial.digits+'。参见规程 '+c.dial.rule+'。';
    box.classList.remove('hidden');
    const dial=$('dial');
    if (dial.children.length!==c.dial.digits) {
      dial.innerHTML=Array.from({length:c.dial.digits},()=>'<input maxlength="1" inputmode="numeric">').join('');
      dial.querySelectorAll('input').forEach((inp,i,arr)=>{
        inp.addEventListener('input',function(){ inp.value=inp.value.replace(/[^0-9]/g,''); if(inp.value&&i<arr.length-1) arr[i+1].focus(); });
        inp.addEventListener('keydown',function(e){ if(e.key==='Backspace'&&!inp.value&&i>0) arr[i-1].focus(); });
      });
    }
    if (!s.scene.dialPassed&&!s.scene.sealed) {
      dial.querySelectorAll('input').forEach(i=>i.value='');
      $('btn-calib').classList.remove('hidden');
      $('seal-row').classList.add('hidden');
      $('calib-msg').textContent='';
    }
    if (s.scene.dialPassed) {
      $('btn-calib').classList.add('hidden');
      $('calib-msg').textContent='校验通过 / 参数未更新';
      $('seal-row').classList.remove('hidden');
    }
    if (s.scene.sealed) {
      $('seal-row').classList.add('hidden');
      $('calib-msg').textContent=s.done&&S.active()&&S.active().noReceipt?'无回执 / 参数未更新':'已结案 / 锚点参数已更新';
    }
    const f=c.final, inp=$('seal-input'), textLike=(f.type==='text'||f.type==='dismiss');
    inp.maxLength=textLike?12:(f.value.length||4);
    inp.placeholder=textLike?'填入文本':(f.value.length>3?'4.2':'00');
    inp.style.width=textLike?'190px':(f.value.length>3?'72px':'58px');
    inp.inputMode=f.numeric===false||textLike?'text':'numeric';
    document.querySelector('#seal-row .calib-label').textContent=f.label;
    $('btn-seal').textContent=f.type==='dismiss'?'确认忽略':'贴封条 / 填入';
  }

  function renderSceneImage () {
    const s=S.cur(), c=cfg(), a=S.active();
    if (!c) return;
    const im=$('scene-bg'), src=s.scene.sealed?c.normal:c.img;
    if (im.getAttribute('src')!==src) im.setAttribute('src',src);
    $('scene-coord').textContent=(a?a.view:'—')+' / 帧 '+(s.diveFrame||D.pad2(a?a.frame:1));
    $('scene-state').textContent=s.scene.sealed?'锚点已校准 / 常模':'异常已固化 / 待校准';
  }

  function render () {
    $('clue-card').classList.add('hidden');
    $('pair-msg').textContent='';
    closeEcho();
    renderSceneImage(); renderOverlay(); renderHotspots(); renderClues(); renderCalib(); renderManifest();
  }

  function bind (h) {
    $('hotspot-layer').addEventListener('click',function(e){
      const el=e.target.closest('.hotspot'); if(!el) return;
      NORM.Audio.click();
      const id=el.dataset.clue;
      if (id==='echo' && cfg() && cfg().monitor) {
        if (S.addClue('echo')) { NORM.Audio.print(); renderClues(); }
        openEcho(); return;
      }
      showCard(id);
    });
    $('clue-card').onclick=function(){
      const id=this.dataset.clue;
      if (S.addClue(id)) { NORM.Audio.print(); render(); if(h.onClue) h.onClue(id); }
      else renderClues();
      this.classList.add('hidden');
    };
    $('btn-pair').onclick=function(){ const out=combine(); if(out&&h.onPair) h.onPair(out); };
    $('btn-calib').onclick=function(){
      const val=Array.from(document.querySelectorAll('#dial input')).map(i=>i.value).join('');
      if (val===NORM.Puzzles.dialAnswer(S.active())) {
        S.cur().scene.dialPassed=true; S.save(); NORM.Audio.print(); renderCalib();
      } else { $('calib-msg').textContent='校验不符 / 参数未更新'; NORM.Audio.alertTone(); }
    };
    $('btn-seal').onclick=function(){
      const f=cfg().final, val=$('seal-input').value.trim();
      if (val===NORM.Puzzles.finalAnswer(S.active())) {
        S.cur().scene.sealed=true; S.save(); NORM.Audio.print(); render();
        if (h.onSealed) h.onSealed();
      } else {
        $('calib-msg').textContent=(f.type==='text'||f.type==='dismiss'?'文本不符':'编号无效')+' / 参数未更新';
        NORM.Audio.alertTone();
      }
    };
    $('btn-backmonitor').onclick=function(){ if(h.onBackMonitor) h.onBackMonitor(); };
    /* 回显屏控件 */
    $('echo-prev').onclick=()=>{ echoFrame=echoFrame===1?D.TOTAL_FRAMES:echoFrame-1; NORM.Audio.tick(); paintEcho(); };
    $('echo-next').onclick=()=>{ echoFrame=echoFrame===D.TOTAL_FRAMES?1:echoFrame+1; NORM.Audio.tick(); paintEcho(); };
    $('echo-overlay').onclick=()=>{ echoOverlay=!echoOverlay; NORM.Audio.tick(); paintEcho(); };
    $('echo-read').onclick=echoRead;
    $('echo-close').onclick=closeEcho;
  }

  return { render, bind, dialReady, renderClues };
})();
