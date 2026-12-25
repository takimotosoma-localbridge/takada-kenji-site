/* 高田けんじ公式サイト：microCMS連携（読み取り専用キー）。取得に失敗しても元の表示のまま動きます */
(function(){
var BASE='https://takadakenji.microcms.io/api/v1/';
var KEY='JIwlR49iytt4MvTxV4mA1A442hX8VOOkleHq';
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function br(s){return esc(s).replace(/\r?\n/g,'<br>')}
function get(ep,q){return fetch(BASE+ep+(q||''),{headers:{'X-MICROCMS-API-KEY':KEY}}).then(function(r){if(!r.ok)throw new Error(ep+r.status);return r.json()})}
function list(ep,q){return get(ep,q||'?limit=100').then(function(j){return j.contents||[]}).catch(function(){return null})}
function obj(ep){return get(ep).catch(function(){return null})}
function byOrder(a){return a.slice().sort(function(x,y){return (x.order||0)-(y.order||0)})}
function safeUrl(u){return /^https?:\/\//i.test(u||'')?u:''}
function fillImgs(root){(root||document).querySelectorAll('img[data-i]').forEach(function(e){if(window.IMGS&&IMGS[e.getAttribute('data-i')])e.src=IMGS[e.getAttribute('data-i')]})}

/* 本文HTMLの簡易サニタイズ（script・イベント属性・危険なURLを除去） */
function sanitize(html){
  var d=new DOMParser().parseFromString('<div>'+html+'</div>','text/html');
  var root=d.body.firstChild;
  root.querySelectorAll('script,style,iframe,object,embed,form,link,meta').forEach(function(n){n.remove()});
  root.querySelectorAll('*').forEach(function(n){
    Array.prototype.slice.call(n.attributes).forEach(function(a){
      var k=a.name.toLowerCase(),v=a.value;
      if(k.indexOf('on')===0||k==='style'){n.removeAttribute(a.name);return}
      if((k==='href'||k==='src')&&!/^(https?:|mailto:|#|\/)/i.test(v.trim()))n.removeAttribute(a.name);
    });
    if(n.tagName==='A'){n.setAttribute('target','_blank');n.setAttribute('rel','noopener')}
  });
  return root.innerHTML;
}

/* ---- サイト基本設定 ---- */
function renderSite(s){
  if(!s)return;
  if(s.catchphrase&&$('c-catch'))$('c-catch').innerHTML=br(s.catchphrase.trim());
  if(s.catchTags&&$('c-tags')){
    var tags=String(s.catchTags).split(/[、,，\n]/).map(function(t){return t.trim()}).filter(Boolean);
    if(tags.length)$('c-tags').innerHTML=tags.map(function(t){return '<span style="display:inline-block;background:#f6d94a;color:#1f3550;font-weight:900;font-size:15px;padding:8px 22px;border-radius:999px;margin-left:10px;box-shadow:0 2px 0 #cbb02a">'+esc(t)+'</span>'}).join('');
  }
  if(s.greeting&&$('c-greeting')){
    var ps=String(s.greeting).split(/\n\s*\n|\n/).map(function(t){return t.trim()}).filter(Boolean);
    $('c-greeting').innerHTML=ps.map(function(t,i){return '<p style="margin:0 0 '+(i===ps.length-1?28:20)+'px;font-size:16px;line-height:2.1;text-align:left">'+esc(t)+'</p>'}).join('');
  }
  if(s.closingMessage&&$('c-closing'))$('c-closing').innerHTML=br(s.closingMessage.trim());
  if(safeUrl(s.introVideoUrl)&&$('c-video'))$('c-video').href=s.introVideoUrl;
  var x=safeUrl(s.xUrl),fb=safeUrl(s.facebookUrl);
  document.querySelectorAll('a[aria-label="X"]').forEach(function(a){if(x){a.href=x;a.target='_blank';a.rel='noopener'}});
  document.querySelectorAll('a[aria-label="Facebook"]').forEach(function(a){if(fb){a.href=fb;a.target='_blank';a.rel='noopener'}});
  var map={Instagram:safeUrl(s.instagramUrl),YouTube:safeUrl(s.youtubeUrl),LINE:safeUrl(s.lineUrl)},open=0;
  Object.keys(map).forEach(function(k){
    var sp=document.querySelector('span[aria-label^="'+k+'"]');
    if(map[k]&&sp){
      var a=document.createElement('a');a.href=map[k];a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',k);
      a.style.cssText=sp.style.cssText.replace(/opacity:[^;]*;?/,'').replace(/cursor:[^;]*;?/,'');a.textContent=sp.textContent;sp.replaceWith(a);
    } else if(sp){open++}
  });
  if(!open&&$('c-sns-note'))$('c-sns-note').hidden=true;
  if(s.heroImage&&s.heroImage.url){document.querySelectorAll('img[data-i="hero_new.png"]').forEach(function(i){i.src=s.heroImage.url})}
  if(s.profileImage&&s.profileImage.url){document.querySelectorAll('img[data-i="card_new.png"]').forEach(function(i){i.src=s.profileImage.url})}
}

/* ---- プロフィール ---- */
function renderProfile(p,career){
  if(p&&p.bioIntro&&$('c-bio'))$('c-bio').innerHTML=br(p.bioIntro.trim());
  if($('c-career')&&((career&&career.length)||(p&&p.favorite))){
    var rows=(career?byOrder(career):[]).map(function(c){return [c.period,c.body]});
    if(p&&p.favorite)rows.push(['好きなもの',p.favorite]);
    $('c-career').innerHTML=rows.map(function(r){return '<div class="prow" style="display:flex;flex-wrap:wrap;gap:4px 18px;padding:12px 8px;border-bottom:1px solid #cfe2ef"><div style="flex:0 0 178px;font-weight:700;color:#2b6a9a;letter-spacing:.03em">'+esc(r[0])+'</div><div style="flex:1 1 240px;min-width:0">'+br(r[1])+'</div></div>'}).join('');
  }
  if(p&&p.activities&&$('c-activities')){
    var li=String(p.activities).split(/\n/).map(function(t){return t.trim()}).filter(Boolean);
    if(li.length)$('c-activities').innerHTML=li.map(function(t){return '<li>'+esc(t)+'</li>'}).join('');
  }
  if(p&&$('c-areas')&&(p.domesticAreas||p.universities)){
    var h='';
    if(p.domesticAreas){var n=p.domesticAreas.split('／').length;h+='<div><span style="color:#fbe955;font-weight:900">● 国内勤務（'+n+'地域）</span>　'+esc(p.domesticAreas)+'</div>'}
    if(p.universities){var m=p.universities.split('／').length;h+='<div style="margin-top:8px"><span style="color:#fbe955;font-weight:900">● 講義実施（'+m+'大学）</span>　'+esc(p.universities)+'</div>'}
    $('c-areas').innerHTML=h;
  }
}

/* ---- 高田の歩み ---- */
var EP_LAYOUT=[{},{},{img:'harbor.jpg',alt:'港を望む景色',side:'right'},{img:'cards.jpg',alt:'トランプを手に笑う高田けんじ',side:'left'}];
function renderEpisodes(items){
  if(!items||!items.length||!$('c-episodes'))return;
  var h=byOrder(items).map(function(e,i){
    var L=EP_LAYOUT[i]||{},pad=L.side==='right'?'28px 70px 24px 30px':(L.side==='left'?'28px 30px 24px 70px':'28px 30px 24px');
    var imgStyle='flex:0 1 '+(L.side==='left'?300:340)+'px;width:'+(L.side==='left'?300:340)+'px;max-width:100%;aspect-ratio:'+(L.side==='left'?'3/4':'4/3')+';object-fit:cover;'+(L.side==='left'?'object-position:50% 20%;':'')+'border-radius:16px;box-shadow:0 6px 20px rgba(31,53,80,.25);'+(L.side==='left'?'margin-right':'margin-left')+':-40px;position:relative;z-index:2';
    var img=L.img?'<img data-i="'+L.img+'" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="'+esc(L.alt)+'" style="'+imgStyle+'">':'';
    var card='<div style="flex:1 1 '+(L.img?520:560)+'px;min-width:0;background:#fff;border-radius:6px;box-shadow:0 4px 18px rgba(43,106,154,.14);padding:'+pad+'"><div style="display:flex;align-items:baseline;gap:14px;margin-bottom:14px"><span style="font-family:\'Noto Serif JP\',serif;font-style:italic;font-weight:700;font-size:26px;color:#6fb4d8">ep</span><span style="font-family:\'Noto Serif JP\',serif;font-style:italic;font-weight:900;font-size:50px;line-height:1;color:#e6b800">'+esc(e.ep)+'</span><span style="font-weight:900;font-size:21px;color:#2b6a9a">'+esc(e.title)+'</span></div><p style="margin:0 0 14px;font-size:15px;line-height:2">'+br(e.body)+'</p>'+(e.moreBody?'<details class="more"><summary>もっと見る ▾</summary><p style="margin:0;font-size:15px;line-height:2">'+br(e.moreBody)+'</p></details>':'')+'</div>';
    return '<div style="display:flex;flex-wrap:wrap;gap:0;align-items:center'+(L.side==='right'?';flex-direction:row-reverse':'')+'">'+(L.side==='left'?img+card:img+card)+'</div>';
  }).join('');
  $('c-episodes').innerHTML=h;fillImgs($('c-episodes'));
}

/* ---- 実績数字 ---- */
function renderStats(items){
  if(!items||!items.length||!$('c-stats'))return;
  $('c-stats').innerHTML=byOrder(items).map(function(s){
    return '<div style="background:rgba(255,255,255,.14);border-radius:8px;padding:18px 10px;text-align:center"><div style="font-family:\'Noto Serif JP\',serif;font-weight:900;font-size:40px;line-height:1.2">'+esc(s.value)+'<span style="font-size:16px">'+esc(s.unit)+'</span></div><div style="font-size:13px;margin-top:4px">'+esc(s.label)+(s.sub?'<br>'+esc(s.sub):'')+'</div></div>';
  }).join('');
}

/* ---- 表彰・活動 ---- */
var AW_IMG=['cert_kanra.jpg','cert_ama.jpg'];
function renderAwards(items){
  if(!items||!items.length||!$('c-awards'))return;
  $('c-awards').innerHTML=byOrder(items).map(function(a,i){
    var src=a.image&&a.image.url?a.image.url:null,di=!src&&AW_IMG[i]?AW_IMG[i]:null;
    var img=(src||di)?'<img '+(di?'data-i="'+di+'" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="':'src="'+esc(src)+'"')+' alt="'+esc(a.title)+'" style="width:100%;height:auto;display:block;border-bottom:4px solid #fbe955">':'';
    return '<div style="flex:1 1 420px;min-width:0;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 8px 24px rgba(31,53,80,.14)">'+img+'<div style="padding:20px 24px 24px"><div style="font-size:12px;font-weight:700;color:#2b6a9a;letter-spacing:.08em">'+esc(a.date)+'</div><div style="font-family:\'Noto Serif JP\',serif;font-weight:900;font-size:20px;line-height:1.5;color:#1f4f78;margin:4px 0 8px">'+esc(a.title)+'</div><p style="margin:0;font-size:14px;line-height:1.9;color:#33475b">'+br(a.body)+'</p></div></div>';
  }).join('');
  fillImgs($('c-awards'));
}

/* ---- 政策 ---- */
var PO_IMG=[['talk.jpg','60% 50%'],['friends.jpg','62% 85%'],['kids.jpg','55% 50%']];
function renderPolicies(items){
  if(!items||!items.length||!$('c-policies'))return;
  $('c-policies').innerHTML=byOrder(items).map(function(p,i){
    var im=PO_IMG[i]||PO_IMG[0];
    return '<div style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 16px rgba(43,106,154,.18)"><div style="background:linear-gradient(180deg,#5fb3d6,#2f6c9a);color:#fff;text-align:center;font-weight:900;font-size:30px;padding:14px 8px;letter-spacing:.1em">'+esc(p.label)+'</div><img data-i="'+im[0]+'" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="" style="width:100%;aspect-ratio:1/1;object-fit:cover;object-position:'+im[1]+';display:block"><div style="padding:16px 16px 20px"><p style="margin:0 0 8px;font-weight:900;font-size:17px;line-height:1.6;color:#2b6a9a">'+esc(p.title)+'</p><p style="margin:0;font-size:14px;line-height:1.8">'+br(p.body)+'</p></div></div>';
  }).join('');
  fillImgs($('c-policies'));
}

/* ---- 応援歌 ---- */
function renderSong(s){
  if(!s||!$('c-verses'))return;
  if(s.title&&$('c-song-title'))$('c-song-title').textContent=s.title;
  var ch=s.chorus||'';
  function card(n,v){return '<div style="flex:1 1 380px;min-width:0;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.55);border-radius:16px;padding:30px 24px"><div style="font-family:\'Noto Serif JP\',serif;font-style:italic;font-weight:900;font-size:34px;color:#fbe955;margin-bottom:12px">'+n+'</div><p style="margin:0 0 20px;font-weight:900;font-size:19px;line-height:2;color:#fbe955;white-space:pre-line">'+esc(ch)+'</p><p style="margin:0;font-size:18px;line-height:2.2;font-weight:500;white-space:pre-line">'+esc(v)+'</p></div>'}
  var h='';if(s.verse1)h+=card(1,s.verse1);if(s.verse2)h+=card(2,s.verse2);
  if(h)$('c-verses').innerHTML=h;
  if(ch&&$('c-chorus-end'))$('c-chorus-end').textContent=ch;
}

/* ---- 活動報告 ---- */
function fmtDate(d){if(!d)return '';var t=new Date(d);if(isNaN(t))return esc(d);var j=new Date(t.getTime()+9*3600000);return j.getUTCFullYear()+'.'+String(j.getUTCMonth()+1).padStart(2,'0')+'.'+String(j.getUTCDate()).padStart(2,'0')}
function catVal(c){return Array.isArray(c)?c[0]:c}
var NEWS=[];
function newsCard(n){
  var th=n.thumbnail&&n.thumbnail.url?'<img src="'+esc(n.thumbnail.url)+'?w=640&fit=crop&h=360" alt="" loading="lazy" style="width:100%;aspect-ratio:16/9;object-fit:cover;display:block">':'<div style="width:100%;aspect-ratio:16/9;background:linear-gradient(135deg,#5fb3d6,#2f6c9a);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;letter-spacing:.1em">高田けんじ</div>';
  return '<a href="#news-'+esc(n.id)+'" data-news="'+esc(n.id)+'" style="display:block;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 16px rgba(43,106,154,.18);text-decoration:none;color:#1f3550">'+th+'<div style="padding:16px 18px 20px"><div style="display:flex;gap:10px;align-items:center;font-size:12px;margin-bottom:8px"><span style="color:#5b6b85;font-weight:700">'+fmtDate(n.date)+'</span><span style="background:#2b6a9a;color:#fff;padding:2px 10px;border-radius:999px;font-weight:700">'+esc(catVal(n.category))+'</span></div><div style="font-weight:900;font-size:16px;line-height:1.7;color:#1f4f78">'+esc(n.title)+'</div></div></a>';
}
function renderNews(items){
  var sec=$('news');if(!sec)return;
  if(!items||!items.length){sec.hidden=true;return}
  NEWS=items;sec.hidden=false;
  var shown=6;
  function draw(){
    $('c-news').innerHTML=NEWS.slice(0,shown).map(newsCard).join('');
    var more=$('c-news-more');more.hidden=NEWS.length<=shown;
  }
  $('c-news-more').onclick=function(){shown+=6;draw()};
  draw();
  document.querySelectorAll('.nav a[href="#news"]').forEach(function(a){a.hidden=false});
}
function openNews(id){
  var n=NEWS.filter(function(x){return x.id===id})[0];if(!n)return;
  var m=$('news-modal');
  $('news-modal-body').innerHTML='<div style="font-size:13px;color:#5b6b85;font-weight:700;margin-bottom:6px">'+fmtDate(n.date)+'　<span style="background:#2b6a9a;color:#fff;padding:2px 10px;border-radius:999px">'+esc(catVal(n.category))+'</span></div><h3 style="margin:0 0 20px;font-family:\'Noto Serif JP\',serif;font-weight:900;font-size:24px;line-height:1.6;color:#1f4f78">'+esc(n.title)+'</h3>'+(n.thumbnail&&n.thumbnail.url?'<img src="'+esc(n.thumbnail.url)+'?w=1000" alt="" style="width:100%;height:auto;border-radius:10px;margin-bottom:20px;display:block">':'')+'<div class="cms-body">'+sanitize(n.body||'')+'</div>';
  m.hidden=false;document.body.style.overflow='hidden';m.scrollTop=0;
}
function closeNews(){var m=$('news-modal');if(m.hidden)return;m.hidden=true;document.body.style.overflow='';if(/^#news-/.test(location.hash))history.replaceState(null,'',location.pathname+location.search+'#news')}
function route(){var m=/^#news-(.+)$/.exec(location.hash);if(m&&NEWS.length)openNews(decodeURIComponent(m[1]))}

/* ---- 号外 ---- */
function renderGogai(items){
  var sec=$('gogai');if(!sec)return;
  if(!items||!items.length){sec.hidden=true;return}
  sec.hidden=false;document.querySelectorAll('.nav a[href="#gogai"]').forEach(function(a){a.hidden=false});
  $('c-gogai').innerHTML=items.map(function(g){
    var imgs=(g.images||[]).map(function(im,i){return '<a href="'+esc(im.url)+'" target="_blank" rel="noopener" style="flex:1 1 260px;min-width:0"><img src="'+esc(im.url)+'?w=900" alt="'+esc(g.title)+'（'+(i+1)+'ページ目）" loading="lazy" style="width:100%;height:auto;display:block;border-radius:8px;box-shadow:0 6px 20px rgba(31,53,80,.25)"></a>'}).join('');
    var pdf=g.pdf&&g.pdf.url?'<a href="'+esc(g.pdf.url)+'" target="_blank" rel="noopener" style="display:inline-block;margin-top:18px;background:#fbe955;color:#1f3550;font-weight:900;text-decoration:none;font-size:15px;padding:12px 32px;border-radius:999px;box-shadow:0 3px 0 #d3bd1f">PDFで読む</a>':'';
    return '<div style="background:#fff;border-radius:14px;box-shadow:0 8px 24px rgba(31,53,80,.14);padding:28px 28px 30px;margin-bottom:28px"><div style="font-size:13px;font-weight:700;color:#2b6a9a">'+(g.issue?esc(g.issue)+'　':'')+fmtDate(g.date)+'</div><h3 style="margin:4px 0 12px;font-family:\'Noto Serif JP\',serif;font-weight:900;font-size:22px;color:#1f4f78">'+esc(g.title)+'</h3>'+(g.summary?'<p style="margin:0 0 18px;font-size:14.5px;line-height:1.9">'+br(g.summary)+'</p>':'')+'<div style="display:flex;flex-wrap:wrap;gap:16px">'+imgs+'</div>'+pdf+'</div>';
  }).join('');
}

function init(){
  if($('news-modal')){
    $('news-modal').addEventListener('click',function(e){if(e.target===this||e.target.closest('[data-close]'))closeNews()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')closeNews()});
    $('c-news').addEventListener('click',function(e){var a=e.target.closest('a[data-news]');if(a){e.preventDefault();history.replaceState(null,'','#news-'+a.getAttribute('data-news'));openNews(a.getAttribute('data-news'))}});
    window.addEventListener('hashchange',function(){if(/^#news-/.test(location.hash))route();else closeNews()});
  }
  Promise.all([obj('site'),obj('profile'),list('career'),list('episodes'),list('stats'),list('awards'),list('policies'),obj('song'),list('news','?limit=100&orders=-date'),list('gogai','?limit=20&orders=-date')]).then(function(r){
    renderSite(r[0]);renderProfile(r[1],r[2]);renderEpisodes(r[3]);renderStats(r[4]);renderAwards(r[5]);renderPolicies(r[6]);renderSong(r[7]);renderNews(r[8]);renderGogai(r[9]);route();
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
