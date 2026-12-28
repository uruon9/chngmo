/* 常模 / NORM — 状态机与交互绑定 */
(function () {
  const D = NORM.DATA, S = NORM.State, M = NORM.Monitors,
        R = NORM.Reports, SC = NORM.Scenes, P = NORM.Puzzles, A = NORM.Audio;
  const $ = id => document.getElementById(id);
  const TABS = ['report','review','handbook','archive','broadcast'];

  function toast (msg) {
    const box=$('log');
    while (box.children.length>=3) box.firstChild.remove();
    const el=document.createElement('div'); el.className='log-line'; el.textContent=msg;
    box.appendChild(el); setTimeout(()=>el.remove(),3000);
  }
  function pushBroadcast (text, kind) {
    S.broadcast(text, kind);
    renderBroadcasts();
  }
  function renderBroadcasts () {
    const s=S.cur(), el=$('broadcast-list');
    $('bc-count').textContent=s.broadcasts.length;
    if (!s.broadcasts.length) { el.innerHTML='<div class="bc-empty">暂无广播记录。</div>'; return; }
    el.innerHTML=s.broadcasts.slice().reverse().map(b =>
      '<div class="bc-item '+(b.kind==='warn'?'warn':b.kind==='hidden'?'hidden-item':'')+'">'+
      '<span class="bc-shift">'+D.pad2(b.shift)+'</span>'+R.esc(b.text)+'</div>'
    ).join('');
  }
  function setTab (k) {
    document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===k));
    TABS.forEach(t=>$('tab-'+t).classList.toggle('hidden',t!==k));
    if (k==='archive') R.renderArchive(onArchiveOpen);
    if (k==='handbook') R.renderHandbook();
    if (k==='broadcast') renderBroadcasts();
  }

  /* ---------- 缩略锚点网 ---------- */
  function buildThumbs () {
    const s=S.cur(), box=$('thumbs');
    box.innerHTML = D.VIEWS.map(v => {
      const on=D.viewOnline(v,s.shift);
      return '<button class="thumb '+(on?'':'off')+'" data-id="'+v.id+'">'+
      '<canvas width="112" height="63"></canvas>'+
      '<div class="tmeta"><div class="tid">'+v.id+'</div>'+
      '<div class="tname">'+v.name+'</div>'+
      (on?'':'<div class="tstate">待授权</div>')+'</div></button>';
    }).join('');
    box.querySelectorAll('.thumb').forEach(b=>{
      const v=M.view(b.dataset.id);
      M.paint(b.querySelector('canvas'),v.id,1,{shift:s.shift,noAnomaly:true});
      b.onclick=function(){
        if(!D.viewOnline(v,s.shift)){ toast('C-10 / 待授权。规程 1.1：无需确认。'); return; }
        S.cur().view=v.id; S.save(); A.click(); renderMonitor();
      };
    });
  }

  /* ---------- 监控台渲染 ---------- */
  function renderMonitor () {
    const s=S.cur(), anom=S.active();
    const v=M.view(s.view);
    const c10=D.viewOnline(M.view('C-10'),s.shift);
    $('stat-shift').textContent=D.pad2(s.shift);
    $('stat-mis').textContent=s.misrulings;
    $('stat-silent').textContent=s.silentZones;
    $('thumb-count').textContent=D.VIEWS.filter(x=>D.viewOnline(x,s.shift)).length+' / 10 在线';
    document.querySelectorAll('.thumb').forEach(b=>b.classList.toggle('active',b.dataset.id===s.view));

    M.paint($('screen'),s.view,s.frame,{shift:s.shift,overlay:s.overlay,anom:anom});
    $('frame-num').textContent=D.pad2(s.frame);
    $('screen-corner').textContent=v.id+' / '+v.name;
    $('signal-badge').textContent=D.viewOnline(v,s.shift)?'● 信号':'● 无信号';
    $('btn-overlay').textContent='叠影比对：'+(s.overlay?'开':'关');
    $('btn-overlay').classList.toggle('on',s.overlay);
    $('mark-state').textContent=s.mark?'定位：已框选（'+s.view+' / 帧 '+D.pad2(s.frame)+'）':'定位：未框选';
    $('mark-state').classList.toggle('ok',!!s.mark);
    $('col-note').innerHTML=c10?'C-10 / 已授权<br><span>第 7 班次</span>':'C-10 / 待授权<br><span>无需确认</span>';
    $('room-strip-text').innerHTML='中央监控厅 / 零号层<br>在岗灯：亮　　工位：1　　在册：1<br>C-10 / '+(c10?'已授权':'待授权')+'　　规程 1.1：无需确认';

    const spot=P.currentSpot();
    $('btn-read').classList.toggle('hidden',!spot);
    if (spot) $('btn-read').textContent='[ '+spot.label+' ]';

    let hint='规程 2.4：视角帧数固定为 24；异常可仅存于单帧。逐帧巡视，拖拽主屏框选异常区域。';
    if (!anom) hint='第 '+D.pad2(s.shift)+' 班次 / 待授权异常：无。'+(s.terminalDone?'终局回执待签发。':'本轮内容已结案。');
    if (anom && !s.submitted) hint='当前待处理：'+anom.id+' '+anom.title+'。'+anom.brief;
    if (spot) hint+='　可用帧控制栏核验：'+spot.label+'。';
    if (s.mark) hint='规程 3.1：框选区域与槽位共同构成定位；定位无效者按原报告固化。';
    if (s.submitted||s.done) hint='规程 3.7：固化画面不保证与原始画面一致。下潜后检视现场物件，登记线索并对照。';
    $('hint-line').textContent=hint;

    const canDive=!!anom&&s.submitted&&!s.done;
    $('dive-row').classList.toggle('hidden',!canDive);
    if (canDive) $('dive-note').textContent='视差通道已开启 / 出口 '+(anom?anom.view:'C-01')+' 帧 '+(s.diveFrame||D.pad2(anom?anom.frame:1));
    $('btn-submit').disabled=s.submitted||!anom;
    $('btn-submit').textContent=!anom?'无待处理异常':(s.submitted?'本班次报告已提交':'提交至复核台');
  }

  /* ---------- 框选 ---------- */
  function bindMark () {
    const layer=$('mark-layer');
    let dragging=false,sx=0,sy=0,box=null;
    function pos(e){ const r=layer.getBoundingClientRect();
      return {x:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))}; }
    layer.addEventListener('pointerdown',function(e){
      if(S.cur().submitted||S.cur().done) return;
      dragging=true; const p=pos(e); sx=p.x; sy=p.y;
      box=document.createElement('div'); box.id='mark-box'; layer.appendChild(box);
      layer.setPointerCapture(e.pointerId); draw(p);
    });
    layer.addEventListener('pointermove',function(e){ if(dragging) draw(pos(e)); });
    layer.addEventListener('pointerup',function(e){
      if(!dragging) return; dragging=false;
      const p=pos(e);
      const m={x1:Math.min(sx,p.x),y1:Math.min(sy,p.y),x2:Math.max(sx,p.x),y2:Math.max(sy,p.y)};
      if((m.x2-m.x1)<0.012||(m.y2-m.y1)<0.012) S.cur().mark=null; else S.cur().mark=m;
      S.save(); A.click(); renderMonitor();
    });
    function draw(p){ const x1=Math.min(sx,p.x),y1=Math.min(sy,p.y),x2=Math.max(sx,p.x),y2=Math.max(sy,p.y);
      box.style.left=(x1*100)+'%'; box.style.top=(y1*100)+'%';
      box.style.width=((x2-x1)*100)+'%'; box.style.height=((y2-y1)*100)+'%'; }
  }

  /* ---------- 标签页 ---------- */
  function bindTabs () {
    document.querySelectorAll('.tab').forEach(t=>{
      t.onclick=function(){ setTab(t.dataset.tab); A.click(); };
    });
  }
  function onArchiveOpen (rec) {
    if (P.archiveClue()) { toast('线索登记：报告帧号 '+rec.report.frame); SC.renderClues(); }
  }

  /* ---------- 终局回执 ---------- */
  function showEnding (e, s) {
    $('ending-code').textContent=e.code;
    $('ending-text').textContent=P.endingText(e,s);
    $('ending').classList.remove('hidden');
    A.print();
  }

  /* ---------- 流程 ---------- */
  function bindFlow () {
    $('btn-prev').onclick=()=>{ const s=S.cur(); s.frame=s.frame===1?D.TOTAL_FRAMES:s.frame-1; S.save(); A.tick(); renderMonitor(); };
    $('btn-next').onclick=()=>{ const s=S.cur(); s.frame=s.frame===D.TOTAL_FRAMES?1:s.frame+1; S.save(); A.tick(); renderMonitor(); };
    $('btn-overlay').onclick=()=>{ const s=S.cur(); s.overlay=!s.overlay; S.save(); A.tick(); renderMonitor(); };
    $('btn-clearmark').onclick=()=>{ S.cur().mark=null; S.save(); A.click(); renderMonitor(); };
    $('btn-read').onclick=()=>{
      const sp=P.currentSpot();
      if (sp&&P.applyRead(sp)) { toast('线索登记：'+D.CLUES[sp.clue].title); A.print(); renderMonitor(); SC.renderClues(); }
    };

    $('btn-submit').onclick=function(){
      const s=S.cur(), anom=S.active();
      if (s.submitted||!anom) return;
      const rep=R.readForm();
      const res=R.validate(rep,s.mark,anom);
      const rec=R.buildRecord(rep,s.mark,res,anom);
      s.reports.push(rec);
      if (res.misruling) s.misrulings+=1;
      res.residue.forEach(r=>s.residues.push(r));
      const eff=P.misruleEffect(anom,rep);
      if (eff.silent) s.silentZones+=eff.silent;
      if (eff.earlyEnd) s.earlyEnd=eff.earlyEnd;
      s.diveFrame=rep.frame; s.submitted=true; s.phase='monitor';
      S.save(); A.print(); A.tension(s.misrulings+s.silentZones);
      R.renderReview(rec); R.renderArchive(onArchiveOpen);
      setTab('review');
      pushBroadcast('复核台：报告 '+rec.no+' 已归档 / 划去 '+rec.strikeDigit+' / 不符 '+rec.errors+' 处',
        res.misruling?'warn':'info');
      toast('复核台回执已打印。'+(res.misruling?'参数已按报告固化。':'定位有效。')+(eff.note?' '+eff.note:''));
      const issued=P.runRules();
      issued.forEach(n=>{ pushBroadcast(n,'warn'); toast(n); });
      SC.renderClues(); SC.render();
      renderMonitor();
    };

    $('btn-dive').onclick=function(){
      const s=S.cur(), anom=S.active();
      $('dive-coord').textContent=(anom?anom.view:'C-01')+' / 帧 '+(s.diveFrame||D.pad2(anom?anom.frame:1));
      $('dive').classList.remove('hidden'); A.dive();
      setTimeout(function(){
        $('dive').classList.add('hidden');
        $('monitor-view').classList.add('hidden'); $('scene-view').classList.remove('hidden');
        s.phase='scene'; S.save(); SC.render();
      },1400);
    };

    SC.bind({
      onClue:()=>toast('线索已登记'),
      onPair:(out)=>toast('对照推得条目：'+(D.CLUES[out]?D.CLUES[out].title:out)),
      onBackMonitor:function(){
        const s=S.cur();
        $('scene-view').classList.add('hidden'); $('monitor-view').classList.remove('hidden');
        s.phase='monitor'; S.save(); R.renderArchive(onArchiveOpen); renderMonitor();
      },
      onSealed:function(){
        const s=S.cur(), anom=S.active();
        if (anom && s.solvedIds.indexOf(anom.id)<0) s.solvedIds.push(anom.id);
        if (anom && anom.terminal) {
          s.terminalDone=true;
          s.ending=D.endingFor(s).id;
        }
        s.done=true; S.save();
        const head=anom&&anom.noReceipt?'无回执 / 参数未更新':'已结案 / 锚点参数已更新';
        $('closing-text').innerHTML='<div class="big">'+head+'</div>\n'+R.esc(P.closingText(anom));
        $('closing').classList.remove('hidden');
      }
    });

    $('btn-closing').onclick=function(){
      const wasEarly=!!S.cur().earlyEnd;
      const wasTerminal=S.cur().terminalDone;
      const recurred=P.maybeRecur();          // 静默区回流：变异复发挂起
      const next=S.advance();                 // 回监控室，定位下一异常 / 下一班次
      $('closing').classList.add('hidden');
      $('scene-view').classList.add('hidden'); $('monitor-view').classList.remove('hidden');
      next.phase='monitor'; S.save();
      setTab('report');
      R.fillSelects(); R.renderReview(null); R.renderArchive(onArchiveOpen); R.renderHandbook();
      buildThumbs(); renderMonitor(); SC.render();

      const a=S.active();
      let kind='info';
      if (recurred) kind='warn';
      else if (a&&a.hidden) kind='hidden';
      const text = wasEarly ? '广播：档案已终止 / 重新入职。'
                 : recurred ? '广播：静默区回流 / 已结案条目出现变异。巡视继续。'
                 : P.broadcastText(next);
      pushBroadcast(text,kind);
      toast(text);

      if (wasTerminal && !a) {
        const e=D.ENDINGS.filter(x=>x.id===next.ending)[0] || D.endingFor(next);
        setTimeout(()=>showEnding(e,next),700);
      }
    };

    $('btn-reset').onclick=function(){ S.reset(); location.reload(); };
    $('btn-ending-log').onclick=function(){
      $('ending').classList.add('hidden');
      $('monitor-view').classList.remove('hidden');
      setTab('broadcast'); A.click();
    };
    $('btn-ending-restart').onclick=function(){ S.reset(); location.reload(); };
  }

  /* ---------- 启动 ---------- */
  function boot () {
    R.fillSelects(); R.renderHandbook(); R.renderReview(null); R.renderArchive(onArchiveOpen);
    renderBroadcasts();
    M.preload(function(){ buildThumbs(); renderMonitor(); });
    buildThumbs(); bindMark(); bindTabs(); bindFlow(); renderMonitor(); SC.render();

    if (S.hasSave()) $('boot-save').classList.remove('hidden');
    $('btn-boot').onclick=function(){ S.reset(); start('monitor'); };
    $('btn-fresh').onclick=function(){ S.reset(); start('monitor'); };
    $('btn-loadsave').onclick=function(){
      if (S.load()) {
        A.start(); A.tension(S.cur().misrulings+S.cur().silentZones);
        $('boot').classList.add('hidden');
        const s=S.cur();
        if (s.phase==='scene'&&!s.done) { $('monitor-view').classList.add('hidden'); $('scene-view').classList.remove('hidden'); }
        R.fillSelects(); R.renderHandbook(); renderBroadcasts();
        R.renderReview(s.reports.filter(r=>r.anomaly===s.activeId).slice(-1)[0]||null);
        R.renderArchive(onArchiveOpen); buildThumbs(); renderMonitor(); SC.render();
        if (s.terminalDone && !s.activeId) {
          const e=D.ENDINGS.filter(x=>x.id===s.ending)[0]||D.endingFor(s);
          showEnding(e,s);
        }
        toast('档案已载入 / 班次 '+D.pad2(s.shift)+' / '+(s.activeId||'—'));
      } else { S.reset(); start('monitor'); }
    };
  }

  function start (phase) {
    A.start(); $('boot').classList.add('hidden');
    S.cur().phase=phase; S.save();
    pushBroadcast('广播：第 01 班次。巡视开始。','info');
    renderMonitor();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
