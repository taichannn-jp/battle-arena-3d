/* ================= 対戦中の画面を塞がない ================= */
/* 擬音の大きな文字は対戦中は出さない(PVだけ)。撃破・告知・ダメージ数字は小さく、端寄りに。 */
var tidyOnomato0=spawnOnomato;
spawnOnomato=function(){if(game.mode==="opening")return tidyOnomato0.apply(this,arguments);};
var tidyBigWord0=bigWord;
bigWord=function(txt,ms,cls){
  if(game.mode==="opening")return tidyBigWord0.apply(this,arguments);
  tidyBigWord0.call(this,txt,Math.min(ms||900,900),(cls?cls+" ":"")+"mini");
  var el=$("bigWord");if(el)el.style.fontSize=Math.round(clamp(Math.min(window.innerWidth,window.innerHeight)*0.052,16,24))+"px";
};
var tidyDmg0=spawnDmgNum;
spawnDmgNum=function(){
  var layer=$("dmgLayer"),last=layer&&layer.lastChild;
  tidyDmg0.apply(this,arguments);
  var el=layer&&layer.lastChild;
  if(el&&el!==last)el.style.fontSize=Math.max(12,Math.round(parseFloat(el.style.fontSize)*0.65))+"px";
};
(function(){
  var css=document.createElement("style");
  css.textContent=[
    "#bigWord.mini{top:calc(env(safe-area-inset-top,0px) + 46px);-webkit-text-stroke-width:.16em;filter:none}",
    "#bigWord.mini.show{animation:bigWordMini var(--bw,.9s) ease-out forwards}",
    "@keyframes bigWordMini{0%{opacity:0;transform:translate(-50%,0) scale(1.25)}14%,75%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-4px) scale(1)}}",
    "#banner{top:15%!important;font-size:clamp(18px,6vh,30px)!important;text-shadow:2px 2px 0 rgba(0,0,0,.7)!important}",
    "#comboHud .num{font-size:clamp(18px,4.4vh,26px)!important}",
    "@media (orientation:portrait){#bigWord.mini{top:24%}}"
  ].join("");
  document.head.appendChild(css);
})();
