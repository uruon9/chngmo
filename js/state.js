/* 常模 / NORM — 状态与本地存档 */
NORM.State = (function () {
  const D = NORM.DATA;

  function fresh () {
    return {
      __v:4, shift:1, phase:'boot',
      view:'C-01', frame:1, overlay:false, mark:null,
      solvedIds:[], activeId:'A-01',
      reports:[], misrulings:0, silentZones:0, residues:[],
      clues:[], flags:{}, readSpotsDone:[], archiveViewed:false,
      diveFrame:null, scene:{ dialPassed:false, sealed:false },
      submitted:false, done:false, earlyEnd:null,
      recurrencePending:false,
      broadcasts:[], ending:null, terminalDone:false
    };
  }

  let s = fresh();

  function hasSave () {
    try { return !!localStorage.getItem(D.SAVE_KEY); } catch (e) { return false; }
  }
  function load () {
    try {
      const raw = localStorage.getItem(D.SAVE_KEY);
      if (!raw) return false;
      const o = JSON.parse(raw);
      if (!o || o.__v !== 4) return false;
      s = Object.assign(fresh(), o);
      s.scene = Object.assign({ dialPassed:false, sealed:false }, o.scene || {});
      s.solvedIds = o.solvedIds || [];
      s.broadcasts = o.broadcasts || [];
      s.activeId = D.activeId(s);
      return true;
    } catch (e) { return false; }
  }
  function save () {
    try { localStorage.setItem(D.SAVE_KEY, JSON.stringify(s)); } catch (e) {}
  }
  function reset () {
    try { localStorage.removeItem(D.SAVE_KEY); } catch (e) {}
    s = fresh();
  }
  function cur () { return s; }
  function active () { return D.getActive(s); }

  /* 广播日志：只追加，不覆盖 */
  function broadcast (text, kind) {
    s.broadcasts.push({ shift:s.shift, text, kind:kind||'info' });
    save();
  }

  /* 结案后回到监控室：找当前班次队列里下一未解异常；没有则进下一班次 */
  function advance () {
    const keep = {
      __v:4,
      misrulings:s.misrulings,
      silentZones:s.silentZones,
      residues:s.residues.slice(),
      reports:s.reports.slice(),
      solvedIds:s.solvedIds.slice(),
      flags:Object.assign({}, s.flags),
      clues:(s.flags['rule_override-licence'] && s.clues.indexOf('override')>=0) ? ['override'] : [],
      recurrencePending:s.recurrencePending,
      broadcasts:s.broadcasts.slice(),
      ending:s.ending,
      terminalDone:s.terminalDone,
      earlyEnd:s.earlyEnd,
      archiveViewed:false
    };
    if (keep.solvedIds.indexOf('A-03R') >= 0) keep.recurrencePending = false;
    const list = D.scheduleFor(s.shift).ids;
    const nextInShift = list.filter(id => keep.solvedIds.indexOf(id) < 0)[0];
    const pending = keep.recurrencePending && keep.solvedIds.indexOf('A-03R') < 0;
    const hidden = D.hiddenId(Object.assign({}, s, { solvedIds:keep.solvedIds }));
    if (pending || nextInShift || hidden) {
      keep.shift = s.shift;
    } else {
      const next = D.SCHEDULE.filter(x => x.shift > s.shift)[0];
      keep.shift = next ? next.shift : s.shift + 1;
    }
    s = Object.assign(fresh(), keep);
    s.activeId = D.activeId(s);
    s.view = s.activeId ? D.ANOMALIES[s.activeId].view : 'C-01';
    s.frame = 1;
    save();
    return s;
  }
  function addClue (id) {
    if (s.clues.indexOf(id) < 0) { s.clues.push(id); save(); return true; }
    return false;
  }
  function hasClue (id) { return s.clues.indexOf(id) >= 0; }
  function flag (k, v) {
    if (v === undefined) return !!s.flags[k];
    s.flags[k] = v; save();
  }

  return { cur, save, load, reset, hasSave, addClue, hasClue, flag, advance, active, broadcast };
})();
