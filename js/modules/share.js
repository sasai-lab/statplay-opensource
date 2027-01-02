import { msg } from './strings-general.js';
// StatPlay — module: SHARE / SAVE IMAGE
import { themeColors, isEn, getLang } from '../utils.js';

export function buildGraphURL(srcId){
  if(location.pathname.includes('/tables/')) return location.href;
  const src=document.getElementById(srcId);
  if(!src) return location.href;
  // Container that owns the related form controls: hub topics use .panel,
  // column pages put canvases in block wrappers (.intA-block, .intB-block,
  // .sim-block, etc.) instead. Fall back to the nearest ancestor that
  // actually contains a range/select so column URL-copy works.
  let container=src.closest('.panel, .col-section');
  if(!container){
    let el=src.parentElement;
    while(el && el!==document.body && el.tagName!=='MAIN'){
      if(el.querySelector('input[type="range"], select')){ container=el; break; }
      el=el.parentElement;
    }
  }
  const section=src.closest('section');
  const params=new URLSearchParams();
  if(container){
    container.querySelectorAll('input[type="range"], select').forEach(el=>{
      if(!el.id) return;
      params.set(el.id, el.value);
    });
  }
  const gender=container?.querySelector('.gender-btn.active');
  if(gender) params.set('gender',gender.dataset.gender);
  const url=new URL(location.href);
  if(section?.id && (url.pathname==='/ja.html' || /^\/(?:(?:en|zh|zh-hant)\/)?(?:index\.html)?$/.test(url.pathname))){
    url.pathname=(getLang() === 'ja' ? '/topics/' : '/' + getLang() + '/topics/')+section.id+'.html';
  }
  url.search=params.toString();
  url.hash=src.id;
  return url.href;
}

