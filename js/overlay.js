/* 常模 / NORM — 异常几何覆盖层：只叠加"多一件 / 少一刻度 / 影子错位 / 递归门框" */
NORM.Overlay = (function () {
  const AMBER = '#c8a44a', INK = '#c4d2c6', RED = '#9c4b42';
  const W = 960, H = 540;

  function canvas (c, type) {
    c.save();
    if (type === 'chair00') {
      const x=866, y=415;
      c.strokeStyle=AMBER; c.lineWidth=3.4; c.globalAlpha=.92;
      c.beginPath();
      c.moveTo(x-24,y); c.lineTo(x-24,y-64); c.moveTo(x+24,y); c.lineTo(x+24,y-64);
      c.moveTo(x-24,y-64); c.lineTo(x+24,y-64); c.moveTo(x-24,y-32); c.lineTo(x+24,y-32);
      c.moveTo(x-24,y); c.lineTo(x-31,y+40); c.moveTo(x+24,y); c.lineTo(x+31,y+40); c.stroke();
      c.font='19px "Noto Sans Mono",monospace'; c.fillStyle=AMBER; c.textAlign='center';
      c.fillText('00',x,y-78);
      c.globalAlpha=.16; c.fillStyle=AMBER; c.fillRect(x-38,y-92,76,116);
    } else if (type === 'shadow') {
      c.globalAlpha=.72; c.strokeStyle=INK; c.lineWidth=3;
      const x=470,y=330;
      c.beginPath(); c.arc(x,y,11,0,7); c.moveTo(x,y+11); c.lineTo(x,y+62);
      c.moveTo(x,y+24); c.lineTo(x-24,y+46); c.moveTo(x,y+24); c.lineTo(x+24,y+46);
      c.moveTo(x,y+62); c.lineTo(x-16,y+98); c.moveTo(x,y+62); c.lineTo(x+16,y+98); c.stroke();
      c.globalAlpha=.34; c.strokeStyle=AMBER; c.lineWidth=4;
      const sx=374;
      c.beginPath(); c.arc(sx,y,11,0,7); c.moveTo(sx,y+11); c.lineTo(sx,y+62);
      c.moveTo(sx,y+24); c.lineTo(sx-24,y+46); c.moveTo(sx,y+24); c.lineTo(sx+24,y+46);
      c.moveTo(sx,y+62); c.lineTo(sx-16,y+98); c.moveTo(sx,y+62); c.lineTo(sx+16,y+98); c.stroke();
      c.globalAlpha=.8; c.fillStyle=AMBER; c.font='13px "Noto Sans Mono",monospace';
      c.textAlign='left'; c.fillText('影子 3 帧',sx-30,y+122);
    } else if (type === 'negzero' || type === 'negzeroR') {
      const rec = type==='negzeroR';
      c.fillStyle='rgba(6,12,10,.9)'; c.fillRect(596,220,96,52);
      c.strokeStyle=rec?RED:AMBER; c.lineWidth=rec?2.4:1.6; c.strokeRect(596,220,96,52);
      c.font='34px "Noto Sans Mono",monospace'; c.fillStyle=rec?RED:AMBER; c.textAlign='center';
      c.fillText(rec?'0':'-0',644,259);
      c.font='15px "Noto Sans Mono",monospace'; c.fillText('↑↓',644,292);
      if (rec) { c.font='11px "Noto Sans Mono",monospace'; c.fillText('复发',644,310); }
    } else if (type === 'drawer') {
      const x=300,y=400;
      c.fillStyle='rgba(8,14,11,.94)'; c.fillRect(x,y,190,44);
      c.strokeStyle=AMBER; c.lineWidth=2; c.strokeRect(x,y,190,44);
      c.fillStyle='#cbd0c6'; c.fillRect(x+14,y-12,160,16);
      c.fillStyle=AMBER; c.font='14px "Noto Sans Mono",monospace'; c.textAlign='left';
      c.fillText('D-17 / 班次 -7',x+16,y+28);
    } else if (type === 'vat13') {
      const x=330,y=170;
      c.fillStyle='rgba(6,12,10,.86)'; c.fillRect(x,y,300,64);
      c.strokeStyle=AMBER; c.lineWidth=1.6; c.strokeRect(x,y,300,64);
      c.font='17px "Noto Sans Mono",monospace'; c.fillStyle=AMBER; c.textAlign='left';
      c.fillText('13 >',x+12,y+40);
      for(let i=0;i<7;i++){
        c.strokeRect(x+66+i*32,y+18,25,28);
        c.fillStyle='rgba(200,164,74,.18)'; c.fillRect(x+66+i*32,y+18,25,28);
        c.strokeStyle=AMBER;
      }
    } else if (type === 'locker17') {
      const x=400,y=210;
      c.fillStyle='rgba(8,14,11,.92)'; c.fillRect(x,y,86,150);
      c.strokeStyle=AMBER; c.lineWidth=2; c.strokeRect(x,y,86,150);
      c.beginPath(); c.moveTo(x,y); c.lineTo(x-34,y-16); c.lineTo(x-34,y+134); c.lineTo(x,y+150); c.stroke();
      c.strokeStyle=INK; c.lineWidth=2.6; c.globalAlpha=.8;
      c.beginPath();
      c.moveTo(x+43,y+30); c.lineTo(x+26,y+48); c.lineTo(x+60,y+48); c.lineTo(x+43,y+30);
      c.moveTo(x+43,y+48); c.lineTo(x+43,y+104); c.moveTo(x+43,y+60); c.lineTo(x+24,y+76);
      c.moveTo(x+43,y+60); c.lineTo(x+62,y+76); c.stroke();
      c.globalAlpha=1; c.fillStyle=AMBER; c.font='15px "Noto Sans Mono",monospace'; c.textAlign='left';
      c.fillText('17',x+12,y+142); c.fillText('D-09',x-32,y-22);
    } else if (type === 'still') {
      c.strokeStyle=AMBER; c.lineWidth=1.6; c.globalAlpha=.85;
      c.setLineDash([6,5]); c.strokeRect(396,222,168,168); c.setLineDash([]);
      c.beginPath(); c.arc(480,306,58,0,7); c.stroke();
      c.globalAlpha=.5; c.lineWidth=2;
      for(let i=0;i<4;i++){ c.beginPath(); c.ellipse(480,452,60+i*34,10+i*5,0,0,7); c.stroke(); }
      c.globalAlpha=1; c.fillStyle=AMBER; c.font='13px "Noto Sans Mono",monospace'; c.textAlign='center';
      c.fillText('静止帧',480,212);
    } else if (type === 'camera') {
      c.strokeStyle=AMBER; c.lineWidth=2; c.globalAlpha=.9;
      const x=300,y=170,w=360,h=220;
      const seg=26;
      [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]].forEach(([px,py,dx,dy])=>{
        c.beginPath(); c.moveTo(px+dx*seg,py); c.lineTo(px,py); c.lineTo(px,py+dy*seg); c.stroke();
      });
      c.globalAlpha=.2; c.fillStyle=AMBER; c.fillRect(x,y,w,h);
      c.globalAlpha=.85; c.lineWidth=2;
      c.strokeRect(410,300,140,64);
      c.fillStyle=AMBER; c.fillRect(476,286,8,8);
      c.font='13px "Noto Sans Mono",monospace'; c.textAlign='center';
      c.fillText('C-10 / D-17',480,390);
    } else if (type === 'secondChair') {
      // 复核台内侧：桌后第二把椅 + 第二个在岗灯
      const x=660,y=360;
      c.strokeStyle=AMBER; c.lineWidth=3.2; c.globalAlpha=.9;
      c.beginPath();
      c.moveTo(x-24,y); c.lineTo(x-24,y-70); c.moveTo(x+24,y); c.lineTo(x+24,y-70);
      c.moveTo(x-24,y-70); c.lineTo(x+24,y-70); c.moveTo(x-24,y-34); c.lineTo(x+24,y-34);
      c.moveTo(x-24,y); c.lineTo(x-32,y+42); c.moveTo(x+24,y); c.lineTo(x+32,y+42); c.stroke();
      c.fillStyle=AMBER; c.fillRect(x-6,y-94,12,12);
      c.globalAlpha=.85; c.font='13px "Noto Sans Mono",monospace'; c.textAlign='center';
      c.fillText('在册 2',x,y+62);
      c.globalAlpha=.14; c.fillRect(x-40,y-104,80,140);
    } else if (type === 'terminal') {
      // 终止日期栏被填写
      const x=380,y=250;
      c.fillStyle='rgba(8,14,11,.94)'; c.fillRect(x,y,200,96);
      c.strokeStyle=RED; c.lineWidth=2; c.strokeRect(x,y,200,96);
      c.fillStyle=INK; c.font='12px "Noto Sans Mono",monospace'; c.textAlign='left';
      c.fillText('终止日期',x+12,y+24);
      c.strokeStyle=RED; c.lineWidth=1; c.beginPath(); c.moveTo(x+12,y+32); c.lineTo(x+188,y+32); c.stroke();
      c.fillStyle=RED; c.font='21px "Noto Sans Mono",monospace';
      c.fillText('01 / 00',x+12,y+68);
      c.font='11px "Noto Sans Mono",monospace'; c.fillText('本人笔迹',x+120,y+86);
    } else if (type === 'emptyDrawer') {
      const x=380,y=280;
      c.fillStyle='rgba(6,12,10,.82)'; c.fillRect(x,y,220,70);
      c.strokeStyle=AMBER; c.lineWidth=2; c.setLineDash([7,5]); c.strokeRect(x,y,220,70); c.setLineDash([]);
      c.fillStyle=AMBER; c.font='15px "Noto Sans Mono",monospace'; c.textAlign='left';
      c.fillText('D-09 / 空',x+14,y+42);
      c.font='11px "Noto Sans Mono",monospace'; c.fillText('不产生条目',x+140,y+42);
    } else if (type === 'zeroFrame') {
      c.strokeStyle=AMBER; c.lineWidth=1.6; c.globalAlpha=.8;
      c.setLineDash([8,6]); c.strokeRect(300,180,360,220); c.setLineDash([]);
      c.fillStyle='rgba(6,12,10,.86)'; c.fillRect(408,252,144,76);
      c.strokeStyle=AMBER; c.lineWidth=2; c.strokeRect(408,252,144,76);
      c.fillStyle=AMBER; c.font='30px "Noto Sans Mono",monospace'; c.textAlign='center';
      c.fillText('第 0 帧',480,296);
      c.font='12px "Noto Sans Mono",monospace'; c.fillText('末位 5 / 空席',480,346);
      c.globalAlpha=.35; c.fillRect(300,180,360,220);
    }
    c.restore();
  }

  /* SVG 版：逻辑坐标 1600×900 */
  function svg (type) {
    const k=1600/W, j=900/H;
    if (type === 'chair00') {
      const x=866*k,y=415*j;
      return '<g opacity=".92"><path d="M'+(x-40)+' '+y+' L'+(x-40)+' '+(y-107)+
        ' M'+(x+40)+' '+y+' L'+(x+40)+' '+(y-107)+
        ' M'+(x-40)+' '+(y-107)+' L'+(x+40)+' '+(y-107)+
        ' M'+(x-40)+' '+(y-53)+' L'+(x+40)+' '+(y-53)+
        ' M'+(x-40)+' '+y+' L'+(x-52)+' '+(y+67)+
        ' M'+(x+40)+' '+y+' L'+(x+52)+' '+(y+67)+
        '" stroke="'+AMBER+'" stroke-width="5" fill="none"/>' +
        '<text x="'+x+'" y="'+(y-128)+'" fill="'+AMBER+'" font-size="31" font-family="monospace" text-anchor="middle">00</text>' +
        '<rect x="'+(x-63)+'" y="'+(y-153)+'" width="126" height="193" fill="'+AMBER+'" opacity=".12"/></g>';
    }
    if (type === 'shadow') {
      const x=470*k,y=330*j,sx=374*k;
      function man(px,col,op){
        return '<g opacity="'+op+'" stroke="'+col+'" stroke-width="5" fill="none">'+
          '<circle cx="'+px+'" cy="'+y+'" r="18"/>'+
          '<path d="M'+px+' '+(y+18)+' L'+px+' '+(y+103)+
          ' M'+px+' '+(y+40)+' L'+(px-40)+' '+(y+77)+' M'+px+' '+(y+40)+' L'+(px+40)+' '+(y+77)+
          ' M'+px+' '+(y+103)+' L'+(px-27)+' '+(y+163)+' M'+px+' '+(y+103)+' L'+(px+27)+' '+(y+163)+'"/></g>';
      }
      return man(x,INK,.7)+man(sx,AMBER,.38)+
        '<text x="'+(sx-50)+'" y="'+(y+203)+'" fill="'+AMBER+'" font-size="21" font-family="monospace" opacity=".8">影子 3 帧</text>';
    }
    if (type==='negzero'||type==='negzeroR') {
      const rec=type==='negzeroR', col=rec?RED:AMBER;
      const x=596*k,y=220*j;
      return '<g><rect x="'+x+'" y="'+y+'" width="'+(96*k)+'" height="'+(52*j)+'" fill="rgba(6,12,10,.9)" stroke="'+col+'" stroke-width="'+(rec?4:3)+'"/>'+
        '<text x="'+(x+48*k)+'" y="'+(y+65)+'" fill="'+col+'" font-size="56" font-family="monospace" text-anchor="middle">'+(rec?'0':'-0')+'</text>'+
        '<text x="'+(x+48*k)+'" y="'+(y+120)+'" fill="'+col+'" font-size="25" font-family="monospace" text-anchor="middle">↑↓</text>'+
        (rec?'<text x="'+(x+48*k)+'" y="'+(y+150)+'" fill="'+col+'" font-size="18" font-family="monospace" text-anchor="middle">复发</text>':'')+'</g>';
    }
    if (type==='drawer') {
      const x=300*k,y=400*j;
      return '<g><rect x="'+x+'" y="'+y+'" width="'+(190*k)+'" height="'+(44*j)+'" fill="rgba(8,14,11,.94)" stroke="'+AMBER+'" stroke-width="3"/>'+
        '<rect x="'+(x+14*k)+'" y="'+(y-20)+'" width="'+(160*k)+'" height="26" fill="#cbd0c6"/>'+
        '<text x="'+(x+16*k)+'" y="'+(y+47)+'" fill="'+AMBER+'" font-size="22" font-family="monospace">D-17 / 班次 -7</text></g>';
    }
    if (type==='vat13') {
      const x=330*k,y=170*j;
      let s='<g><rect x="'+x+'" y="'+y+'" width="'+(300*k)+'" height="'+(64*j)+'" fill="rgba(6,12,10,.86)" stroke="'+AMBER+'" stroke-width="2.5"/>'+
        '<text x="'+(x+20)+'" y="'+(y+67)+'" fill="'+AMBER+'" font-size="28" font-family="monospace">13 &gt;</text>';
      for(let i=0;i<7;i++) s+='<rect x="'+(x+110+i*53)+'" y="'+(y+30)+'" width="42" height="47" fill="'+AMBER+'" fill-opacity=".18" stroke="'+AMBER+'" stroke-width="2"/>';
      return s+'</g>';
    }
    if (type==='locker17') {
      const x=400*k,y=210*j;
      return '<g><rect x="'+x+'" y="'+y+'" width="'+(86*k)+'" height="'+(150*j)+'" fill="rgba(8,14,11,.92)" stroke="'+AMBER+'" stroke-width="3"/>'+
        '<path d="M'+x+' '+y+' L'+(x-57)+' '+(y-27)+' L'+(x-57)+' '+(y+223)+' L'+x+' '+(y+250)+'" stroke="'+AMBER+'" stroke-width="3" fill="none"/>'+
        '<path d="M'+(x+72)+' '+(y+50)+' L'+(x+43)+' '+(y+80)+' L'+(x+100)+' '+(y+80)+' L'+(x+72)+' '+(y+50)+
        ' M'+(x+72)+' '+(y+80)+' L'+(x+72)+' '+(y+173)+' M'+(x+72)+' '+(y+100)+' L'+(x+40)+' '+(y+127)+
        ' M'+(x+72)+' '+(y+100)+' L'+(x+104)+' '+(y+127)+'" stroke="'+INK+'" stroke-width="4" fill="none" opacity=".8"/>'+
        '<text x="'+(x+20)+'" y="'+(y+237)+'" fill="'+AMBER+'" font-size="25" font-family="monospace">17</text>'+
        '<text x="'+(x-53)+'" y="'+(y-37)+'" fill="'+AMBER+'" font-size="25" font-family="monospace">D-09</text></g>';
    }
    if (type==='still') {
      const x=396*k,y=222*j;
      let s='<g stroke="'+AMBER+'" fill="none">'+
        '<rect x="'+x+'" y="'+y+'" width="'+(168*k)+'" height="'+(168*j)+'" stroke-width="3" stroke-dasharray="10 8" opacity=".85"/>'+
        '<circle cx="'+(480*k)+'" cy="'+(306*j)+'" r="97" stroke-width="3" opacity=".85"/>';
      for(let i=0;i<4;i++) s+='<ellipse cx="'+(480*k)+'" cy="'+(452*j)+'" rx="'+(60+i*34)*k+'" ry="'+(10+i*5)*j+'" stroke-width="3" opacity=".5"/>';
      return s+'</g><text x="'+(480*k)+'" y="'+(212*j)+'" fill="'+AMBER+'" font-size="22" font-family="monospace" text-anchor="middle">静止帧</text>';
    }
    if (type==='camera') {
      const x=300*k,y=170*j,w=360*k,h=220*j,seg=44;
      let s='<g stroke="'+AMBER+'" stroke-width="3" fill="none" opacity=".9">';
      [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]].forEach(([px,py,dx,dy])=>{
        s+='<path d="M'+(px+dx*seg)+' '+py+' L'+px+' '+py+' L'+px+' '+(py+dy*seg)+'"/>';
      });
      return s+'</g><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+AMBER+'" opacity=".2"/>'+
        '<rect x="'+(410*k)+'" y="'+(300*j)+'" width="'+(140*k)+'" height="'+(64*j)+'" fill="none" stroke="'+AMBER+'" stroke-width="3" opacity=".85"/>'+
        '<rect x="'+(476*k)+'" y="'+(286*j)+'" width="13" height="13" fill="'+AMBER+'"/>'+
        '<text x="'+(480*k)+'" y="'+(390*j)+'" fill="'+AMBER+'" font-size="22" font-family="monospace" text-anchor="middle">C-10 / D-17</text>';
    }
    if (type==='secondChair') {
      const x=660*k,y=360*j;
      return '<g opacity=".9"><path d="M'+(x-40)+' '+y+' L'+(x-40)+' '+(y-117)+
        ' M'+(x+40)+' '+y+' L'+(x+40)+' '+(y-117)+
        ' M'+(x-40)+' '+(y-117)+' L'+(x+40)+' '+(y-117)+
        ' M'+(x-40)+' '+(y-57)+' L'+(x+40)+' '+(y-57)+
        ' M'+(x-40)+' '+y+' L'+(x-53)+' '+(y+70)+' M'+(x+40)+' '+y+' L'+(x+53)+' '+(y+70)+
        '" stroke="'+AMBER+'" stroke-width="5" fill="none"/>'+
        '<rect x="'+(x-10)+'" y="'+(y-157)+'" width="20" height="20" fill="'+AMBER+'"/>'+
        '<rect x="'+(x-67)+'" y="'+(y-173)+'" width="134" height="233" fill="'+AMBER+'" opacity=".14"/>'+
        '<text x="'+x+'" y="'+(y+103)+'" fill="'+AMBER+'" font-size="22" font-family="monospace" text-anchor="middle">在册 2</text></g>';
    }
    if (type==='terminal') {
      const x=380*k,y=250*j;
      return '<g><rect x="'+x+'" y="'+y+'" width="'+(200*k)+'" height="'+(96*j)+'" fill="rgba(8,14,11,.94)" stroke="'+RED+'" stroke-width="3"/>'+
        '<text x="'+(x+20)+'" y="'+(y+40)+'" fill="'+INK+'" font-size="20" font-family="monospace">终止日期</text>'+
        '<path d="M'+(x+20)+' '+(y+53)+' L'+(x+313)+' '+(y+53)+'" stroke="'+RED+'" stroke-width="2"/>'+
        '<text x="'+(x+20)+'" y="'+(y+113)+'" fill="'+RED+'" font-size="35" font-family="monospace">01 / 00</text>'+
        '<text x="'+(x+200)+'" y="'+(y+143)+'" fill="'+RED+'" font-size="18" font-family="monospace">本人笔迹</text></g>';
    }
    if (type==='emptyDrawer') {
      const x=380*k,y=280*j;
      return '<g><rect x="'+x+'" y="'+y+'" width="'+(220*k)+'" height="'+(70*j)+'" fill="rgba(6,12,10,.82)" stroke="'+AMBER+'" stroke-width="3" stroke-dasharray="12 8"/>'+
        '<text x="'+(x+23)+'" y="'+(y+70)+'" fill="'+AMBER+'" font-size="25" font-family="monospace">D-09 / 空</text>'+
        '<text x="'+(x+233)+'" y="'+(y+70)+'" fill="'+AMBER+'" font-size="18" font-family="monospace">不产生条目</text></g>';
    }
    if (type==='zeroFrame') {
      const x=300*k,y=180*j;
      return '<g><rect x="'+x+'" y="'+y+'" width="'+(360*k)+'" height="'+(220*j)+'" fill="'+AMBER+'" opacity=".12" stroke="'+AMBER+'" stroke-width="3" stroke-dasharray="13 10"/>'+
        '<rect x="'+(408*k)+'" y="'+(252*j)+'" width="'+(144*k)+'" height="'+(76*j)+'" fill="rgba(6,12,10,.86)" stroke="'+AMBER+'" stroke-width="3"/>'+
        '<text x="'+(480*k)+'" y="'+(296*j)+'" fill="'+AMBER+'" font-size="40" font-family="monospace" text-anchor="middle">第 0 帧</text>'+
        '<text x="'+(480*k)+'" y="'+(346*j)+'" fill="'+AMBER+'" font-size="20" font-family="monospace" text-anchor="middle">末位 5 / 空席</text></g>';
    }
    return '';
  }

  return { canvas, svg };
})();
