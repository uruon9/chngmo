/* 常模 / NORM — 静态配置层。加异常 / 场景 / 线索只改本文件，不动引擎。 */
window.NORM = window.NORM || {};

NORM.DATA = (function () {

  const pad2 = n => String(n).padStart(2,'0');

  const VIEWS = [
    { id:'C-01', name:'前厅',       img:'assets/scene_lobby.jpg',      online:true,  unlock:'开场' },
    { id:'C-02', name:'长廊 A',     img:'assets/scene_corridor2.jpg',  online:true,  unlock:'开场' },
    { id:'C-03', name:'电梯井',     img:'assets/scene_shaft.jpg',      online:true,  unlock:'开场' },
    { id:'C-04', name:'档案库',     img:'assets/scene_archive2.jpg',   online:true,  unlock:'开场' },
    { id:'C-05', name:'恒温舱',     img:'assets/scene_vat.jpg',        online:true,  unlock:'开场' },
    { id:'C-06', name:'员工更衣室', img:'assets/scene_locker.jpg',     online:true,  unlock:'开场' },
    { id:'C-07', name:'地下泵房',   img:'assets/scene_pump.jpg',       online:true,  unlock:'开场' },
    { id:'C-08', name:'天台',       img:'assets/scene_roof.jpg',       online:true,  unlock:'开场' },
    { id:'C-09', name:'复核台内侧', img:'assets/scene_review2.jpg',    online:true,  unlock:'开场' },
    { id:'C-10', name:'监控厅自身', img:'assets/scene_console.jpg',    online:false, unlock:'第 7 班次', unlockAt:7 }
  ];

  function viewOnline (v, shift) {
    return v.online || (v.unlockAt && shift >= v.unlockAt);
  }

  const CATEGORIES = ['增溢','缺佚','错位','递归'];
  const OBJECTS    = ['陈设','人员','观测员','文本','未命名'];
  const DISPOSALS  = ['封存','校准','改写','忽略'];

  const HANDBOOK = [
    { no:'1.1', text:'终止日期由复核台填写，观测员不得预填。' },
    { no:'2.4', text:'视角帧数固定为 24；异常可仅存于单帧。' },
    { no:'3.1', text:'框选区域与槽位共同构成定位；定位无效者按原报告固化。' },
    { no:'3.7', text:'附件帧可引用已结案班次之固化画面；固化画面不保证与原始画面一致。' },
    { no:'3.9', text:'拖痕方向与读数方向一致；反向者倒读。' },
    { no:'4.1', text:'校准盘位数由现场铭牌给出；第末位取本人报告帧号之个位。' },
    { no:'4.2', text:'序列取自复核台划去之数字，按班次升序。复核台有权划去，观测员无权。' },
    { no:'5.6', text:'闪频与叶轮转速、叶片数成表；重合帧须以锚点照片固定。' },
    { no:'5.9', text:'同温层读数 = 复核划去序列与值班表按位相加取个位。' },
    { no:'6.3', text:'抽阅顺序以值班表为准；顺序敏感，倒序无效。' },
    { no:'6.8', text:'抽阅顺序以第 0 班次值班表为准，不以观测员编号为准。' },
    { no:'7.3', text:'忽略：不产生参数更新，亦不产生结案回执。' },
    { no:'8.1', text:'现场回显屏可调阅本视角监控帧；只在现场内使用，不构成返回监控台。' },
    { no:'9.0', text:'观测员不得为自身之对象槽赋值。' },
    { no:'10.2', text:'复核台内侧之第二把椅不列入在册；在册恒为 1。' },
    { no:'10.9', text:'终止日期一栏出现已填日期者，按未填处理；本人笔迹不构成填写权。' },
    { no:'11.4', text:'空抽屉不产生条目；空抽屉之编号取自值班表缺位。' },
    { no:'12.1', text:'第 0 班次值班表之末位不对应任何观测员。' }
  ];

  /* ============ 线索卡 ============ */
  const CLUES = {
    /* A-01 */
    strip:      { id:'L-11', title:'灯槽读数',   rule:'2.4', text:'顶部灯槽共 24 段，对应每班次 24 帧。首段常亮。' },
    clock:      { id:'L-03', title:'挂钟',       rule:'2.4', text:'指针停在 00:07:13。首位 00，帧 07，秒 13。' },
    wallText:   { id:'L-05', title:'墙面刻痕',   rule:'3.9', text:'分格上刻着椅背指针阵列：01>2 02>5 03>8 04>1 05>7 06>4，正读 258174。' },
    chairBacks: { id:'L-01', title:'椅背刻字',   rule:'4.1', text:'6 把椅背分刻班次号 1~6 与规程残句；编号 00 不在序列内。' },
    chair00:    { id:'L-02', title:'第七把椅',   rule:'3.1', text:'椅背编号 00，无班次号，与其余 6 把同款。铭牌空白。' },
    drag:       { id:'L-06', title:'反向拖痕',   rule:'3.9', text:'7 道拖痕中 1 道方向相反，长 13 格，编号 00。读数方向随之倒转。' },
    sealBox:    { id:'L-09', title:'封条盒',     rule:'3.1', text:'盒内封条编号取拖痕编号。贴封条后，该物件归入对应条目。' },
    zeroShift:  { id:'L-04', title:'第 0 班次',  rule:'3.7', text:'由 00 号椅与挂钟对照：该物件属于第 0 班次，不适用 1~6 之规则。' },
    reversed:   { id:'L-08', title:'倒读序列',   rule:'3.9', text:'正读 258174，反向拖痕要求倒读 → 471852。校准盘前 6 位。' },
    frameHint:  { id:'L-12', title:'末位来源',   rule:'4.1', text:'灯槽 24 段对应帧序；第 7 位取本人已提交报告帧号之个位。现场留有一份报告副本。' },
    reportFrame:{ id:'L-07', title:'报告副本',   rule:'4.1', text:null },
    /* A-02 */
    lamps:      { id:'L-21', title:'频闪灯',     rule:'5.6', text:'天花板 12 盏频闪灯，控制台可调闪频 1~12 帧/次。' },
    shadow:     { id:'L-22', title:'迟到的影子', rule:'5.6', text:'人影与本体相差 3 帧；影子在帧 09 先于本体到达尽头。' },
    impeller:   { id:'L-23', title:'叶轮铭牌',   rule:'5.6', text:'泵房叶轮 3 帧/圈、4 叶片。规程 5.6：闪频 = 转速 × 叶片数。' },
    relay:      { id:'L-24', title:'中继器',     rule:'5.6', text:'中继器要求输入「影子比本体先到几帧」，并接受一张锚点照片。' },
    photo:      { id:'L-25', title:'锚点照片',   rule:'3.7', text:'照片编号必须等于本人报告的附件帧号；编号不符则拍出空走廊。' },
    flashRate:  { id:'L-26', title:'闪频推定',   rule:'5.6', text:'3 帧/圈 × 4 叶片 = 12。设 3 会让影子分裂成 4 条。' },
    /* A-03 */
    panel:      { id:'L-31', title:'电梯面板',   rule:'4.2', text:'面板有 0~9 与「-」共 11 键，需 7 位序列与一条改写理由。' },
    batch:      { id:'L-32', title:'复核批注纸', rule:'4.2', text:null },
    doorframe:  { id:'L-33', title:'门框',       rule:'3.7', text:'门开后不是轿厢，是 C-08 天台的门框。递归第一次出现。' },
    rule42:     { id:'L-34', title:'改写理由',   rule:'4.2', text:'划去数字的权力属于复核台，不属于观测员。理由须引用条号 4.2。' },
    negZero:    { id:'L-35', title:'负零层',     rule:'3.7', text:'数码管显示 -0，上下行箭头同时亮。0 层存在，但显示为负零。' },
    /* A-04 */
    rota:       { id:'L-41', title:'第 0 班次值班表', rule:'6.8', text:'轮值序列 9 4 3 6 7 1 5。规程 6.8：抽阅顺序以值班表为准，不以观测员编号为准。' },
    cabinet:    { id:'L-42', title:'七层抽屉柜', rule:'6.8', text:'档案按 D-01~D-17 排序，但 D-09 抽屉是空的。' },
    dossier:    { id:'L-43', title:'前任档案',   rule:'6.8', text:'每份档案末栏「终止原因」是四个字；取 7 份首字，按抽阅顺序连读。' },
    wallCarve:  { id:'L-44', title:'墙面刻字位', rule:'3.1', text:'墙面有 8 个字位，第 9 位空着。填满 8 字后 D-17 抽屉才关得上。' },
    sentence:   { id:'L-45', title:'连读结果',   rule:'6.8', text:'观测者不得被观测。共 8 字，须填入文本栏使其具象化。' },
    /* A-05 */
    vatPlate:   { id:'L-51', title:'槽位铭牌',   rule:'5.9', text:'12 个恒温槽，全部恒定 4.2℃。第 13 位不存在的读数浮在墙上。' },
    vatBatch:   { id:'L-52', title:'复核批注纸', rule:'4.2', text:null },
    vatRota:    { id:'L-53', title:'值班表残页', rule:'6.8', text:'轮值序列 9 4 3 6 7 1 5。规程 5.9 要求与划去序列按位相加。' },
    vatWall:    { id:'L-54', title:'墙面读数位', rule:'5.9', text:'墙面有 7 个数字位。填入按位相加之个位，第 13 槽读数才归位。' },
    triad:      { id:'L-55', title:'同温推定',   rule:'5.9', text:'规程 5.9：读数 = 复核划去序列与值班表按位相加取个位。' },
    override:   { id:'L-56', title:'覆写许可',   rule:'3.1', text:'复核台因累计误裁签发的覆写许可。持此许可可用两条线索直接推定同温读数。' },
    /* A-06 */
    lockerPlate:{ id:'L-61', title:'柜牌',       rule:'6.3', text:'17 个更衣柜，对应 D-01~D-17，按编号升序排列。' },
    lockerDoor: { id:'L-62', title:'半开的柜',   rule:'6.3', text:'D-17 柜门半开，里面挂着自己的制服，柜牌却写着 D-09。' },
    lockerRota: { id:'L-63', title:'值班表',     rule:'6.3', text:'轮值 9 4 3 6 7 1 5。规程 6.3：抽阅顺序以此为准，顺序敏感，倒序无效。' },
    lockerUniform:{ id:'L-64', title:'制服内袋', rule:'6.3', text:'内袋纸条写着「抽阅顺序以值班表为准」，落款编号 17。' },
    orderShift: { id:'L-65', title:'顺序推定',   rule:'6.3', text:'按值班表顺序取柜号，倒读即封条号的判定序列。' },
    /* A-07 */
    ripple:     { id:'L-72', title:'涟漪',       rule:'5.6', text:'叶轮静止后，水面涟漪仍扩散 4 圈，且倒影里叶轮在转。' },
    stillFrame: { id:'L-75', title:'静止帧读数', rule:'8.1', text:'回显屏叠影比对：帧 21 叶轮静止，帧 20 仍在转。静止帧 21，涟漪 4 圈。' },
    echo:       { id:'L-76', title:'现场回显屏', rule:'8.1', text:'规程 8.1：现场回显屏可调阅本视角监控帧，只在现场内使用，不构成返回监控台。' },
    /* A-08 */
    camera:     { id:'L-81', title:'天台摄像头', rule:'9.0', text:'摄像头朝向监控厅自身，即 C-10。该视角仍标注待授权。' },
    viewframe:  { id:'L-82', title:'取景框',     rule:'9.0', text:'取景框里是自己的工位，观测员 D-17，在岗灯亮。' },
    console:    { id:'L-83', title:'工位轮廓',   rule:'1.1', text:'在岗灯：亮　工位：1　在册：1。终止日期一栏仍空白。' },
    rule90:     { id:'L-84', title:'规程残页',   rule:'9.0', text:'9.0 观测员不得为自身之对象槽赋值；7.3 忽略不产生参数更新，亦不产生结案回执。' },
    selfRef:    { id:'L-85', title:'自指推定',   rule:'9.0', text:'对象槽填「观测员」即自指。唯一不产生回执的处置词是「忽略」。' },
    /* A-09 */
    reviewDesk: { id:'L-91', title:'复核长桌',   rule:'10.2', text:'复核台内侧只有一把椅、一支笔、一叠空白表格。在册恒为 1。' },
    secondChair:{ id:'L-92', title:'第二把椅',   rule:'10.2', text:'桌后出现第二把椅与第二个在岗灯。规程 10.2：第二把椅不列入在册。' },
    redPen:     { id:'L-93', title:'划去之笔',   rule:'4.2',  text:'笔尖停在纸上，划去的数字与复核台回执一致。笔不属于观测员。' },
    sevenSlots: { id:'L-94', title:'七格凹槽',   rule:'4.2',  text:'墙上七格对应七位划去序列，按班次升序。' },
    roster:     { id:'L-95', title:'在册记录',   rule:'10.2', text:'工位 1，在册 1，观测员 D-17。第二把椅没有对应条目。' },
    deskRule:   { id:'L-96', title:'规程残页',   rule:'10.2', text:'10.2 第二把椅不列入在册；在册恒为 1。' },
    unlisted:   { id:'L-97', title:'不列入推定', rule:'10.2', text:'第二把椅不产生条目，须以划去序列封存。' },
    /* A-10 */
    dateField:  { id:'L-101',title:'终止日期栏', rule:'10.9', text:'工位上的表格，终止日期一栏已被填写。规程 1.1：观测员不得预填。' },
    onLamp:     { id:'L-102',title:'在岗灯',     rule:'1.1',  text:'在岗灯亮，工位 1，在册 1。灯亮不代表条目有效。' },
    consoleRule:{ id:'L-103',title:'规程 1.1 残页',rule:'1.1',text:'终止日期由复核台填写，观测员不得预填。' },
    filledDate: { id:'L-104',title:'已填之日期', rule:'10.9', text:'日期由本人笔迹写就，但本人没有写过。规程 10.9：出现已填日期者，按未填处理。' },
    negate:     { id:'L-105',title:'按未填处理', rule:'10.9', text:'不改写、不封存、不校准。唯一使已填日期失效的处置词是「忽略」。' },
    /* A-11 */
    emptyDrawer:{ id:'L-111',title:'空抽屉',     rule:'11.4', text:'D-09 抽屉是空的。规程 11.4：空抽屉不产生条目。' },
    rosterGap:  { id:'L-112',title:'值班表缺位', rule:'11.4', text:'轮值 9 4 3 6 7 1 5 中缺 2 与 8；空抽屉编号取缺位之和之个位：0。' },
    gapRule:    { id:'L-113',title:'规程 11.4 残页',rule:'11.4',text:'空抽屉之编号取自值班表缺位；空抽屉不产生条目。' },
    noEntry:    { id:'L-114',title:'不产生条目', rule:'11.4', text:'空抽屉不得写入报告，只以七位划去序列归档。' },
    /* A-12 */
    zeroRota:   { id:'L-121',title:'第 0 班次值班表',rule:'12.1',text:'轮值 9 4 3 6 7 1 5 的末位 5 不对应任何观测员。' },
    zeroFrame:  { id:'L-122',title:'第 0 帧',   rule:'12.1', text:'24 帧之外还有第 0 帧；第 0 帧不属于任何班次。' },
    zeroRule:   { id:'L-123',title:'规程 12.1 残页',rule:'12.1',text:'第 0 班次值班表之末位不对应任何观测员。' },
    lastSeat:   { id:'L-124',title:'末位空席',  rule:'12.1', text:'末位 5 是空席。观测员不得为自身之对象槽赋值，但可为空席赋值。' },
    closure:    { id:'L-125',title:'闭环推定',  rule:'12.1', text:'空席归入第 0 班次，常模闭合；观测员不再是条目，而是写条目的人。' },
    /* 通用 / 误裁 */
    watermark:  { id:'L-10', title:'复核水印',   rule:'3.1', text:'墙上浮着本人报告的对象槽文字。文字由复核台固化，不是原有陈设。' },
    residuePerson:{ id:'R-01', title:'残留物 · 前任制服', rule:'3.1', text:'现场多出一人，穿前任制服，不说话。条目已登记，未被报告过。' }
  };

  /* ============ 异常配置 ============ */
  const sceneA03 = {
    img:'assets/scene_shaft.jpg', overlay:'negzero',
    normal:'assets/scene_shaft.jpg',
    hotspots:[
      { clue:'panel',      x:60, y:44, w:14, h:16, label:'电梯面板',   tag:'11 键' },
      { clue:'negZero',    x:40, y:36, w:20, h:18, label:'楼层数码管', tag:'-0' },
      { clue:'batch',      x:6,  y:62, w:20, h:26, label:'复核批注纸', tag:'划去' },
      { clue:'rule42',     x:74, y:62, w:18, h:24, label:'规程残页',   tag:'4.2' },
      { clue:'doorframe',  x:40, y:20, w:20, h:14, label:'门框',       tag:'递归' },
      { clue:'reportFrame',x:6,  y:82, w:17, h:14, label:'报告副本',   tag:'FORM-3' }
    ],
    pairings:[
      { a:'batch',   b:'rule42',    out:'batch',    note:'规程 4.2：序列取自复核台划去之数字，按班次升序。' },
      { a:'negZero', b:'doorframe', out:'doorframe',note:'改写 -0 为 0 后，门框才自行闭合。' }
    ],
    dial:{ digits:7, expr:'strikeSequence', rule:'4.2', label:'7 位序列 / 复核台划去之数字' },
    final:{ type:'seal', value:'4.2', label:'改写理由条号 / 参见规程 4.2', numeric:false },
    requires:['batch','rule42','doorframe','panel','reportFrame'],
    rules:['4.2','3.7','3.1']
  };

  const ANOMALIES = {
    'A-01': {
      id:'A-01', title:'第七把椅子', view:'C-01', frame:7,
      brief:'前厅固定 6 把椅子。帧 07 出现第 7 把，编号 00，次帧起消失。',
      correct:{ view:'C-01', frame:'07', category:'增溢', object:'陈设', disposal:'封存', attach:'' },
      markBox:[0.845, 0.50, 0.965, 0.82],
      scene:{
        img:'assets/scene_lobby.jpg', overlay:'chair00', normal:'assets/scene_lobby.jpg',
        hotspots:[
          { clue:'strip',      x:6,  y:7,  w:88, h:9,  label:'灯槽',       tag:'光带' },
          { clue:'clock',      x:46, y:22, w:8,  h:11, label:'挂钟',       tag:'钟面' },
          { clue:'wallText',   x:7,  y:31, w:16, h:19, label:'墙面分格',   tag:'刻痕' },
          { clue:'chairBacks', x:20, y:51, w:64, h:25, label:'椅背刻字',   tag:'01—06' },
          { clue:'chair00',    x:85, y:51, w:13, h:26, label:'第七把椅',   tag:'00' },
          { clue:'drag',       x:32, y:77, w:36, h:18, label:'地面拖痕',   tag:'13 格' },
          { clue:'sealBox',    x:91, y:81, w:8,  h:15, label:'封条盒',     tag:'器具' },
          { clue:'reportFrame',x:6,  y:78, w:16, h:16, label:'报告副本',   tag:'FORM-3' }
        ],
        pairings:[
          { a:'chair00', b:'clock',    out:'zeroShift', note:'00 与挂钟首位同位。' },
          { a:'wallText',b:'drag',     out:'reversed',  note:'规程 3.9：反向者倒读。' },
          { a:'strip',   b:'clock',    out:'frameHint', note:'规程 4.1：第末位取本人报告帧号之个位。' }
        ],
        dial:{ digits:7, head:'471852', tail:'frameDigit', rule:'4.1', label:'7 位校验码' },
        final:{ type:'seal', value:'00', label:'封条号 / 参见规程 3.1' },
        requires:['zeroShift','reversed','frameHint','sealBox','reportFrame'],
        rules:['3.9','4.1','3.7']
      }
    },

    'A-02': {
      id:'A-02', title:'迟三秒的影子', view:'C-02', frame:3,
      brief:'长廊里一个人走过 12 盏灯，影子始终慢 3 帧，且在帧 09 先于本体到达尽头。',
      correct:{ view:'C-02', frame:'03', category:'错位', object:'人员', disposal:'校准', attach:'09' },
      markBox:[0.36, 0.42, 0.68, 0.86],
      scene:{
        img:'assets/scene_corridor2.jpg', overlay:'shadow', normal:'assets/scene_corridor2.jpg',
        hotspots:[
          { clue:'lamps',       x:8,  y:5,  w:84, h:12, label:'频闪灯',     tag:'12 盏' },
          { clue:'shadow',      x:38, y:44, w:26, h:40, label:'迟到的影子', tag:'3 帧' },
          { clue:'impeller',    x:70, y:24, w:20, h:22, label:'叶轮铭牌',   tag:'3×4' },
          { clue:'relay',       x:4,  y:62, w:18, h:26, label:'中继器',     tag:'终端' },
          { clue:'photo',       x:74, y:70, w:18, h:20, label:'锚点照片',   tag:'附件帧' },
          { clue:'reportFrame', x:4,  y:82, w:17, h:14, label:'报告副本',   tag:'FORM-3' }
        ],
        pairings:[
          { a:'impeller',b:'lamps',      out:'flashRate', note:'规程 5.6：闪频 = 3 × 4 = 12。' },
          { a:'photo',   b:'reportFrame',out:'photo',     note:'规程 3.7：照片编号取附件帧。' }
        ],
        dial:{ digits:4, head:'123', tail:'attachDigit', rule:'5.6', label:'闪频 / 越位帧 / 照片编号' },
        final:{ type:'seal', value:'09', label:'锚点照片编号 / 参见规程 3.7' },
        requires:['flashRate','shadow','relay','photo','reportFrame'],
        rules:['5.6','3.7','3.1']
      }
    },

    'A-03': {
      id:'A-03', title:'负零层', view:'C-03', frame:12,
      brief:'电梯井数码管显示 -0，上下行箭头同时亮。楼层序列里 0 层存在，但显示为负零。',
      correct:{ view:'C-03', frame:'12', category:'缺佚', object:'文本', disposal:'改写', attach:'' },
      markBox:[0.60, 0.42, 0.78, 0.62],
      scene: sceneA03
    },

    /* 静默区导致的变异复发：只触发一次，继承 A-03 现场 */
    'A-03R': {
      id:'A-03R', title:'负零层 · 复发', view:'C-03', frame:6, recurrence:true,
      brief:'已结案的 -0 层再次出现：数码管改写为 0，但上下行箭头仍同时亮。',
      correct:{ view:'C-03', frame:'06', category:'递归', object:'文本', disposal:'改写', attach:'' },
      markBox:[0.60, 0.42, 0.78, 0.62],
      scene: Object.assign({}, sceneA03, {
        overlay:'negzeroR',
        dial:{ digits:7, expr:'recurSequence', rule:'4.2', label:'7 位倒读序列 / 复发变体' },
        rules:['4.2','3.7','3.1']
      })
    },

    'A-04': {
      id:'A-04', title:'早七个班次的档案', view:'C-04', frame:18,
      brief:'档案库 D-17 抽屉半开，里面是玩家自己的入职档案，落款班次早于当前班次。',
      correct:{ view:'C-04', frame:'18', category:'递归', object:'文本', disposal:'改写', attach:'' },
      markBox:[0.16, 0.52, 0.46, 0.86],
      scene:{
        img:'assets/scene_archive2.jpg', overlay:'drawer', normal:'assets/scene_archive2.jpg',
        hotspots:[
          { clue:'cabinet',    x:12, y:38, w:72, h:48, label:'七层抽屉柜', tag:'D-01—17' },
          { clue:'rota',       x:74, y:16, w:20, h:20, label:'第 0 班次值班表', tag:'轮值' },
          { clue:'dossier',    x:6,  y:66, w:20, h:24, label:'前任档案',   tag:'终止原因' },
          { clue:'wallCarve',  x:30, y:8,  w:40, h:16, label:'墙面刻字位', tag:'8 位' },
          { clue:'reportFrame',x:6,  y:84, w:17, h:13, label:'报告副本',   tag:'FORM-3' }
        ],
        pairings:[
          { a:'rota',     b:'dossier',    out:'sentence',  note:'规程 6.8：按 9436715 抽阅，首字连读成句。' },
          { a:'cabinet',  b:'wallCarve',  out:'wallCarve', note:'规程 3.1：填满 8 字位，D-17 抽屉才关得上。' }
        ],
        dial:{ digits:7, head:'9436715', tail:'', rule:'6.8', label:'抽阅顺序 / 第 0 班次值班表' },
        final:{ type:'text', value:'观测者不得被观测', label:'对象槽文本 / 参见规程 3.1', numeric:false },
        requires:['sentence','wallCarve','rota','dossier','reportFrame'],
        rules:['6.8','3.1','3.7']
      }
    },

    'A-05': {
      id:'A-05', title:'同温层', view:'C-05', frame:5,
      brief:'恒温舱 12 个槽全部恒定 4.2℃。帧 05 起，墙上浮出第 13 个不存在的槽位读数。',
      correct:{ view:'C-05', frame:'05', category:'递归', object:'文本', disposal:'改写', attach:'' },
      markBox:[0.30, 0.22, 0.72, 0.56],
      scene:{
        img:'assets/scene_vat.jpg', overlay:'vat13', normal:'assets/scene_vat.jpg',
        hotspots:[
          { clue:'vatPlate',   x:8,  y:8,  w:84, h:20, label:'槽位铭牌',   tag:'12 × 4.2' },
          { clue:'vatWall',    x:34, y:32, w:32, h:16, label:'墙面读数位', tag:'7 位' },
          { clue:'vatBatch',   x:4,  y:60, w:20, h:26, label:'复核批注纸', tag:'划去' },
          { clue:'vatRota',    x:76, y:60, w:18, h:24, label:'值班表残页', tag:'9436715' },
          { clue:'reportFrame',x:4,  y:84, w:17, h:13, label:'报告副本',   tag:'FORM-3' }
        ],
        pairings:[
          { a:'vatBatch', b:'vatRota', out:'triad', note:'规程 5.9：按位相加取个位（覆写许可路径）。', need:'override' }
        ],
        triples:[
          { a:'vatPlate', b:'vatBatch', c:'vatRota', out:'triad', ordered:false,
            note:'规程 5.9：读数 = 划去序列与值班表按位相加取个位。' }
        ],
        dial:{ digits:7, expr:'sumMod', rule:'5.9', label:'7 位读数 / 规程 5.9 按位相加' },
        final:{ type:'text', value:'常模即例外', label:'对象槽文本 / 参见规程 3.1', numeric:false },
        requires:['triad','vatWall','vatPlate','vatBatch','reportFrame'],
        rules:['5.9','6.8','3.1']
      }
    },

    'A-06': {
      id:'A-06', title:'十七个柜', view:'C-06', frame:17,
      brief:'更衣室 17 个柜对应 D-01~D-17。帧 17，D-17 柜门半开，里面挂着自己的制服。',
      correct:{ view:'C-06', frame:'17', category:'缺佚', object:'人员', disposal:'封存', attach:'' },
      markBox:[0.36, 0.34, 0.66, 0.78],
      scene:{
        img:'assets/scene_locker.jpg', overlay:'locker17', normal:'assets/scene_locker.jpg',
        hotspots:[
          { clue:'lockerPlate',  x:8,  y:8,  w:84, h:18, label:'柜牌',       tag:'D-01—17' },
          { clue:'lockerDoor',   x:40, y:36, w:20, h:38, label:'半开的柜',   tag:'D-09' },
          { clue:'lockerRota',   x:74, y:62, w:20, h:24, label:'值班表',     tag:'轮值' },
          { clue:'lockerUniform',x:4,  y:62, w:20, h:26, label:'制服内袋',   tag:'编号 17' },
          { clue:'reportFrame',  x:4,  y:84, w:17, h:13, label:'报告副本',   tag:'FORM-3' }
        ],
        triples:[
          { a:'lockerRota', b:'lockerDoor', c:'lockerUniform', out:'orderShift', ordered:true,
            note:'规程 6.3：按值班表顺序抽阅，倒序无效。' }
        ],
        dial:{ digits:7, expr:'rotaReverse', rule:'6.3', label:'7 位判定序列 / 规程 6.3' },
        final:{ type:'seal', value:'17', label:'封条号 / 参见规程 6.3' },
        requires:['orderShift','lockerPlate','lockerDoor','lockerUniform','reportFrame'],
        rules:['6.3','6.8','3.1']
      }
    },

    'A-07': {
      id:'A-07', title:'静止的一帧', view:'C-07', frame:21,
      brief:'泵房叶轮 3 帧/圈、4 叶片。帧 21 叶轮静止，水面涟漪仍扩散，倒影里的叶轮却在转。',
      correct:{ view:'C-07', frame:'21', category:'错位', object:'陈设', disposal:'校准', attach:'19' },
      markBox:[0.36, 0.40, 0.66, 0.80],
      scene:{
        img:'assets/scene_pump.jpg', overlay:'still', normal:'assets/scene_pump.jpg',
        monitor:{ view:'C-07', frame:21, overlay:true, clue:'stillFrame', tag:'叠影读数' },
        hotspots:[
          { clue:'impeller',    x:34, y:38, w:32, h:34, label:'叶轮铭牌',   tag:'3×4' },
          { clue:'ripple',      x:28, y:76, w:44, h:18, label:'水面涟漪',   tag:'4 圈' },
          { clue:'relay',       x:76, y:34, w:18, h:24, label:'中继器',     tag:'终端' },
          { clue:'photo',       x:4,  y:60, w:20, h:22, label:'锚点照片',   tag:'附件帧' },
          { clue:'echo',        x:76, y:64, w:18, h:22, label:'现场回显屏', tag:'8.1' },
          { clue:'reportFrame', x:4,  y:84, w:17, h:13, label:'报告副本',   tag:'FORM-3' }
        ],
        pairings:[
          { a:'impeller',b:'ripple',      out:'flashRate', note:'规程 5.6：3 × 4 = 12，静止帧需以叠影固定。' },
          { a:'photo',   b:'reportFrame', out:'photo',     note:'规程 3.7：照片编号取附件帧。' }
        ],
        dial:{ digits:4, expr:'stillProd', rule:'5.6', label:'静止帧 / 涟漪圈数' },
        final:{ type:'seal', value:'19', label:'锚点照片编号 / 参见规程 3.7' },
        requires:['stillFrame','flashRate','ripple','relay','photo','reportFrame'],
        rules:['5.6','8.1','3.7']
      }
    },

    'A-08': {
      id:'A-08', title:'第十视角', view:'C-08', frame:10,
      brief:'天台摄像头朝向监控厅自身。取景框里是自己的工位，在岗灯亮，工位 1，在册 1。',
      correct:{ view:'C-08', frame:'10', category:'增溢', object:'观测员', disposal:'忽略', attach:'' },
      markBox:[0.42, 0.44, 0.64, 0.84],
      noReceipt:true,
      scene:{
        img:'assets/scene_roof.jpg', overlay:'camera', normal:'assets/scene_roof.jpg',
        hotspots:[
          { clue:'camera',      x:46, y:44, w:8,  h:32, label:'天台摄像头', tag:'C-10' },
          { clue:'viewframe',   x:24, y:24, w:30, h:30, label:'取景框',     tag:'D-17' },
          { clue:'console',     x:62, y:24, w:28, h:28, label:'工位轮廓',   tag:'在册 1' },
          { clue:'rule90',      x:4,  y:62, w:22, h:24, label:'规程残页',   tag:'9.0' },
          { clue:'reportFrame', x:74, y:82, w:17, h:13, label:'报告副本',   tag:'FORM-3' }
        ],
        triples:[
          { a:'camera', b:'viewframe', c:'rule90', out:'selfRef', ordered:false,
            note:'规程 9.0：对象槽填「观测员」即自指；7.3 忽略不产生结案回执。' }
        ],
        dial:{ digits:7, expr:'strikeSequence', rule:'4.2', label:'7 位序列 / 复核台划去之数字' },
        final:{ type:'dismiss', value:'忽略', label:'处置确认 / 参见规程 7.3', numeric:false },
        requires:['selfRef','console','rule90','reportFrame'],
        rules:['9.0','7.3','1.1']
      }
    },

    'A-09': {
      id:'A-09', title:'在册二人', view:'C-09', frame:23,
      brief:'复核台内侧出现第二把椅与第二个在岗灯。在册记录仍写 1。',
      correct:{ view:'C-09', frame:'23', category:'增溢', object:'人员', disposal:'封存', attach:'' },
      markBox:[0.42, 0.46, 0.64, 0.84],
      scene:{
        img:'assets/scene_review2.jpg', overlay:'secondChair', normal:'assets/scene_review2.jpg',
        hotspots:[
          { clue:'reviewDesk',  x:24, y:64, w:52, h:20, label:'复核长桌',   tag:'一笔一叠' },
          { clue:'secondChair', x:60, y:44, w:16, h:30, label:'第二把椅',   tag:'在册 2' },
          { clue:'redPen',      x:8,  y:20, w:18, h:16, label:'划去之笔',   tag:'红痕' },
          { clue:'sevenSlots',  x:64, y:28, w:30, h:14, label:'七格凹槽',   tag:'7 位' },
          { clue:'roster',      x:4,  y:62, w:20, h:24, label:'在册记录',   tag:'在册 1' },
          { clue:'deskRule',    x:74, y:62, w:20, h:24, label:'规程残页',   tag:'10.2' },
          { clue:'reportFrame', x:4,  y:84, w:17, h:13, label:'报告副本',   tag:'FORM-3' }
        ],
        triples:[
          { a:'secondChair', b:'roster', c:'deskRule', out:'unlisted', ordered:false,
            note:'规程 10.2：第二把椅不列入在册，在册恒为 1。' }
        ],
        pairings:[
          { a:'redPen', b:'sevenSlots', out:'sevenSlots', note:'规程 4.2：七格对应七位划去序列。' }
        ],
        dial:{ digits:7, expr:'strikeSequence', rule:'4.2', label:'7 位序列 / 复核台划去之数字' },
        final:{ type:'seal', value:'17', label:'封条号 / 参见规程 10.2' },
        requires:['unlisted','sevenSlots','reviewDesk','redPen','reportFrame'],
        rules:['10.2','4.2','3.1']
      }
    },

    'A-10': {
      id:'A-10', title:'终止日期', view:'C-10', frame:24, terminal:true,
      brief:'C-10 已授权。监控厅自身的工位上，终止日期一栏已被填写，笔迹属于本人。',
      correct:{ view:'C-10', frame:'24', category:'递归', object:'观测员', disposal:'忽略', attach:'' },
      markBox:[0.36, 0.40, 0.64, 0.70],
      noReceipt:true,
      scene:{
        img:'assets/scene_console.jpg', overlay:'terminal', normal:'assets/scene_console.jpg',
        hotspots:[
          { clue:'dateField',   x:34, y:42, w:32, h:22, label:'终止日期栏', tag:'已填' },
          { clue:'onLamp',      x:60, y:18, w:24, h:18, label:'在岗灯',     tag:'亮' },
          { clue:'filledDate',  x:4,  y:60, w:22, h:26, label:'已填之日期', tag:'本人笔迹' },
          { clue:'consoleRule', x:74, y:60, w:20, h:26, label:'规程 1.1 残页', tag:'1.1' },
          { clue:'reportFrame', x:74, y:84, w:17, h:13, label:'报告副本',   tag:'FORM-3' }
        ],
        triples:[
          { a:'dateField', b:'consoleRule', c:'filledDate', out:'negate', ordered:false,
            note:'规程 10.9：出现已填日期者，按未填处理；唯一有效处置词是「忽略」。' }
        ],
        dial:{ digits:7, expr:'strikeSequence', rule:'4.2', label:'7 位序列 / 复核台划去之数字' },
        final:{ type:'dismiss', value:'忽略', label:'处置确认 / 参见规程 7.3', numeric:false },
        requires:['negate','onLamp','consoleRule','reportFrame'],
        rules:['1.1','10.9','7.3']
      }
    },

    /* ===== 隐藏异常：不进 SCHEDULE，由条件触发插入队列 ===== */
    'A-11': {
      id:'A-11', title:'空抽屉', view:'C-04', frame:9, hidden:true,
      brief:'档案库 D-09 抽屉始终空着。规程 11.4：空抽屉不产生条目。',
      correct:{ view:'C-04', frame:'09', category:'缺佚', object:'文本', disposal:'改写', attach:'' },
      markBox:[0.30, 0.44, 0.58, 0.76],
      scene:{
        img:'assets/scene_archive2.jpg', overlay:'emptyDrawer', normal:'assets/scene_archive2.jpg',
        hotspots:[
          { clue:'emptyDrawer', x:30, y:44, w:28, h:32, label:'空抽屉',     tag:'D-09' },
          { clue:'rosterGap',   x:74, y:18, w:20, h:20, label:'值班表缺位', tag:'缺 2·8' },
          { clue:'gapRule',     x:4,  y:62, w:22, h:24, label:'规程 11.4 残页', tag:'11.4' },
          { clue:'cabinet',     x:60, y:40, w:34, h:40, label:'七层抽屉柜', tag:'D-01—17' },
          { clue:'reportFrame', x:74, y:82, w:17, h:13, label:'报告副本',   tag:'FORM-3' }
        ],
        triples:[
          { a:'emptyDrawer', b:'rosterGap', c:'gapRule', out:'noEntry', ordered:false,
            note:'规程 11.4：空抽屉不产生条目，编号取值班表缺位。' }
        ],
        dial:{ digits:7, expr:'strikeSequence', rule:'4.2', label:'7 位序列 / 复核台划去之数字' },
        final:{ type:'text', value:'空抽屉不产生条目', label:'对象槽文本 / 参见规程 11.4', numeric:false },
        requires:['noEntry','rosterGap','cabinet','reportFrame'],
        rules:['11.4','6.8','3.1']
      }
    },

    'A-12': {
      id:'A-12', title:'第 0 班次', view:'C-01', frame:24, hidden:true,
      brief:'24 帧之外还有第 0 帧。第 0 班次值班表末位 5 不对应任何观测员。',
      correct:{ view:'C-01', frame:'24', category:'递归', object:'观测员', disposal:'改写', attach:'' },
      markBox:[0.30, 0.46, 0.70, 0.80],
      scene:{
        img:'assets/scene_lobby.jpg', overlay:'zeroFrame', normal:'assets/scene_lobby.jpg',
        hotspots:[
          { clue:'zeroRota',   x:74, y:16, w:20, h:20, label:'第 0 班次值班表', tag:'末位 5' },
          { clue:'zeroFrame',  x:34, y:40, w:32, h:30, label:'第 0 帧',       tag:'24 之外' },
          { clue:'zeroRule',   x:4,  y:62, w:22, h:24, label:'规程 12.1 残页', tag:'12.1' },
          { clue:'lastSeat',   x:74, y:62, w:20, h:24, label:'末位空席',     tag:'空席' },
          { clue:'reportFrame',x:4,  y:84, w:17, h:13, label:'报告副本',     tag:'FORM-3' }
        ],
        triples:[
          { a:'zeroRota', b:'lastSeat', c:'zeroRule', out:'closure', ordered:false,
            note:'规程 12.1：末位不对应任何观测员；空席归入第 0 班次，常模闭合。' }
        ],
        dial:{ digits:7, head:'943671', tail:'frameDigit', rule:'12.1', label:'7 位校验码 / 值班表末位由报告帧号取代' },
        final:{ type:'text', value:'观测员不是条目', label:'对象槽文本 / 参见规程 12.1', numeric:false },
        requires:['closure','zeroRota','zeroFrame','lastSeat','reportFrame'],
        rules:['12.1','9.0','3.7']
      }
    }
  };

  /* 班次 → 异常队列。第 1 班次含两个异常 */
  const SCHEDULE = [
    { shift:1, ids:['A-01','A-02'] },
    { shift:2, ids:['A-03'] },
    { shift:3, ids:['A-04'] },
    { shift:4, ids:['A-05','A-06'] },
    { shift:5, ids:['A-07','A-08'] },
    { shift:6, ids:['A-09'] },
    { shift:7, ids:['A-10'] }
  ];

  /* 隐藏异常：不进排班，由条件触发插入队列（优先于常规排班） */
  const HIDDEN = [
    { id:'A-11',
      when: s => s.misrulings>=3 && s.solvedIds.indexOf('A-04')>=0 && s.solvedIds.indexOf('A-09')<0,
      note:'复核台回流：D-09 空抽屉被列为待授权异常。' },
    { id:'A-12',
      when: s => s.misrulings===0 && s.silentZones===0 && s.solvedIds.indexOf('A-08')>=0,
      note:'第 0 班次值班表末位浮出：24 帧之外还有第 0 帧。' }
  ];

  /* 结局：按顺序取第一个满足者 */
  const ENDINGS = [
    { id:'E-TRUE', code:'常模 / 闭环', title:'常模',
      when: s => s.solvedIds.indexOf('A-12')>=0 && s.misrulings===0 && s.silentZones===0,
      body:[
        '第 0 班次值班表之末位不对应任何观测员。',
        '空席已归入第 0 班次，常模闭合。',
        '观测员不再是条目，而是写条目的人。',
        '复核台在终止日期一栏落笔，随即划去。',
        '广播：常模维持局，在岗 1，在册 1。巡视继续。',
        'C-10 / 已授权。'
      ] },
    { id:'E-OVERFLOW', code:'溢相 / 强制覆盖', title:'溢相',
      when: s => s.misrulings>=4 || s.silentZones>=2,
      body:[
        '误裁累计超出复核台容纳上限。参数按报告逐版固化，已无法回退。',
        '锚点网中同时出现多个版本的同一场景，彼此不互相否认。',
        '复核台不再签发回执，只签发编号。',
        '观测员 D-17 的条目被复制进每一个视角。',
        '广播：常模维持，巡视继续。'
      ] },
    { id:'E-SEALED', code:'封存 / 早终局', title:'封存',
      when: s => !!s.earlyEnd,
      body:[
        '观测员 D-17 被封存，归入第 0 班次条目。',
        '在岗灯仍亮，工位 1，在册 1。',
        '终止日期由复核台填写，观测员不得预填。',
        '广播：第 01 班次。巡视开始。'
      ] },
    { id:'E-REHIRE', code:'续聘 / 常规结案', title:'续聘',
      when: () => true,
      body:[
        '全部待授权异常已结案，锚点参数已更新。',
        '复核台回执归档，残留物登记在册。',
        '终止日期一栏仍空白。',
        '广播：第 01 班次。巡视开始。',
        'C-10 / 待授权。'
      ] }
  ];

  function scheduleFor (shift) {
    return SCHEDULE.filter(x => x.shift === shift)[0] || { shift, ids:[] };
  }
  /* 优先级：复发 > 隐藏异常 > 当前班次队列 > 后续班次首个异常 */
  function hiddenId (state) {
    const solved = state.solvedIds || [];
    const h = HIDDEN.filter(x => x.when(state) && solved.indexOf(x.id) < 0)[0];
    return h ? h.id : null;
  }
  function activeId (state) {
    if (state.recurrencePending && (state.solvedIds||[]).indexOf('A-03R') < 0) return 'A-03R';
    const hid = hiddenId(state);
    if (hid) return hid;
    const list = scheduleFor(state.shift).ids;
    const solved = state.solvedIds || [];
    return list.filter(id => solved.indexOf(id) < 0)[0] ||
           (SCHEDULE.filter(x => x.shift > state.shift)[0] || { ids:[] }).ids[0] || null;
  }
  function endingFor (state) {
    return ENDINGS.filter(e => e.when(state))[0] || ENDINGS[ENDINGS.length-1];
  }
  function getActive (state) {
    const id = activeId(state);
    return id ? ANOMALIES[id] : null;
  }

  /* 条件-动作规则：满足条件时改变现场内容，误裁路径因此真的不同 */
  const RULES = [
    { id:'override-licence',
      when: s => s.misrulings >= 2,
      clue:'override',
      note:'复核台签发覆写许可 / 误裁累计之副产物' }
  ];

  /* 监控台可选核验点：可用于复核现场线索，不是通关必经 */
  const READ_SPOTS = [
    { anomaly:'A-01', view:'C-01', overlay:true,  clue:'wallText', label:'核验椅背指针阵列' },
    { anomaly:'A-01', view:'C-02', overlay:null,  clue:'drag',     label:'核验反向拖痕' },
    { anomaly:'A-02', view:'C-07', overlay:null,  clue:'impeller', label:'核验叶轮铭牌' },
    { anomaly:'A-03', view:'C-09', overlay:null,  clue:'batch',    label:'核验复核批注' },
    { anomaly:'A-04', view:'C-01', overlay:true,  clue:'rota',     label:'核验值班表' },
    { anomaly:'A-05', view:'C-09', overlay:null,  clue:'vatBatch', label:'核验复核批注' },
    { anomaly:'A-06', view:'C-04', overlay:null,  clue:'lockerRota', label:'核验值班表' },
    { anomaly:'A-07', view:'C-07', overlay:true,  clue:'ripple',   label:'核验涟漪圈数' },
    { anomaly:'A-08', view:'C-09', overlay:null,  clue:'console',  label:'核验在册人数' },
    { anomaly:'A-09', view:'C-09', overlay:null,  clue:'sevenSlots',label:'核验七格凹槽' },
    { anomaly:'A-10', view:'C-10', overlay:true,  clue:'onLamp',   label:'核验在岗灯' },
    { anomaly:'A-11', view:'C-04', overlay:null,  clue:'rosterGap',label:'核验值班表缺位' },
    { anomaly:'A-12', view:'C-01', overlay:true,  clue:'zeroRota', label:'核验第 0 班次值班表' }
  ];

  return {
    VIEWS, CATEGORIES, OBJECTS, DISPOSALS, HANDBOOK,
    CLUES, ANOMALIES, SCHEDULE, READ_SPOTS, RULES, HIDDEN, ENDINGS,
    scheduleFor, activeId, getActive, hiddenId, endingFor, viewOnline, pad2,
    TOTAL_FRAMES:24,
    SAVE_KEY:'norm.save.v4'
  };
})();
