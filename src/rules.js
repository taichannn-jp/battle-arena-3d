/* ================= ルールは横に送る大きなカード ================= */
(function(){
  var bar=$("rulesBar"),menu=$("menu"),nav=document.createElement("div");
  if(!bar||!menu)return;
  nav.id="rulesNav";
  nav.innerHTML='<b>ルール</b><span>左右にスワイプ</span><button type="button" aria-label="前のルール項目">‹</button><button type="button" aria-label="次のルール項目">›</button>';
  menu.insertBefore(nav,bar);
  var prev=nav.querySelectorAll("button")[0],next=nav.querySelectorAll("button")[1];
  function sync(){
    prev.disabled=bar.scrollLeft<4;
    next.disabled=bar.scrollLeft>bar.scrollWidth-bar.clientWidth-4;
  }
  function move(d){
    var c=bar.querySelector(".optRow");if(!c)return;
    var w=c.getBoundingClientRect().width+8,n=Math.max(1,Math.floor(bar.clientWidth/w));
    bar.scrollBy({left:d*w*n,behavior:"smooth"});
  }
  prev.addEventListener("click",function(){audio();SFX.select();move(-1);});
  next.addEventListener("click",function(){audio();SFX.select();move(1);});
  bar.addEventListener("scroll",sync,{passive:true});
  /* 開閉・画面の回転・隠れていた画面が出た時に矢印の状態を取り直す */
  new ResizeObserver(sync).observe(bar);
  var css=document.createElement("style");
  css.textContent=[
    /* 閉じている時の下の帯も、指で押しやすい大きさに */
    "#bottomBar #stageGrid .schip{min-height:42px;font-size:13.5px;padding:8px 14px 8px 12px}#bottomBar #rulesBtn{min-height:46px;font-size:15px}",
    "#rulesNav{display:none;flex:none;align-items:center;gap:8px}",
    "#menu:has(#rulesBar.open) #rulesNav{display:flex}",
    "#rulesNav b{font-size:16px;font-weight:900;font-style:italic;letter-spacing:.12em;color:#ffd34d}",
    "#rulesNav span{flex:1;font-size:12px;font-weight:800;color:#aeb7ca}",
    "#rulesNav button{width:56px;height:38px;border:0;border-radius:8px;background:rgba(28,33,45,.96);color:#fff;font-size:26px;line-height:1;font-weight:900}",
    "#rulesNav button:disabled{opacity:.3}",
    "#rulesBar.open{flex-wrap:nowrap;align-items:stretch;gap:8px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scroll-padding:0 10px;",
    "touch-action:pan-x;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scrollbar-width:none;padding:8px 10px}",
    "#rulesBar .optRow{flex:0 0 min(258px,74vw);flex-direction:column;align-items:stretch;justify-content:flex-start;gap:6px;",
    "scroll-snap-align:start;background:rgba(22,26,37,.96);border-radius:10px;padding:8px}",
    "#rulesBar .optRow:has(#diffSeg){flex-basis:min(330px,86vw)}",
    "#rulesBar .optRow .lab{font-size:16px;letter-spacing:.08em;color:#fff;text-align:center}",
    "#rulesBar .optRow .seg{display:grid;grid-template-columns:repeat(2,1fr);grid-auto-rows:minmax(50px,1fr);gap:5px;flex:1}",
    "#rulesBar #modeSeg,#rulesBar #stockSeg{grid-template-columns:repeat(3,1fr)}",
    "#rulesBar #diffSeg{grid-template-columns:repeat(3,1fr)}",
    "#rulesBar .seg button,#rulesBar #diffSeg.wrap6 button{min-height:50px;min-width:0;padding:4px 3px;font-size:15px;line-height:1.25;white-space:normal;",
    "clip-path:none;border-radius:8px;background:rgba(48,55,72,.95)}",
    "#rulesBar .seg button.sel,#rulesBar #diffSeg.wrap6 button.sel{background:#ffd34d;color:#171106}",
    "#rulesBar #diffSeg.wrap6 button{font-size:14px;white-space:nowrap;padding:4px 0}",
    "#rulesBar .volWrap{display:flex;flex-direction:column;justify-content:space-between;gap:4px;flex:1}",
    "#rulesBar .volWrap .volSlider{width:100%;height:34px;margin:0}",
    "#rulesBar .volWrap .volVal{text-align:center;font-size:15px}",
    "#rulesBar .volWrap .seg{flex:none;grid-auto-rows:50px}",
    "@media (max-height:700px){#menu:has(#rulesBar.open) #rosterWrap{display:none}}",
    /* 背の低い横画面は上が狭いので、小窓がルール欄に被らないよう畳む */
    "@media (max-height:520px) and (orientation:landscape){#menu:has(#rulesBar.open) #detailCol,#menu:has(#rulesBar.open) #stagePreview,#menu:has(#rulesBar.open) #allBtn{display:none}}"
  ].join("");
  document.head.appendChild(css);
  sync();
})();