export function initShare(){
  const toastEl=document.createElement('div');
  toastEl.className='toast';
  document.body.appendChild(toastEl);
  let toastT=null;
  function toast(msg){
    toastEl.textContent=msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT=setTimeout(()=>{toastEl.classList.remove('show');},2200);
  }
  function buildImage(srcId){
    const src=document.getElementById(srcId);
    const tc=themeColors();
    const _raw=window.devicePixelRatio||1;
    const dpr=(Number.isFinite(_raw)&&_raw>0)?Math.min(_raw,8):1;
    const srcLogicalW=src.width/dpr, srcLogicalH=src.height/dpr;
    const outDpr=2;
    const pad=24,footerH=36;
    const outW=srcLogicalW+pad*2, outH=srcLogicalH+pad+footerH;
    const out=document.createElement('canvas');
    out.width=outW*outDpr; out.height=outH*outDpr;
    const ctx=out.getContext('2d');
    if(!ctx) return null;
    ctx.setTransform(outDpr,0,0,outDpr,0,0);
    ctx.imageSmoothingQuality='high';
    ctx.fillStyle=tc.bg;ctx.fillRect(0,0,outW,outH);
    ctx.drawImage(src,0,0,src.width,src.height,pad,pad,srcLogicalW,srcLogicalH);
    ctx.font='11px "Courier New",monospace';ctx.fillStyle=tc.dim;
    const date=new Date().toISOString().slice(0,10);
    ctx.fillText((isEn()?'#StatPlay - ':'#StatPlay - ')+date,pad,outH-12);
    return out;
  }
  function downloadBlob(blob,filename){
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download=filename;a.style.display='none';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},100);
  }
  function resolveTitle(btn){
    return (isEn() && btn.dataset.titleEn) ? btn.dataset.titleEn : btn.dataset.title;
  }
  function tweetText(title){
    return title + msg('share.tagline');
  }
  function hashtagsFor(){
    return msg('share.hashtags');
  }
  function openX(text,url,hashtags){
    const intent='https://twitter.com/intent/tweet'
      +'?text='+encodeURIComponent(text)
      +'&url='+encodeURIComponent(url)
      +'&hashtags='+encodeURIComponent(hashtags);
    window.open(intent,'_blank','noopener,noreferrer');
  }
  async function copyToClipboard(text){
    try{
      if(navigator.clipboard && navigator.clipboard.writeText){
        await navigator.clipboard.writeText(text);
        return true;
      }
    }catch(_){}
    // Fallback: hidden textarea + execCommand
    try{
      const ta=document.createElement('textarea');
      ta.value=text;ta.style.position='fixed';ta.style.left='-9999px';
      document.body.appendChild(ta);ta.select();
      const ok=document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    }catch(_){return false;}
  }
  async function doShare(kind,srcId,title){
    const src=document.getElementById(srcId);
    if(!src){toast(msg('share.target-not-found'));return;}
    // URL share — copy a deep-link that encodes slider state for this graph.
    if(kind==='url'){
      const url=buildGraphURL(srcId);
      const ok=await copyToClipboard(url);
      toast(ok
        ? (msg('share.link-copied-chars', { length: url.length }))
        : (msg('share.copy-failed-see-console-for')));
      if(!ok) console.log('Graph URL:', url);
      return;
    }
    // X (Twitter) intent — opens compose window with text+URL+hashtags.
    // X will fetch the page's OG image to show a card preview.
    if(kind==='x'){
      openX(tweetText(title), buildGraphURL(srcId), hashtagsFor());
      toast(msg('share.opening-x'));
      return;
    }
    // Native share: open the system share sheet with title+text+URL (no files).
    if(kind==='native'){
      const shareURL=buildGraphURL(srcId);
      try{
        if(navigator.share){
          await navigator.share({title:title,text:tweetText(title)+' #'+hashtagsFor(),url:shareURL});
          toast(msg('share.shared'));
          return;
        }
      }catch(e){
        if(e && e.name==='AbortError') return;
      }
      openX(tweetText(title),shareURL,hashtagsFor());
      toast(msg('share.opening-x'));
      return;
    }
    // Download — still builds a per-graph image for personal saving.
    let canvas;
    try{canvas=buildImage(srcId);}catch(e){console.error('buildImage error',e);toast(msg('share.failed-to-build-image'));return;}
    const filename='statcyber_'+srcId+'.png';
    canvas.toBlob(blob=>{
      if(!blob){toast(msg('share.failed-to-render-image'));return;}
      downloadBlob(blob,filename);
      toast(msg('share.saved-image'));
    },'image/png');
  }
  // Inject companion SNS buttons (X + native share) next to each existing download button
  const hasNativeShare=!!(navigator.share);
  document.querySelectorAll('.share-btn.dl').forEach(dlBtn=>{
    const srcId=dlBtn.dataset.share;
    const title=dlBtn.dataset.title;
    const titleEn=dlBtn.dataset.titleEn||'';
    // URL share button — copies a link that encodes this graph's sliders
    const uBtn=document.createElement('button');
    uBtn.className='share-btn url';
    uBtn.dataset.share=srcId;uBtn.dataset.title=title;if(titleEn)uBtn.dataset.titleEn=titleEn;uBtn.dataset.kind='url';
    uBtn.textContent=msg('share.copy');
    dlBtn.insertAdjacentElement('afterend',uBtn);
    // X (Twitter) button
    const xBtn=document.createElement('button');
    xBtn.className='share-btn x';
    xBtn.dataset.share=srcId;xBtn.dataset.title=title;if(titleEn)xBtn.dataset.titleEn=titleEn;xBtn.dataset.kind='x';
    xBtn.textContent=msg('share.x');
    uBtn.insertAdjacentElement('afterend',xBtn);
    // Native share button (only on devices/browsers that support it)
    if(hasNativeShare){
      const nBtn=document.createElement('button');
      nBtn.className='share-btn native';
      nBtn.dataset.share=srcId;nBtn.dataset.title=title;if(titleEn)nBtn.dataset.titleEn=titleEn;nBtn.dataset.kind='native';
      nBtn.textContent=msg('share.native');
      xBtn.insertAdjacentElement('afterend',nBtn);
    }
  });
  document.querySelectorAll('.share-btn').forEach(btn=>{
    btn.addEventListener('click',()=>doShare(btn.dataset.kind,btn.dataset.share,resolveTitle(btn)));
  });
}
