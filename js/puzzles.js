/* 常模 / NORM — 条件-动作规则引擎。加谜题只追加配置，不改本文件。 */
NORM.Puzzles = (function () {
  const D = NORM.DATA, S = NORM.State, R = NORM.Reports;
  const ROTA = '9436715';

  function currentSpot () {
    const s=S.cur(), anom=S.active();
    if (!anom) return null;
    return D.READ_SPOTS.filter(sp =>
      sp.anomaly===anom.id && sp.view===s.view && s.frame===anom.frame &&
      (sp.overlay===undefined||sp.overlay===null||sp.overlay===s.overlay) &&
      s.readSpotsDone.indexOf(sp.clue)<0
    )[0] || null;
  }

  function applyRead (spot) {
    const s=S.cur();
    if (!spot) return false;
    S.addClue(spot.clue); s.readSpotsDone.push(spot.clue); S.save();
    return true;
  }

  function archiveClue () {
    const s=S.cur();
    if (!s.reports.length) return false;
    s.archiveViewed=true; S.addClue('reportFrame'); S.save();
    return true;
  }

  /* 条件-动作规则：满足条件时改变现场内容 */
  function runRules () {
    const s=S.cur(), out=[];
    D.RULES.forEach(r=>{
      const k='rule_'+r.id;
      if (!s.flags[k] && r.when(s)) {
        if (r.clue) S.addClue(r.clue);
        s.flags[k]=true; S.save();
        out.push(r.note);
      }
    });
    return out;
  }

  /* 校准盘答案：优先用 expr，其次用 head + tail */
  function dialAnswer (anom) {
    if (!anom) return '';
    const d=anom.scene.dial, s=S.cur();
    const last=s.reports[s.reports.length-1], rep=last?last.report:null;
    if (d.expr) {
      const seq=R.strikeSequence();
      const EXPR={
        strikeSequence: () => seq,
        strikeReverse:  () => seq.split('').reverse().join(''),
        recurSequence:  () => '6'+seq.split('').reverse().join('').slice(1),
        sumMod:         () => seq.split('').map((v,i)=>String((+v + +ROTA[i%7])%10)).join(''),
        rotaReverse:    () => ROTA.split('').reverse().join(''),
        stillProd:      () => '21'+'04'
      };
      return (EXPR[d.expr]||(()=>''))();
    }
    let tail='';
    if (d.tail==='frameDigit') tail=rep?String(parseInt(rep.frame,10)%10):'7';
    else if (d.tail==='attachDigit') tail=rep&&rep.attach?String(parseInt(rep.attach,10)%10):'0';
    return (d.head||'')+tail;
  }

  function finalAnswer (anom) { return anom ? anom.scene.final.value : ''; }

  /* 误裁后果：按异常的处置词 / 对象槽生成残留物与静默区 */
  function misruleEffect (anom, report) {
    const out={ silent:0, earlyEnd:null, note:'' };
    if (!anom) return out;
    if (anom.id==='A-03' && report.disposal==='封存') { out.silent=1; out.note='-0 层被封存 / 静默区 +1'; }
    if (anom.id==='A-04' && report.disposal==='封存') out.earlyEnd='观测员 D-17 被封存 / 早终局';
    if (anom.id==='A-02' && report.disposal==='封存') out.note='影子被固化成第二个人';
    if (anom.id==='A-06' && report.disposal==='改写') out.note='柜牌改写后，制服仍挂在原处';
    if (anom.id==='A-07' && report.disposal==='封存') out.note='静止帧被封存，涟漪不再收敛';
    if (anom.id==='A-08' && report.disposal!=='忽略' && report.object==='观测员')
      out.note='规程 9.0：观测员为自身之对象槽赋值，条目回流至复核台';
    return out;
  }

  /* 静默区导致变异复发：只挂一次，结案后回监控台即生效 */
  function maybeRecur () {
    const s=S.cur();
    if (s.silentZones>=1 && !s.flags.recurred && s.solvedIds.indexOf('A-03')>=0 && s.activeId!=='A-03R') {
      s.flags.recurred=true; s.recurrencePending=true; S.save();
      return true;
    }
    return false;
  }

  /* 终局回执：在最后一轮异常结案、回到监控室后签发 */
  function endingText (e, s) {
    const hidden = s.solvedIds.filter(id => D.ANOMALIES[id] && D.ANOMALIES[id].hidden).length;
    return [
      '常模维持局 · 终局回执',
      '结局编码：'+e.code,
      ''
    ].concat(e.body).concat([
      '',
      '归档统计 / 全 7 班次　报告 '+s.reports.length+' 份',
      '误裁 '+s.misrulings+'　静默区 '+s.silentZones+'　隐藏异常（本周目发现）'+hidden+' / 2　残留物 '+s.residues.length+' 项',
      '复核台划去序列：'+R.strikeSequence(),
      '规程 1.1：终止日期由复核台填写，观测员不得预填。'
    ]).join('\n');
  }

  /* 回到监控室后的广播用语 */
  function broadcastText (s) {
    const a = D.getActive(s);
    if (!a) return '广播：全部待授权异常已结案。终局回执待签发。';
    if (a.hidden && s.broadcasts.filter(b => b.text.indexOf(a.id) >= 0).length === 0)
      return '广播：'+a.id+' 由复核台回流，列入待授权异常。';
    if (a.recurrence) return '广播：静默区回流 / 已结案条目出现变异。巡视继续。';
    if (s.shift >= 7 && D.viewOnline(D.VIEWS.filter(v => v.id === 'C-10')[0], s.shift))
      return '广播：第 '+D.pad2(s.shift)+' 班次。C-10 已授权。待处理 '+a.id+' '+a.title+'。';
    return '广播：第 '+D.pad2(s.shift)+' 班次。待处理 '+a.id+' '+a.title+'。';
  }

  function closingText (anom) {
    const s=S.cur(), last=s.reports[s.reports.length-1];
    const noReceipt = anom && anom.noReceipt;
    const lines = [
      noReceipt ? '常模维持局 · 无回执' : '常模维持局 · 结案回执',
      '异常 '+(anom?anom.id:'—')+' / 报告 '+(last?last.no:'—')+' / 班次 '+D.pad2(s.shift),
      noReceipt ? '规程 7.3：忽略 / 不产生参数更新，亦不产生结案回执'
                : '锚点 '+(anom?anom.view:'—')+'：已结案 / 锚点参数已更新',
      noReceipt ? '巡视继续 / 本班次不留条目' : (anom?anom.title:'异常')+'：已消除，场景恢复常模'
    ];
    if (s.residues.length) lines.push('残留物已登记：'+s.residues.length+' 项（条目 R-01 起）');
    if (s.misrulings) lines.push('误裁计数：'+s.misrulings+'。参数已按报告固化。');
    if (s.silentZones) lines.push('静默区：'+s.silentZones+'。');
    if (s.earlyEnd) lines.push(s.earlyEnd);
    const pending = s.recurrencePending && s.solvedIds.indexOf('A-03R')<0;
    if (pending) lines.push('静默区回流：已结案条目出现变异。');
    const list=D.scheduleFor(s.shift).ids;
    const nextId=pending ? 'A-03R' : list.filter(id=>s.solvedIds.indexOf(id)<0)[0];
    if (anom && anom.terminal) {
      lines.push('广播：全部待授权异常已结案。终局回执待签发。');
    } else if (nextId) lines.push('广播：本班次仍有异常待处理。巡视继续。');
    else {
      const nx=D.scheduleFor(s.shift+1);
      lines.push(nx.ids.length ? '广播：第 '+D.pad2(s.shift+1)+' 班次。巡视开始。'
                              : '广播：第 '+D.pad2(s.shift+1)+' 班次 / 待授权异常：无。');
    }
    lines.push('C-10 / '+(s.shift>=7?'已授权':'待授权')+'。');
    return lines.join('\n');
  }

  return { currentSpot, applyRead, archiveClue, runRules, dialAnswer,
    finalAnswer, misruleEffect, maybeRecur, closingText, endingText, broadcastText };
})();
