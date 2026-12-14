/* 간단 이펍 제작 — 편집기 엔진.
 * mountStudio(root, {api}) 로 root 안에 화면을 그리고, 돌려받은 함수를 부르면 깨끗이 치운다.
 * api 가 없으면 이 브라우저(localStorage)에만 저장한다. api 모양은 api.ts 의 StudioApi 를 보라.
 * EPUB 만들기·불러오기·검사는 모두 브라우저에서 한다. 서버는 저장만 맡는다.
 */
import type { DraftState, StudioApi } from './api';
import { TEMPLATE } from './template';

export interface MountOptions {
  /** 없으면(null) 이 브라우저(localStorage)에만 저장한다. */
  api?: StudioApi | null;
}

/* ---------- 타입 ---------- */
type Bytes = Uint8Array<ArrayBuffer>;
type FileData = string | Bytes;
type Meta = Record<string, string>;
type FileKind = 'text' | 'bin';

interface TocItem { off?: boolean | null; label?: string | null; level?: number | null }
interface TocConfig { levels: number[]; items: Record<string, TocItem> }
interface Caret { s: number; e: number }
interface Cover { data: Bytes; ext: string; type: string; w: number; h: number; url: string }
interface TextUndo { full?: false; html: string; css: string }
interface FullUndo { full: true; html: string; css: string; title: string; author: string; meta: Meta; toc: TocConfig; cover: Cover | null; split: boolean }

interface ZipFile { name: string; data: FileData; size?: number }
interface ManifestItem { id: string | null; path: string | null; type: string; props: string[] }
interface TocTarget { label: string; target: string | null; depth: number }
interface Mark { node: Node; start: number; end: number; label: string }
interface Episode { label: string | null; el: HTMLElement }
interface Heading { h: Element; tag: string; lvl: number; explicit: boolean; text: string; key: string }
interface TocRow { rank: number; want: number; label: string; off: boolean; custom: boolean; depth: number }
interface EpubImage { name: string; data: Bytes; type: string }
interface NavEntry { file: string; id: string | null; label: string; depth: number }
interface NavNode { e: NavEntry; kids: NavNode[] }
interface BookPlanItem { name: string; label: string | null; files: ZipFile[]; size?: number }
interface BookPlan { title: string; list: BookPlanItem[]; zipName: string }
interface Dir<T> { dirs: Map<string, Dir<T>>; files: T[] }

/** EPUB 편집 화면에 열어 둔 책과 그 안의 파일 */
interface EditorFile { fid: string; parts: number; rev: number; kind: FileKind; data: FileData; dirty: boolean }
interface EditorBook { name: string; opfPath: string; files: Map<string, EditorFile>; order: string[]; sel: string; lastDoc: string | null; removed: { fid: string; parts: number }[] }

type OutlineItem =
  | { k: 'ep' | 'split'; t: string; pos: number }
  | { k: 'h'; l: number; tag: string; t: string; pos: number };

/** 화면 틀(template.ts)에서 id로 찾는 요소 중 HTMLElement보다 구체적인 타입이 필요한 것 */
interface StudioElements {
  bkAddCh: HTMLButtonElement;
  bkAddFile: HTMLButtonElement;
  bkDel: HTMLButtonElement;
  bkEmptyOpen: HTMLButtonElement;
  bkEmptyResume: HTMLButtonElement;
  bkForget: HTMLButtonElement;
  bkOpen: HTMLButtonElement;
  bkReplace: HTMLButtonElement;
  bkResume: HTMLButtonElement;
  bmCancel: HTMLButtonElement;
  bmGo: HTMLButtonElement;
  bookCard: HTMLButtonElement;
  cfNo: HTMLButtonElement;
  cfYes: HTMLButtonElement;
  clear: HTMLButtonElement;
  copy: HTMLButtonElement;
  epCancel: HTMLButtonElement;
  epCoverBtn: HTMLButtonElement;
  epCoverDel: HTMLButtonElement;
  epGo: HTMLButtonElement;
  epTocBtn: HTMLButtonElement;
  epub: HTMLButtonElement;
  epubOpen: HTMLButtonElement;
  helpLink: HTMLButtonElement;
  infoBtn: HTMLButtonElement;
  insEp: HTMLButtonElement;
  insH: HTMLButtonElement;
  menuBtn: HTMLButtonElement;
  menuClose: HTMLButtonElement;
  modeBook: HTMLButtonElement;
  modeWrite: HTMLButtonElement;
  open: HTMLButtonElement;
  openBtn: HTMLButtonElement;
  sample: HTMLButtonElement;
  save: HTMLButtonElement;
  saveBtn: HTMLButtonElement;
  splitBtn: HTMLButtonElement;
  tabCss: HTMLButtonElement;
  tabFile: HTMLButtonElement;
  tabHtml: HTMLButtonElement;
  tabPrev: HTMLButtonElement;
  tabToc: HTMLButtonElement;
  tocReset: HTMLButtonElement;
  undo: HTMLButtonElement;
  epMore: HTMLDetailsElement;
  helpEpisodes: HTMLDetailsElement;
  bkFrame: HTMLIFrameElement;
  frame: HTMLIFrameElement;
  bkAddInput: HTMLInputElement;
  bkFile: HTMLInputElement;
  bkReplaceInput: HTMLInputElement;
  epAuthor: HTMLInputElement;
  epCoverFile: HTMLInputElement;
  epSplit: HTMLInputElement;
  epTitle: HTMLInputElement;
  epubFile: HTMLInputElement;
  file: HTMLInputElement;
  bkText: HTMLTextAreaElement;
  css: HTMLTextAreaElement;
  html: HTMLTextAreaElement;
}
type ElementOf<K extends string> = K extends keyof StudioElements ? StudioElements[K] : HTMLElement;

const isRecord=(x:unknown):x is Record<string,unknown>=>typeof x==='object'&&x!==null;
const errorText=(e:unknown)=>e instanceof Error&&e.message||String(e);
const errorField=(e:unknown,key:string)=>isRecord(e)?e[key]:undefined;
const focusOn=(x:Element|null)=>{if(x instanceof HTMLElement)x.focus()};
const fileNameOf=(p:string)=>p.slice(p.lastIndexOf('/')+1);
// 고른 파일을 꺼내고, 같은 파일을 다시 고를 수 있게 칸을 비운다
const takeFiles=(input:HTMLInputElement)=>{const list=[...(input.files||[])];input.value='';return list};

/** root 안에 편집기를 그린다. 돌려받은 함수를 부르면 이벤트·타이머를 모두 풀고 화면을 비운다. */
export function mountStudio(root:HTMLElement,options:MountOptions={}):()=>void{
const api=options.api||null;
let dead=false;
// 이벤트·타이머를 모아 두었다가 화면을 치울 때 한꺼번에 푼다
const offs:(()=>void)[]=[],timers=new Set<number>();
function on<K extends keyof DocumentEventMap>(t:Document,type:K,fn:(e:DocumentEventMap[K])=>void):void;
function on<K extends keyof WindowEventMap>(t:Window,type:K,fn:(e:WindowEventMap[K])=>void):void;
function on(t:EventTarget,type:string,fn:EventListener){t.addEventListener(type,fn);offs.push(()=>t.removeEventListener(type,fn))}
const setTimeout=(fn:()=>void,ms:number)=>{const id=window.setTimeout(()=>{timers.delete(id);if(!dead)fn()},ms);timers.add(id);return id};
const clearTimeout=(id:number|null)=>{if(id===null)return;window.clearTimeout(id);timers.delete(id)};
root.classList.add('epub-studio');
root.innerHTML=TEMPLATE;

// 화면 틀에 늘 있는 id만 찾으므로 null이 아니다
const $=<K extends string>(id:K)=>root.querySelector<ElementOf<K>>('#'+id)!;
const H=$('html'),C=$('css'),F=$('frame'),TI=$('epTitle'),AU=$('epAuthor'),KEY='html-css-playground-v1';
const SAMPLE={
html:`<h1>나의 첫 전자책</h1>
<p class="lead">가운데 칸에 원고를 쓰면 오른쪽에 바로 보여요. 왼쪽 개요를 누르면 그 위치로 가요.</p>

##1
<h2>1화. 시작</h2>
<p>줄 맨 앞의 <code>##1</code> 은 회차 표시예요. EPUB 으로 저장하면 회차마다 한 권씩 만들어져요.</p>
<p>제목(h2)은 그대로 목차가 돼요. 오른쪽 <b>목차</b> 탭에서 이름과 단계를 바꿀 수 있어요.</p>

##2
<h2>2화. 이어서</h2>
<p>상단 <b>책 정보</b> 에서 제목·저자·표지를 넣고 <b>EPUB 저장</b> 을 눌러 보세요.</p>`,
css:`body {
  margin: 0 auto;
  max-width: 36em;
  padding: 2em 1.4em;
  font-family: serif;
  line-height: 1.8;
  color: #222;
}
h1 { font-size: 1.8em; margin: 0 0 .6em; }
h2 { font-size: 1.3em; margin: 2em 0 .8em; }
p { margin: 0 0 1em; text-indent: 1em; }
.lead { text-indent: 0; color: #555; }
code { font-family: monospace; background: #f1f1f1; padding: 0 .3em; }`};

const ENTITIES:Record<string,string>={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>ENTITIES[c]);
const MARK_CSS='hr.sigil_split_marker{border:0;border-top:2px dashed #94a3b8;margin:28px 0;position:relative;overflow:visible}hr.sigil_split_marker::after{content:"파일 나누기";position:absolute;left:50%;top:-10px;transform:translateX(-50%);background:#fff;color:#64748b;font:12px system-ui,sans-serif;padding:0 8px}';
const EP_CSS='.__ep{display:flex;align-items:center;gap:10px;margin:28px 0 12px;color:#0a5c33;font:700 12px system-ui,sans-serif;letter-spacing:.02em;text-indent:0}.__ep::after{content:"";flex:1;border-top:2px solid #b8f5d0}.__ep b{background:#b8f5d0;color:#0a3d22;border-radius:6px;padding:2px 8px}';
/* 미리보기에서만 ##회차 표시를 구분선으로 보여 준다 (원고·EPUB 은 그대로) */
function previewHtml(v:string){
  const lv=v.toLowerCase();
  const inside=(pos:number)=>['code','pre','script','style','textarea'].some(t=>{const o=lv.lastIndexOf('<'+t,pos);return o>=0&&o>lv.lastIndexOf('</'+t,pos)});
  return v.replace(/(^|\n|>)([ \t]*)##[ \t]*([^\s#<][^\n<]*)/g,(m:string,a:string,sp:string,label:string,off:number)=>inside(off+a.length)?m:a+'<div class="__ep"><b>회차</b>'+label.trim().replace(/[&<>"]/g,c=>ENTITIES[c])+'</div>');
}
const previewDoc=()=>doc().replace(H.value,()=>previewHtml(H.value)).replace('</style>','</style>\n<style>'+MARK_CSS+EP_CSS+'</style>');
const doc=()=>`<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(TI.value.trim()||fileStem())}</title>\n<style>\n${C.value}\n</style>\n</head>\n<body>\n${H.value}\n</body>\n</html>`;
const lines=(t:string)=>t?t.split('\n').length+'줄':'비어 있음';
/* 목차 설정: 넣을 제목 단계 + 항목별 바꾼 것(빼기·이름·단계). 키는 '태그|제목글|같은 글의 몇 번째' */
const isLevel=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=1&&n<=6;
function normToc(t:unknown):TocConfig{
  const src=isRecord(t)?t:{};
  const lv=Array.isArray(src.levels)?[...new Set(src.levels.filter(isLevel))].sort():[];
  const items:Record<string,TocItem>={};
  if(isRecord(src.items))for(const [k,v] of Object.entries(src.items)){
    if(!isRecord(v))continue;
    const o:TocItem={};
    if(v.off===true)o.off=true;
    if(typeof v.label==='string'&&v.label.trim())o.label=v.label.slice(0,200);
    if(isLevel(v.level))o.level=v.level;
    if(Object.keys(o).length)items[String(k).slice(0,400)]=o;
  }
  return{levels:lv.length?lv:[1,2,3],items};
}
let tocCfg=normToc(null);
/* 메타데이터 (제목·저자는 TI·AU 칸) */
const META_KEYS=['authorSort','publisher','date','lang','isbn','series','seriesIndex','subjects','rights','description'];
function normMeta(m:unknown):Meta{
  const o:Meta={};
  for(const k of META_KEYS){const x=isRecord(m)?m[k]:null,v=typeof x==='string'?x.slice(0,k==='description'?5000:300):'';if(v.trim())o[k]=v}
  return o;
}
let meta:Meta={};
const state=():DraftState=>({html:H.value,css:C.value,title:TI.value,author:AU.value,toc:tocCfg,meta});
const sigOf=(d:Partial<DraftState>)=>JSON.stringify({html:d.html||'',css:d.css||'',title:d.title||'',author:d.author||'',toc:normToc(d.toc),meta:normMeta(d.meta)});
const sig=()=>sigOf(state());
const safeName=(s:string)=>s.replace(/[\\/:*?"<>|\r\n\t]+/g,'-').replace(/^[\s.-]+|[\s.-]+$/g,'').slice(0,120);
function fileStem(){
  const d=new DOMParser().parseFromString(H.value,'text/html');
  const h=d.querySelector('h1,h2,h3');
  return safeName(h&&h.textContent||'')||'playground';
}

let toastT:number|null=null,undo:TextUndo|FullUndo|null=null;
const toast=(m:string,withUndo?:boolean)=>{
  $('toast').textContent=m;$('undo').hidden=!withUndo;if(!withUndo)undo=null;$('snack').hidden=!m;
  clearTimeout(toastT);toastT=setTimeout(()=>{$('toast').textContent='';$('undo').hidden=true;undo=null;$('snack').hidden=true},withUndo?6000:(m.length>40?4200:2600));
};

/* ---------- 저장: 이 브라우저(localStorage) + 계정(db, 나만 읽고 쓰는 data/users/<id>/draft) ---------- */
let localSig='',localT=0,applying=false;
function persistLocal(stamp?:number){
  const s=sig();if(s===localSig)return;
  localSig=s;localT=stamp||Date.now();
  try{localStorage.setItem(KEY,JSON.stringify({...state(),t:localT}))}catch{}
}
function render(stamp?:number){
  F.srcdoc=previewDoc();
  $('nh').textContent=lines(H.value);$('nc').textContent=lines(C.value);
  persistLocal(stamp);
  if(!applying)cloudSave();
  scheduleBook();scheduleToc();scheduleOutline();scheduleCard();
}
let timer:number|null=null;
const later=()=>{clearTimeout(timer);timer=setTimeout(()=>render(),200)};

const sync=(t:string,s:string)=>{if(dead)return;const el=$('sync');el.textContent=t;el.dataset.state=s||''};
const hhmm=(t:number)=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
let cloud=false,synced:string|null=null,writing=false,again=false,saveT:number|null=null,serverOk=false;
/* 서버(epub-studio-service)에 원고를 저장한다. api 가 없으면 이 브라우저(localStorage)에만 저장. */
function cloudSave(){
  if(!cloud||applying)return;
  if(sig()===synced)return;
  clearTimeout(saveT);sync('계정에 저장 대기…','wait');saveT=setTimeout(flush,900);
}
async function flush(){
  if(!api||!cloud||dead)return;
  if(writing){again=true;return}
  const s=sig();
  if(s===synced){sync('계정에 저장됨','ok');return}
  writing=true;sync('계정에 저장 중…','wait');
  try{const r=await api.saveDraft(state());synced=s;sync('계정에 저장됨 · '+hhmm(r&&r.updated_at||Date.now()),'ok')}
  catch(e){sync(errorField(e,'status')===413?'원고가 너무 커서 계정에 저장하지 못했어요 · 이 브라우저엔 저장됨':'계정 저장 실패 · 이 브라우저엔 저장됨','warn')}
  writing=false;
  if(again){again=false;flush()}
}
function applyRemote(d:DraftState&{updated_at:number}){
  applying=true;
  H.value=d.html;C.value=typeof d.css==='string'?d.css:'';
  TI.value=typeof d.title==='string'?d.title:'';AU.value=typeof d.author==='string'?d.author:'';
  tocCfg=normToc(d.toc);meta=normMeta(d.meta);fillMeta();
  render(typeof d.updated_at==='number'?d.updated_at:Date.now());
  applying=false;synced=sig();
  sync('계정에 저장됨'+(d.updated_at?' · '+hhmm(d.updated_at):''),'ok');
}
async function pullRemote(first:boolean){
  if(!api)return;
  const d=await api.loadDraft();
  if(dead)return;
  if(first){
    cloud=true;
    if(d&&typeof d.html==='string'){
      if(sigOf(d)===sig()){synced=sig();sync('계정에 저장됨'+(d.updated_at?' · '+hhmm(d.updated_at):''),'ok')}
      else if(!localT||(d.updated_at||0)>=localT){applyRemote(d);toast('계정에 저장된 작업을 불러왔어요')}
      else cloudSave(); // 이 브라우저에서 더 최근에 고친 내용 → 계정으로 올림
    }else if(sig()!==sigOf({html:SAMPLE.html,css:SAMPLE.css})&&(H.value||C.value)){
      cloudSave(); // 이 브라우저에만 있던 초안을 계정으로 옮김
    }else sync('계정에 연결됨','ok');
    return;
  }
  // 다른 기기에서 고친 내용: 여기서 아직 안 올린 수정이 없을 때만 반영
  if(!d||typeof d.html!=='string'||writing)return;
  if(sig()===synced&&sigOf(d)!==synced)applyRemote(d);
}
async function syncCover(){
  if(!api||!cloud)return;
  try{if(cover)await api.saveCover(new Blob([cover.data],{type:cover.type}));else await api.deleteCover()}
  catch{toast('표지를 계정에 저장하지 못했어요')}
}
async function loadServerCover(){
  if(!api||cover)return;
  const b=await api.loadCover();
  if(b&&!dead&&!cover)await setCover(new File([b],'cover.'+((b.type||'image/jpeg').split('/')[1]||'jpg'),{type:b.type||'image/jpeg'}),true,false,true);
}
async function connectAccount(){
  if(!api){sync('이 브라우저에만 저장','');return}
  sync('계정 연결 중…','wait');
  bkInit();
  try{await pullRemote(true);await loadServerCover()}
  catch(e){sync(errorField(e,'status')===401?'로그인하면 계정에 저장돼요 · 지금은 이 브라우저에만 저장':'계정에 연결하지 못했어요 · 이 브라우저엔 저장됨','warn');return}
  // 다른 기기에서 고친 내용은 이 창으로 돌아올 때 확인한다
  on(window,'focus',()=>{if(cloud&&!isBk())pullRemote(false).catch(()=>{})});
}

/* ---------- 파일 넣기 ---------- */
const MAX=200000;
const textToHtml=(t:string)=>t.replace(/\r\n?/g,'\n').trim().split(/\n{2,}/).filter(b=>b.trim()).map(b=>'<p>'+esc(b).replace(/\n/g,'<br>\n')+'</p>').join('\n');
const decode=(buf:ArrayBuffer)=>{let v=new Uint8Array(buf);if(v[0]===0xef&&v[1]===0xbb&&v[2]===0xbf)v=v.subarray(3);try{return new TextDecoder('utf-8',{fatal:true}).decode(v)}catch{return new TextDecoder('euc-kr').decode(v)}};
const extOf=(n:string)=>n.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1]||'';
const isImage=(f:File)=>f.type.startsWith('image/')||['jpg','jpeg','png','webp','gif'].includes(extOf(f.name));
function splitDoc(src:string){
  if(!/<html[\s>]|<body[\s>]|<!doctype/i.test(src))return null;
  const d=new DOMParser().parseFromString(src,'text/html');
  const st=[...d.querySelectorAll('style')];const css=st.map(s=>(s.textContent||'').trim()).join('\n\n');st.forEach(s=>s.remove());
  return{html:d.body.innerHTML.trim(),css};
}
let sel:Caret|null=null;
for(const ev of ['keyup','mouseup','select','input'])H.addEventListener(ev,()=>{sel={s:H.selectionStart,e:H.selectionEnd}});
const isEpub=(f:File)=>extOf(f.name)==='epub'||f.type==='application/epub+zip';
async function importFiles(all:File[]){
  const ep=all.find(isEpub);
  if(ep){await openBookEditor(ep);return}
  if(root.classList.contains('bk-mode')){if(all.length)await bkAddFiles(all);return} // 파일별 편집 중이면 책에 파일 추가
  const imgs=all.filter(isImage),files=all.filter(f=>!isImage(f));
  if(imgs.length)await setCover(imgs[imgs.length-1]);
  if(!files.length)return;
  const before={html:H.value,css:C.value};let html=H.value,css=C.value,ins='';
  for(const f of files){
    if(f.size>MAX){toast(f.name+': 200KB보다 큰 파일은 넣을 수 없어요');return}
    let t;try{t=decode(await f.arrayBuffer())}catch{toast(f.name+': 읽지 못했어요');return}
    if(t.includes('\u0000')){toast(f.name+': 텍스트 파일이 아니에요');return}
    const ext=extOf(f.name);
    if(ext==='css')css=t;
    else if(ext==='html'||ext==='htm'||ext==='xhtml'){const p=splitDoc(t);if(p){html=p.html;css=p.css}else html=t}
    else ins+=(ins?'\n':'')+textToHtml(t);
  }
  if(ins){
    if(sel&&html===before.html&&sel.e<=html.length){
      const head=html.slice(0,sel.s),tail=html.slice(sel.e);
      const block=(head&&!head.endsWith('\n')?'\n':'')+ins+(tail&&!tail.startsWith('\n')?'\n':'');
      html=head+block+tail;sel={s:head.length+block.length,e:head.length+block.length};
    }else html=html.trim()?html.replace(/\s+$/,'')+'\n'+ins:ins;
  }
  if(!TI.value.trim())TI.value=files[0].name.replace(/\.[^.]+$/,'');
  undo=before;H.value=html;C.value=css;render();
  toast(files.length===1?files[0].name+' 을(를) 넣었어요':'파일 '+files.length+'개를 넣었어요',true);
}
$('undo').addEventListener('click',()=>{
  if(!undo)return;
  if(undo.full){
    if(cover&&cover!==undo.cover)URL.revokeObjectURL(cover.url);
    TI.value=undo.title;AU.value=undo.author;meta=undo.meta;tocCfg=undo.toc;cover=undo.cover;$('epSplit').checked=undo.split;
    showCover();fillMeta();syncCover();
  }
  H.value=undo.html;C.value=undo.css;render();toast('되돌렸어요');
});
$('open').addEventListener('click',()=>$('file').click());
$('file').addEventListener('change',()=>{importFiles(takeFiles($('file')))});
const hasFiles=(dt:DataTransfer|null):dt is DataTransfer=>!!dt&&[...dt.types].includes('Files');
let depth=0;
const showDrop=(show:boolean)=>{$('drop').hidden=!show;root.classList.toggle('dragging',show)};
on(document,'dragenter',e=>{if(!hasFiles(e.dataTransfer))return;e.preventDefault();depth++;showDrop(true)});
on(document,'dragover',e=>{if(!hasFiles(e.dataTransfer))return;e.preventDefault();e.dataTransfer.dropEffect='copy'});
on(document,'dragleave',e=>{if(!hasFiles(e.dataTransfer))return;depth=Math.max(0,depth-1);if(!depth)showDrop(false)});
on(document,'drop',e=>{if(!hasFiles(e.dataTransfer))return;e.preventDefault();depth=0;showDrop(false);importFiles([...e.dataTransfer.files])});

/* ---------- ZIP (무압축) ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=(b:Bytes)=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
const enc=new TextEncoder();
function zip(files:ZipFile[]){
  const parts:Bytes[]=[],central:Bytes[]=[];let off=0;
  const d=new Date(),dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF,dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;
  for(const f of files){
    const data=typeof f.data==='string'?enc.encode(f.data):f.data,name=enc.encode(f.name),crc=crc32(data);
    const flag=/[^\x00-\x7f]/.test(f.name)?0x0800:0; // 한글 파일 이름은 UTF-8 표시
    const h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,flag,true);h.setUint16(8,0,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);
    h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);h.setUint16(28,0,true);
    parts.push(new Uint8Array(h.buffer),name,data);
    const c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,flag,true);c.setUint16(10,0,true);c.setUint16(12,dt,true);c.setUint16(14,dd,true);
    c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,off,true);
    central.push(new Uint8Array(c.buffer),name);
    off+=30+name.length+data.length;
  }
  const size=central.reduce((a,b)=>a+b.length,0);
  const e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,off,true);
  return new Blob([...parts,...central,new Uint8Array(e.buffer)]);
}

/* ---------- 표지 ---------- */
let cover:Cover|null=null; // {data, ext, type, w, h, url}
async function setCover(file:File|null,quiet?:boolean,keepOld?:boolean,noSync?:boolean){
  $('epMsg').textContent='';
  if(!file){if(cover&&!keepOld)URL.revokeObjectURL(cover.url);cover=null;showCover();scheduleBook();if(!noSync)syncCover();return}
  if(file.size>10e6){toast(file.name+': 표지는 10MB 이하만 넣을 수 있어요');return}
  try{
    const bmp=await createImageBitmap(file);
    let w=bmp.width,h=bmp.height;
    const isJ=file.type==='image/jpeg'||/^jpe?g$/.test(extOf(file.name)),isP=file.type==='image/png'||extOf(file.name)==='png';
    let data:Bytes,ext:string,type:string;
    if((isJ||isP)&&Math.max(w,h)<=2560){
      data=new Uint8Array(await file.arrayBuffer());ext=isJ?'jpg':'png';type=isJ?'image/jpeg':'image/png';
    }else{ // WebP·GIF 또는 긴 변 2560px 초과 → JPG 로 바꾸고 줄인다
      const s=Math.min(1,2560/Math.max(w,h));w=Math.round(w*s);h=Math.round(h*s);
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      const x=cv.getContext('2d');if(!x)throw new Error('그림을 바꿀 수 없어요');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(bmp,0,0,w,h);
      const blob=await new Promise<Blob|null>(r=>cv.toBlob(r,'image/jpeg',0.9));if(!blob)throw new Error('그림을 바꿀 수 없어요');
      data=new Uint8Array(await blob.arrayBuffer());ext='jpg';type='image/jpeg';
    }
    bmp.close();
    if(cover&&!keepOld)URL.revokeObjectURL(cover.url);
    cover={data,ext,type,w,h,url:URL.createObjectURL(new Blob([data],{type}))};
    showCover();scheduleBook();if(!quiet)toast('표지: '+file.name);if(!noSync)syncCover();
  }catch{toast(file.name+': 표지로 쓸 수 없는 이미지예요')}
}
function showCover(){
  scheduleCard();
  const t=$('epThumb');t.textContent='';
  if(cover){const i=document.createElement('img');i.src=cover.url;i.alt='표지 미리보기';t.appendChild(i)}else t.textContent='표지 없음';
  $('epCoverDel').hidden=!cover;$('epCoverBtn').textContent=cover?'표지 바꾸기':'표지 넣기';
}
$('epCoverBtn').addEventListener('click',()=>$('epCoverFile').click());
$('epCoverFile').addEventListener('change',()=>{const [f]=takeFiles($('epCoverFile'));if(f)setCover(f)});
$('epCoverDel').addEventListener('click',()=>{setCover(null);toast('표지를 뺐어요')});

/* ---------- EPUB 불러오기 ---------- */
async function unzipEntries(buf:ArrayBuffer){
  const u=new Uint8Array(buf),dv=new DataView(buf);
  let e=-1;
  for(let i=u.length-22;i>=Math.max(0,u.length-65557);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error('zip 형식이 아니에요');
  const count=dv.getUint16(e+10,true),cd=dv.getUint32(e+16,true),out=new Map<string,Bytes>(),dec=new TextDecoder();
  let p=cd;
  for(let k=0;k<count;k++){
    if(dv.getUint32(p,true)!==0x02014b50)throw new Error('zip 목록이 깨졌어요');
    const method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
    const name=dec.decode(u.subarray(p+46,p+46+nl));
    p+=46+nl+xl+cl;
    if(name.endsWith('/'))continue;
    const start=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),raw=u.subarray(start,start+csize);
    let data:Bytes;
    if(method===0)data=raw.slice();
    else if(method===8){
      if(typeof DecompressionStream==='undefined')throw new Error('이 브라우저는 압축 풀기를 지원하지 않아요. 최신 Chrome·Safari·Firefox 에서 열어 주세요');
      data=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    }else throw new Error('지원하지 않는 압축 방식이에요 ('+method+')');
    out.set(name,data);
  }
  return out;
}
const utf8=(b:Bytes)=>new TextDecoder().decode(b);
const resolvePath=(base:string,href:string)=>{try{return decodeURIComponent(new URL(href,'https://e.x/'+base).pathname.slice(1))}catch{return null}};
const byTag=(root:Document|Element,name:string)=>[...root.getElementsByTagNameNS('*',name)];
function xmlDoc(bytes:Bytes){
  const t=utf8(bytes);let d=new DOMParser().parseFromString(t,'application/xml');
  if(d.getElementsByTagName('parsererror').length)d=new DOMParser().parseFromString(t,'text/html');
  return d;
}
const toB64=(u:Bytes)=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(s)};
function imgType(u:Bytes|null|undefined){
  if(!u||u.length<4)return null;
  if(u[0]===0x89&&u[1]===0x50&&u[2]===0x4e&&u[3]===0x47)return'image/png';
  if(u[0]===0xff&&u[1]===0xd8)return'image/jpeg';
  if(u[0]===0x47&&u[1]===0x49&&u[2]===0x46)return'image/gif';
  return null;
}
async function readEpub(file:File){
  const files=await unzipEntries(await file.arrayBuffer());
  const bytesAt=(p:string|null|undefined)=>p?files.get(p):undefined;
  const enc=files.get('META-INF/encryption.xml');
  if(enc&&/EncryptedData/.test(utf8(enc))&&!/obfuscation/i.test(utf8(enc)))throw new Error('암호화(DRM)된 EPUB 은 불러올 수 없어요');
  const cont=files.get('META-INF/container.xml');
  if(!cont)throw new Error('META-INF/container.xml 이 없어요');
  const opfPath=byTag(xmlDoc(cont),'rootfile')[0]?.getAttribute('full-path'),opfBytes=bytesAt(opfPath);
  if(!opfPath||!opfBytes)throw new Error('content.opf 를 찾지 못했어요');
  const opf=xmlDoc(opfBytes);
  const man=new Map<string|null,ManifestItem>();
  for(const it of byTag(opf,'item')){
    const href=it.getAttribute('href');if(!href)continue;
    man.set(it.getAttribute('id'),{id:it.getAttribute('id'),path:resolvePath(opfPath,href),type:(it.getAttribute('media-type')||'').toLowerCase(),props:(it.getAttribute('properties')||'').split(/\s+/)});
  }
  const spineEl=byTag(opf,'spine')[0];
  const spine=byTag(opf,'itemref').map(r=>man.get(r.getAttribute('idref'))).filter(x=>x!==undefined).filter(x=>/html/.test(x.type));
  // 메타데이터
  const md=byTag(opf,'metadata')[0]||opf,metas=byTag(md,'meta');
  const dc=(n:string)=>byTag(md,n).map(e=>e.textContent.trim()).filter(Boolean);
  const refine=(id:string|null,prop:string)=>{if(!id)return'';const m=metas.find(x=>x.getAttribute('refines')==='#'+id&&x.getAttribute('property')===prop);return m?m.textContent.trim():''};
  const opfAttr=(el:Element,n:string)=>el.getAttributeNS('http://www.idpf.org/2007/opf',n)||el.getAttribute('opf:'+n)||'';
  const named=(n:string)=>{const m=metas.find(x=>x.getAttribute('name')===n);return m?(m.getAttribute('content')||'').trim():''};
  const creators=byTag(md,'creator').map(c=>({name:c.textContent.trim(),role:opfAttr(c,'role')||refine(c.id,'role')||'aut',fileAs:opfAttr(c,'file-as')||refine(c.id,'file-as')})).filter(c=>c.name);
  const authors=creators.filter(c=>c.role==='aut').length?creators.filter(c=>c.role==='aut'):creators;
  let isbn='';
  for(const idEl of byTag(md,'identifier')){
    const v=idEl.textContent.trim(),scheme=opfAttr(idEl,'scheme').toLowerCase();
    const cand=isbnDigits(v.replace(/^urn:isbn:/i,''));
    if((scheme==='isbn'||/isbn/i.test(v)||/^97[89]\d{10}$/.test(cand))&&isbnValid(cand)){isbn=cand;break}
  }
  let date='';
  const dm=(dc('date')[0]||'').match(/^(\d{4})(-\d{2})?(-\d{2})?/);
  if(dm&&+dm[1]>=1000)date=dm[0];
  let desc=dc('description')[0]||'';
  if(/<[a-z][\s\S]*>/i.test(desc))desc=(new DOMParser().parseFromString(desc,'text/html').body.textContent||'').trim();
  let series=named('calibre:series'),seriesIndex=named('calibre:series_index');
  const col=metas.find(x=>x.getAttribute('property')==='belongs-to-collection');
  if(!series&&col){series=col.textContent.trim();seriesIndex=refine(col.id,'group-position')}
  if(seriesIndex&&/^\d+(\.0+)?$/.test(seriesIndex))seriesIndex=String(parseInt(seriesIndex,10));
  const metaOut=normMeta({
    authorSort:authors[0]?.fileAs&&authors[0].fileAs!==authors[0].name?authors[0].fileAs:'',
    publisher:dc('publisher')[0]||'',date,lang:dc('language')[0]||'ko',isbn,
    series,seriesIndex,subjects:dc('subject').join(', '),rights:dc('rights')[0]||'',description:desc,
  });
  // 표지
  let coverItem:ManifestItem|null=null;
  const cm=named('cover');if(cm)coverItem=man.get(cm)||null;
  if(!coverItem)coverItem=[...man.values()].find(x=>x.props.includes('cover-image'))||null;
  if(coverItem&&!/^image\//.test(coverItem.type))coverItem=null;
  const guideCover=(()=>{const r=byTag(opf,'reference').find(x=>(x.getAttribute('type')||'').toLowerCase()==='cover');return r?resolvePath(opfPath,(r.getAttribute('href')||'').split('#')[0]):null})();
  const navItem=[...man.values()].find(x=>x.props.includes('nav'));
  // 목차 (EPUB 3 nav 우선, 없으면 toc.ncx)
  const tocList:TocTarget[]=[];
  const navPath=navItem?.path,navBytes=bytesAt(navPath);
  if(navPath&&navBytes){
    const nd=new DOMParser().parseFromString(utf8(navBytes),'text/html');
    const nav=[...nd.querySelectorAll('nav')].find(n=>(n.getAttribute('epub:type')||n.getAttribute('type')||'').includes('toc'))||nd.querySelector('nav');
    const walk=(ol:Element|null,depth:number)=>{if(!ol)return;for(const li of ol.children){if(li.tagName!=='LI')continue;const a=li.querySelector(':scope > a, :scope > span'),href=a&&a.getAttribute('href');if(a&&href)tocList.push({label:a.textContent.replace(/\s+/g,' ').trim(),target:resolvePath(navPath,href),depth});walk(li.querySelector(':scope > ol'),depth+1)}};
    if(nav)walk(nav.querySelector('ol'),1);
  }
  if(!tocList.length){
    const ncxItem=man.get(spineEl&&spineEl.getAttribute('toc'))||[...man.values()].find(x=>/ncx/.test(x.type));
    const ncxPath=ncxItem?.path,ncxBytes=bytesAt(ncxPath);
    if(ncxPath&&ncxBytes){
      const nd=xmlDoc(ncxBytes);
      const walk=(parent:Element,depth:number)=>{for(const np of parent.children){if(np.localName!=='navPoint')continue;const lab=np.getElementsByTagNameNS('*','text')[0],src=np.getElementsByTagNameNS('*','content')[0];if(src)tocList.push({label:(lab?lab.textContent:'').replace(/\s+/g,' ').trim(),target:resolvePath(ncxPath,src.getAttribute('src')||''),depth});walk(np,depth+1)}};
      const map=byTag(nd,'navMap')[0];if(map)walk(map,1);
    }
  }
  // 본문: 스파인 순서대로 (표지 페이지·nav 문서는 건너뜀)
  const coverPath=coverItem?coverItem.path:null,docs:{path:string;d:Document}[]=[];
  for(const it of spine){
    const docPath=it.path,docBytes=bytesAt(docPath);
    if(it===navItem||!docPath||!docBytes)continue;
    const d=new DOMParser().parseFromString(utf8(docBytes),'text/html');
    const imgs=[...d.querySelectorAll('img,image')];
    const srcOf=(i:Element)=>i.getAttribute('src')||i.getAttribute('xlink:href')||i.getAttribute('href')||'';
    const onlyCover=imgs.length>0&&imgs.length<=2&&(d.body.textContent||'').trim().length<20&&imgs.every(i=>resolvePath(docPath,srcOf(i))===coverPath);
    if(docPath===guideCover||onlyCover)continue;
    docs.push({path:docPath,d});
  }
  if(!docs.length)throw new Error('본문 문서를 찾지 못했어요');
  const out=document.implementation.createHTMLDocument('');
  const secOf=new Map<string,HTMLElement>(),startId=new Map<string,string>(),secs:{path:string;sec:HTMLElement}[]=[];
  const usedIds=new Set<string>();docs.forEach(x=>x.d.querySelectorAll('[id]').forEach(e=>usedIds.add(e.id)));
  const headCss:string[]=[];let n=0;
  for(const x of docs){
    const sec=out.createElement('div');
    const cls=x.d.body.getAttribute('class');
    if(cls)sec.setAttribute('class',cls); // body 의 class 를 감싸는 div 로 옮겨 스타일을 지킨다
    sec.dataset.keep=cls?'1':'';
    for(const st of x.d.querySelectorAll('head style'))headCss.push(st.textContent||'');
    for(const ch of [...x.d.body.childNodes])sec.appendChild(out.importNode(ch,true));
    const first=sec.firstElementChild;
    if(first&&!first.id){let id='';do{id='sec-'+(++n)}while(usedIds.has(id));usedIds.add(id);first.id=id}
    if(first)startId.set(x.path,first.id);
    secOf.set(x.path,sec);secs.push({path:x.path,sec});
  }
  // 그림 → data: , 링크 → 문서 안 앵커
  for(const {path,sec} of secs){
    for(const img of sec.querySelectorAll('img')){
      const p=resolvePath(path,img.getAttribute('src')||''),b=bytesAt(p),t=imgType(b);
      if(b&&t)img.setAttribute('src','data:'+t+';base64,'+toB64(b));else img.removeAttribute('src');
    }
    for(const svg of sec.querySelectorAll('svg'))svg.remove();
    for(const a of sec.querySelectorAll('a[href]')){
      const h=a.getAttribute('href')||'';
      if(/^[a-z][a-z0-9+.-]*:/i.test(h)||h.startsWith('#'))continue;
      const [fp,frag]=h.split('#'),tp=resolvePath(path,fp);
      if(tp&&secOf.has(tp))a.setAttribute('href','#'+(frag||startId.get(tp)||''));
    }
  }
  // 목차 표시: 목차가 가리키는 요소에 data-toc-level, 목차에 없는 제목은 0
  const labels=new Map<Element,string>();
  for(const t of tocList){
    if(!t.target)continue;
    const [tp,frag]=t.target.split('#'),sec=secOf.get(tp);if(!sec)continue;
    const el=frag?sec.querySelector('#'+CSS.escape(frag)):sec.firstElementChild;
    if(!el||el.hasAttribute('data-toc-level'))continue;
    el.setAttribute('data-toc-level',String(Math.min(6,t.depth)));labels.set(el,t.label);
  }
  for(const {sec} of secs)for(const h of sec.querySelectorAll('h1,h2,h3,h4,h5,h6'))if(!h.hasAttribute('data-toc-level'))h.setAttribute('data-toc-level','0');
  const items:Record<string,TocItem>={};
  const all=out.createElement('div');secs.forEach(s=>all.appendChild(s.sec));
  for(const h of headingsOf(all,new Map())){const lab=labels.get(h.h);if(lab&&lab!==h.text)items[h.key]={label:lab}}
  // 합치기: 문서 경계마다 파일 나누기 표시
  const html=secs.map(({sec})=>sec.dataset.keep?(delete sec.dataset.keep,sec.outerHTML):sec.innerHTML).map(x=>x.trim()).join('\n\n'+SPLIT_TAG+'\n\n');
  // CSS: 매니페스트 순서대로 합치고, 불러올 수 없는 글꼴(@font-face)·@import 는 뺀다
  const cssParts=[...man.values()].filter(x=>x.type==='text/css').flatMap(x=>{const b=bytesAt(x.path);return x.path&&b?['/* '+fileNameOf(x.path)+' */\n'+utf8(b)]:[]});
  let css=[...cssParts,...[...new Set(headCss)].filter(t=>t.trim()).map(t=>'/* 문서 안 스타일 */\n'+t)].join('\n\n');
  const fontFaces=(css.match(/@font-face\s*{[^}]*}/gi)||[]).length;
  css=css.replace(/@font-face\s*{[^}]*}/gi,'').replace(/@import[^;]*;/gi,'');
  const coverBytes=bytesAt(coverPath);
  return{
    title:dc('title')[0]||file.name.replace(/\.epub$/i,''),author:authors.map(a=>a.name).join(', '),meta:metaOut,
    html,css,toc:{levels:[1,2,3],items},tocCount:labels.size,sections:secs.length,fontFaces,
    cover:coverItem&&coverPath&&coverBytes?{bytes:coverBytes,name:fileNameOf(coverPath),type:coverItem.type}:null,
  };
}
async function importEpub(file:File){
  toast(file.name+' 읽는 중…');
  let book:Awaited<ReturnType<typeof readEpub>>;
  try{book=await readEpub(file)}catch(e){toast('EPUB 을 불러오지 못했어요: '+errorText(e));return}
  const before:FullUndo={full:true,html:H.value,css:C.value,title:TI.value,author:AU.value,meta,toc:tocCfg,cover,split:$('epSplit').checked};
  H.value=book.html;C.value=book.css;TI.value=book.title;AU.value=book.author;meta=book.meta;tocCfg=normToc(book.toc);
  $('epSplit').checked=true;
  if(book.cover)await setCover(new File([book.cover.bytes],book.cover.name,{type:book.cover.type}),true,true);
  else{cover=null;showCover()}
  fillMeta();render();
  undo=before;
  toast(file.name+' 을(를) 불러왔어요 · 본문 파일 '+book.sections+'개 · 목차 '+book.tocCount+'개'+(book.fontFaces?' · 글꼴 '+book.fontFaces+'개는 뺐어요':''),true);
}

/* ---------- 회차 나누기: 줄 맨 앞(또는 태그 바로 뒤)의 ##이름 ---------- */
const MARK=/(?:^|\n)[ \t]*##[ \t]*([^\s#<][^\n]*?)[ \t]*(?=\n|$)/g;
const SKIP=/^(SCRIPT|STYLE|PRE|CODE|TEXTAREA)$/;
const parseBody=(html:string)=>new DOMParser().parseFromString('<!DOCTYPE html><html><head></head><body>'+html+'</body></html>','text/html');
function findMarks(d:Document){
  const out:Mark[]=[],w=d.createTreeWalker(d.body,NodeFilter.SHOW_TEXT);
  for(let n=w.nextNode();n;n=w.nextNode()){
    let skip=false;for(let p=n.parentElement;p&&p!==d.body;p=p.parentElement)if(SKIP.test(p.tagName)){skip=true;break}
    if(skip)continue;
    for(const m of (n.nodeValue||'').matchAll(MARK)){
      const s=m.index+(m[0].startsWith('\n')?1:0);
      out.push({node:n,start:s,end:m.index+m[0].length,label:m[1].trim().slice(0,100)});
    }
  }
  return out;
}
const hasContent=(el:Element)=>!!el.textContent.trim()||!!el.querySelector('img,hr,table,svg');
function trimEdges(el:Element){
  // 자르고 남은 빈 껍데기는 앞뒤 가장자리에만 생긴다. 본문 중간의 빈 줄 문단은 그대로 둔다.
  const empty=(n:Node)=>n.nodeType===3?!(n.nodeValue||'').trim():n instanceof Element&&!hasContent(n)&&!n.matches('br,hr,img')&&!n.querySelector('[id]')&&!n.id;
  while(el.firstChild&&empty(el.firstChild))el.firstChild.remove();
  while(el.lastChild&&empty(el.lastChild))el.lastChild.remove();
}
function splitEpisodes(html:string,split:boolean):Episode[]{
  const d=parseBody(html);
  const marks=split?findMarks(d):[];
  const box=()=>d.createElement('div');
  if(!marks.length){const b=box();while(d.body.firstChild)b.appendChild(d.body.firstChild);return[{label:null,el:b}]}
  const seg=(a:Mark|null,b:Mark|null)=>{
    const r=d.createRange();
    if(a){
      const rest=(a.node.nodeValue||'').slice(a.end),nx=a.node.nextSibling;
      if(!rest.trim()&&nx&&nx.nodeName==='BR')r.setStartAfter(nx);else r.setStart(a.node,a.end);
    }else r.setStart(d.body,0);
    if(b){
      const lead=(b.node.nodeValue||'').slice(0,b.start),pv=b.node.previousSibling;
      if(!lead.trim()&&pv&&pv.nodeName==='BR')r.setEndBefore(pv);else r.setEnd(b.node,b.start);
    }else r.setEnd(d.body,d.body.childNodes.length);
    const el=box();el.appendChild(r.cloneContents());trimEdges(el);return el;
  };
  const eps:Episode[]=[];
  const head=seg(null,marks[0]);
  if(hasContent(head))eps.push({label:null,el:head});
  marks.forEach((m,i)=>eps.push({label:m.label,el:seg(m,marks[i+1]||null)}));
  return eps;
}
function episodeInfo(){
  const d=parseBody(H.value);const marks=findMarks(d);
  if(!marks.length)return{labels:[],count:1};
  const eps=splitEpisodes(H.value,true);
  return{labels:eps.map(e=>e.label||'(머리말)'),count:eps.length};
}

/* ---------- EPUB (Sigil 표준 구조) ---------- */
const XNAME=/^[A-Za-z_][A-Za-z0-9_.\-]*$/;
const DROP='script,iframe,object,embed,noscript,form,base,meta,link,style,title';
const MAGIC:Record<string,number[]>={png:[0x89,0x50,0x4e,0x47],jpg:[0xff,0xd8],gif:[0x47,0x49,0x46]};
/* 본문 파일 나누기: Sigil 과 같은 표시 */
const SPLIT_SEL='hr.sigil_split_marker';
const SPLIT_TAG='<hr class="sigil_split_marker" />';
/* 목차: 제목(h1~h6)과 data-toc-level="1~6" 을 붙인 요소에서 만든다. data-toc-level="0" 은 목차에서 뺀다.
   seen 은 문서 전체에서 같은 글이 몇 번째인지 세는 데 쓴다(회차·파일을 나눠도 키가 같도록). */
const HSEL='h1,h2,h3,h4,h5,h6,[data-toc-level]';
function headingsOf(el:Element,seen:Map<string,number>){
  const out:Heading[]=[];
  for(const h of el.querySelectorAll(HSEL)){
    const dl=h.getAttribute('data-toc-level'),tag=h.tagName.toLowerCase(),isH=/^h[1-6]$/.test(tag);
    if(dl==='0')continue;
    const explicit=/^[1-6]$/.test((dl||'').trim());
    if(!explicit&&!isH)continue;
    const text=h.textContent.replace(/\s+/g,' ').trim();
    const base=tag+'|'+text,n=(seen.get(base)||0)+1;seen.set(base,n);
    out.push({h,tag,lvl:explicit?+(dl||'').trim():+tag[1],explicit,text,key:base+'|'+n});
  }
  return out;
}
function tocEntries<T extends Heading>(heads:T[]){
  const lv=tocCfg.levels,out:(T&TocRow)[]=[];let prev=0;
  for(const x of heads){
    if(!x.text||(!x.explicit&&!lv.includes(x.lvl)))continue;
    const ov=tocCfg.items[x.key]||{},rank=x.explicit?x.lvl:lv.indexOf(x.lvl)+1,want=ov.level||rank;
    const r={...x,rank,want,label:ov.label||x.text,off:!!ov.off,custom:!!(ov.label||ov.level||ov.off),depth:0};
    if(!r.off){r.depth=Math.max(1,Math.min(want,prev+1));prev=r.depth}
    out.push(r);
  }
  return out;
}
/* 회차 안을 본문 파일(Section0001…)로 나눈다 */
function splitSections(el:HTMLElement):HTMLElement[]{
  const marks=[...el.querySelectorAll(SPLIT_SEL)];
  if(!marks.length)return[el];
  const d=el.ownerDocument;
  const seg=(a:Element|null,b:Element|null)=>{
    const r=d.createRange();
    if(a)r.setStartAfter(a);else r.setStart(el,0);
    if(b)r.setEndBefore(b);else r.setEnd(el,el.childNodes.length);
    const box=d.createElement('div');box.appendChild(r.cloneContents());
    box.querySelectorAll(SPLIT_SEL).forEach(x=>x.remove());trimEdges(box);return box;
  };
  const parts=[seg(null,marks[0]),...marks.map((m,i)=>seg(m,marks[i+1]||null))].filter(hasContent);
  return parts.length?parts:[el];
}
function sanitize(el:Element,ctx:{images:EpubImage[];imgSeen:Map<string,string>}){
  el.querySelectorAll(DROP).forEach(e=>e.remove());
  const cw=el.ownerDocument.createTreeWalker(el,NodeFilter.SHOW_COMMENT),cm:Comment[]=[];while(cw.nextNode())cm.push(cw.currentNode as Comment);cm.forEach(n=>n.remove());
  for(const e of el.querySelectorAll('*'))for(const a of [...e.attributes]){
    const n=a.name.toLowerCase();
    if(n.startsWith('on')||n==='srcset'||!XNAME.test(a.name)||((n==='href'||n==='src')&&/^\s*javascript:/i.test(a.value)))e.removeAttribute(a.name);
  }
  for(const img of [...el.querySelectorAll('img')]){
    const m=(img.getAttribute('src')||'').match(/^data:image\/(png|jpe?g|gif);base64,([\s\S]*)$/i);
    let name:string|null=null;
    if(m){
      try{
        const key=m[2].replace(/\s+/g,'');
        name=ctx.imgSeen.get(key)||null;
        if(!name){
          const ext=m[1].toLowerCase().startsWith('j')?'jpg':m[1].toLowerCase();
          const bin=Uint8Array.from(atob(key),c=>c.charCodeAt(0));
          if(bin.length>8e6||!MAGIC[ext].every((v,i)=>bin[i]===v))throw new Error('넣을 수 없는 그림');
          name='image'+String(ctx.images.length+1).padStart(4,'0')+'.'+ext;
          ctx.images.push({name,data:bin,type:ext==='jpg'?'image/jpeg':'image/'+ext});ctx.imgSeen.set(key,name);
        }
      }catch{name=null}
    }
    if(name){img.setAttribute('src','../Images/'+name);if(!img.hasAttribute('alt'))img.setAttribute('alt','')}
    else{const s=el.ownerDocument.createElement('span');s.className='missing-image';const alt=img.getAttribute('alt');s.textContent=alt?'[이미지: '+alt+']':'[이미지]';img.replaceWith(s)}
  }
}
const xs=new XMLSerializer();
const serialize=(el:Element)=>[...el.childNodes].map(n=>xs.serializeToString(n)).join('').replace(/ xmlns="http:\/\/www\.w3\.org\/1999\/xhtml"/g,'');
const LANG_RE=/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/;
const bookLang=()=>LANG_RE.test((meta.lang||'').trim())?meta.lang.trim():'ko';
const xhtml=(title:string,body:string,headExtra:string,bodyAttr:string,lang:string)=>`<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${lang||'ko'}" lang="${lang||'ko'}">
<head>
  <title>${esc(title)}</title>${headExtra||''}
</head>
<body${bodyAttr||''}>
${body}
</body>
</html>
`;
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16));
const isbnDigits=(s:string|undefined)=>(s||'').replace(/[^0-9Xx]/g,'').toUpperCase();
function isbnValid(s:string|undefined){
  const d=isbnDigits(s);
  if(/^97[89]\d{10}$/.test(d)){let t=0;for(let i=0;i<12;i++)t+=(+d[i])*(i%2?3:1);return(10-t%10)%10===+d[12]}
  if(/^\d{9}[\dX]$/.test(d)){let t=0;for(let i=0;i<10;i++)t+=(d[i]==='X'?10:+d[i])*(10-i);return t%11===0}
  return false;
}
const dateOk=(s:string|undefined)=>/^\d{4}(-\d{2}(-\d{2})?)?$/.test((s||'').trim());
const splitList=(s:string|undefined)=>(s||'').split(/[,，、]/).map(x=>x.trim()).filter(Boolean);
/* 책 한 권(회차 하나)의 EPUB 파일들. ctx: {seen(목차 키), index(몇 번째 권), multi(여러 권인지)} */
function epubFiles(title:string,author:string,ep:Episode,css:string,ctx:{seen:Map<string,number>;index:number;multi:boolean}){
  const id=uuid(),modified=new Date().toISOString().replace(/\.\d+Z$/,'Z'),lang=bookLang();
  const secs=splitSections(ep.el);
  const sctx={images:[] as EpubImage[],imgSeen:new Map<string,string>()};
  secs.forEach(s=>sanitize(s,sctx));
  const secName=(i:number)=>'Section'+String(i+1).padStart(4,'0')+'.xhtml';
  // 목차: 회차 전체에서 한 번에 계산해야 파일을 넘어가도 단계가 이어진다
  const heads:(Heading&{si:number})[]=[];secs.forEach((s,si)=>headingsOf(s,ctx.seen).forEach(h=>heads.push({...h,si})));
  const ids=new Set<string>();secs.forEach(s=>s.querySelectorAll('[id]').forEach(e=>ids.add(e.id)));
  const toc=tocEntries(heads).filter(r=>!r.off).map(r=>{
    let hid=r.h.getAttribute('id');
    if(!hid||!XNAME.test(hid)){let k=1;do{hid='toc-'+(k++)}while(ids.has(hid));ids.add(hid);r.h.setAttribute('id',hid)}
    return{file:secName(r.si),id:hid,label:r.label,depth:r.depth};
  });
  // 파일을 넘어가는 링크(#id) → SectionN.xhtml#id
  const where=new Map<string,number>();secs.forEach((s,si)=>s.querySelectorAll('[id]').forEach(e=>{if(!where.has(e.id))where.set(e.id,si)}));
  secs.forEach((s,si)=>s.querySelectorAll('a[href^="#"]').forEach(a=>{
    let t=(a.getAttribute('href')||'').slice(1);try{t=decodeURIComponent(t)}catch{}
    const at=where.get(t);if(at!==undefined&&at!==si)a.setAttribute('href',secName(at)+'#'+t);
  }));
  const bodies=secs.map(serialize),images=sctx.images;
  const entries:NavEntry[]=toc.length?toc:[{file:secName(0),id:null,label:title,depth:1}];
  const href=(e:NavEntry)=>e.file+(e.id?'#'+e.id:'');
  const root:{kids:NavNode[]}={kids:[]},stack=[root];let maxDepth=1;
  for(const e of entries){
    while(stack.length>e.depth)stack.pop();
    const node:NavNode={e,kids:[]};stack[stack.length-1].kids.push(node);stack.push(node);
    maxDepth=Math.max(maxDepth,e.depth);
  }
  const navOl=(kids:NavNode[],ind:string):string=>ind+'<ol>\n'+kids.map(k=>ind+'  <li><a href="'+href(k.e)+'">'+esc(k.e.label)+'</a>'+
    (k.kids.length?'\n'+navOl(k.kids,ind+'    ')+'\n'+ind+'  ':'')+'</li>').join('\n')+'\n'+ind+'</ol>';
  let po=0;
  const ncxPts=(kids:NavNode[],ind:string):string=>kids.map(k=>{
    const n=++po;
    return `${ind}<navPoint id="navPoint-${n}" playOrder="${n}">\n${ind}  <navLabel>\n${ind}    <text>${esc(k.e.label)}</text>\n${ind}  </navLabel>\n${ind}  <content src="Text/${href(k.e)}"/>`+
      (k.kids.length?'\n'+ncxPts(k.kids,ind+'  '):'')+`\n${ind}</navPoint>`;
  }).join('\n');
  const cv=cover?{name:'cover.'+cover.ext,...cover}:null;
  // 메타데이터
  const md=[`    <dc:identifier id="BookId">urn:uuid:${id}</dc:identifier>`];
  if(isbnValid(meta.isbn))md.push(`    <dc:identifier id="isbn">urn:isbn:${isbnDigits(meta.isbn)}</dc:identifier>`);
  md.push(`    <dc:title id="title">${esc(title)}</dc:title>`,`    <dc:language>${lang}</dc:language>`);
  splitList(author).forEach((a,i)=>{
    md.push(`    <dc:creator id="cre${i+1}">${esc(a)}</dc:creator>`,`    <meta refines="#cre${i+1}" property="role" scheme="marc:relators">aut</meta>`);
    if(i===0&&(meta.authorSort||'').trim())md.push(`    <meta refines="#cre1" property="file-as">${esc(meta.authorSort.trim())}</meta>`);
  });
  if((meta.publisher||'').trim())md.push(`    <dc:publisher>${esc(meta.publisher.trim())}</dc:publisher>`);
  if(dateOk(meta.date))md.push(`    <dc:date>${meta.date.trim()}</dc:date>`);
  if((meta.description||'').trim())md.push(`    <dc:description>${esc(meta.description.trim())}</dc:description>`);
  for(const s of splitList(meta.subjects))md.push(`    <dc:subject>${esc(s)}</dc:subject>`);
  if((meta.rights||'').trim())md.push(`    <dc:rights>${esc(meta.rights.trim())}</dc:rights>`);
  if((meta.series||'').trim()){
    const base=parseFloat(meta.seriesIndex);
    const pos=ctx.multi?(isFinite(base)?base:1)+ctx.index:(isFinite(base)?base:null);
    md.push(`    <meta property="belongs-to-collection" id="c01">${esc(meta.series.trim())}</meta>`,`    <meta refines="#c01" property="collection-type">series</meta>`);
    if(pos!=null)md.push(`    <meta refines="#c01" property="group-position">${pos}</meta>`);
    md.push(`    <meta name="calibre:series" content="${esc(meta.series.trim())}"/>`);
    if(pos!=null)md.push(`    <meta name="calibre:series_index" content="${pos}"/>`);
  }
  md.push(`    <meta property="dcterms:modified">${modified}</meta>`);
  const items=[`    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>`,`    <item id="nav.xhtml" href="Text/nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`];
  const spine:string[]=[];
  if(cv){
    md.push(`    <meta name="cover" content="${cv.name}"/>`);
    items.push(`    <item id="cover.xhtml" href="Text/cover.xhtml" media-type="application/xhtml+xml" properties="svg"/>`);
    spine.push(`    <itemref idref="cover.xhtml"/>`);
  }
  bodies.forEach((_,i)=>{items.push(`    <item id="${secName(i)}" href="Text/${secName(i)}" media-type="application/xhtml+xml"/>`);spine.push(`    <itemref idref="${secName(i)}"/>`)});
  items.push(`    <item id="Style0001.css" href="Styles/Style0001.css" media-type="text/css"/>`);
  if(cv)items.push(`    <item id="${cv.name}" href="Images/${cv.name}" media-type="${cv.type}" properties="cover-image"/>`);
  for(const im of images)items.push(`    <item id="${im.name}" href="Images/${im.name}" media-type="${im.type}"/>`);
  spine.push(`    <itemref idref="nav.xhtml" linear="no"/>`);
  const opf=`<?xml version="1.0" encoding="utf-8"?>
<package version="3.0" unique-identifier="BookId" xmlns="http://www.idpf.org/2007/opf">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf">
${md.join('\n')}
  </metadata>
  <manifest>
${items.join('\n')}
  </manifest>
  <spine toc="ncx">
${spine.join('\n')}
  </spine>${cv?'\n  <guide>\n    <reference type="cover" title="Cover" href="Text/cover.xhtml"/>\n  </guide>':''}
</package>
`;
  const ncx=`<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="urn:uuid:${id}"/>
    <meta name="dtb:depth" content="${maxDepth}"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle>
    <text>${esc(title)}</text>
  </docTitle>
  <navMap>
${ncxPts(root.kids,'    ')}
  </navMap>
</ncx>
`;
  const nav=xhtml(title,`  <nav epub:type="toc" id="toc" role="doc-toc">
    <h1>목차</h1>
${navOl(root.kids,'    ')}
  </nav>
  <nav epub:type="landmarks" id="landmarks" hidden="">
    <h1>랜드마크</h1>
    <ol>${cv?'\n      <li><a epub:type="cover" href="cover.xhtml">표지</a></li>':''}
      <li><a epub:type="toc" href="#toc">목차</a></li>
      <li><a epub:type="bodymatter" href="${secName(0)}">본문</a></li>
    </ol>
  </nav>`,'','',lang);
  const files:ZipFile[]=[
    {name:'mimetype',data:'application/epub+zip'},
    {name:'META-INF/container.xml',data:`<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
`},
    {name:'OEBPS/content.opf',data:opf},
    {name:'OEBPS/toc.ncx',data:ncx},
    {name:'OEBPS/Text/nav.xhtml',data:nav},
  ];
  if(cv)files.push({name:'OEBPS/Text/cover.xhtml',data:xhtml('Cover',`  <div style="text-align: center; padding: 0pt; margin: 0pt;">
    <svg xmlns="http://www.w3.org/2000/svg" height="100%" preserveAspectRatio="xMidYMid meet" version="1.1" viewBox="0 0 ${cv.w} ${cv.h}" width="100%" xmlns:xlink="http://www.w3.org/1999/xlink">
      <image width="${cv.w}" height="${cv.h}" xlink:href="../Images/${cv.name}"/>
    </svg>
  </div>`,'',' epub:type="cover"',lang)});
  bodies.forEach((b,i)=>files.push({name:'OEBPS/Text/'+secName(i),data:xhtml(title,b,'\n  <link href="../Styles/Style0001.css" type="text/css" rel="stylesheet"/>','',lang)}));
  files.push({name:'OEBPS/Styles/Style0001.css',data:css.replace(/@import[^;]*;/gi,'')});
  if(cv)files.push({name:'OEBPS/Images/'+cv.name,data:cv.data});
  for(const im of images)files.push({name:'OEBPS/Images/'+im.name,data:im.data});
  return files;
}
const baseTitle=()=>TI.value.trim()||(fileStem()!=='playground'?fileStem():'')||'제목 없음';
/* 지금 저장하면 만들어질 책 목록 (저장과 구조 보기가 같은 계획을 쓴다) */
function planBooks(split:boolean):BookPlan{
  const title=baseTitle(),author=AU.value.trim();
  const eps=splitEpisodes(H.value,split);
  const bookTitle=(l:string|null)=>l==null?title:(title==='제목 없음'?l:title+' '+l);
  const names=bookNames(eps,title),seen=new Map<string,number>();
  const list:BookPlanItem[]=eps.map((ep,i)=>{
    const files=epubFiles(bookTitle(ep.label),author,ep,C.value,{seen,index:i,multi:eps.length>1});
    return{name:names[i],label:ep.label,files};
  });
  return{title,list,zipName:(safeName(title)||'playground')+'.zip'};
}
function bookNames(eps:Episode[],title:string){
  const used=new Set<string>();
  return eps.map(ep=>{
    const stem=safeName(ep.label||title)||'playground';let n=stem,k=2;
    while(used.has(n.toLowerCase()))n=stem+'-'+(k++);
    used.add(n.toLowerCase());return n+'.epub';
  });
}
/* 목차 편집기와 요약이 쓰는 가벼운 계산 (EPUB 파일은 만들지 않음) */
function tocPlan(){
  const eps=splitEpisodes(H.value,$('epSplit').checked),seen=new Map<string,number>(),names=bookNames(eps,baseTitle());
  return eps.map((ep,i)=>({name:names[i],rows:tocEntries(headingsOf(ep.el,seen))}));
}
const tocCountText=(books:ReturnType<typeof tocPlan>)=>{
  const on=books.reduce((a,b)=>a+b.rows.filter(r=>!r.off).length,0);
  return on?on+'개 항목':'제목 없음 · 책 제목 하나';
};

/* ---------- EPUB 저장 창 ---------- */
let lastFocus:Element|null=null;
function refreshEpisodes(){
  const info=episodeInfo();
  $('epSplitRow').hidden=info.labels.length===0;
  $('epSplitText').textContent='회차 나누기 · EPUB '+info.count+'개 (zip으로 묶어 저장)';
  if(info.count===1&&info.labels.length)$('epSplitText').textContent='회차 이름으로 저장 · '+info.labels[0]+'.epub';
  $('epList').textContent=info.labels.length&&$('epSplit').checked?'회차: '+info.labels.join(', '):'';
  $('epTocText').textContent=tocCountText(tocPlan());
  return info;
}
function openEpub(){
  lastFocus=document.activeElement?.closest('#menu')?$('menuBtn'):document.activeElement;
  if(!TI.value.trim()){const s=fileStem();TI.placeholder=s==='playground'?'제목 없음':s}
  $('epMsg').textContent='';refreshEpisodes();showCover();checkMeta();
  $('ep').hidden=false;TI.focus();
}
function closeEpub(){$('ep').hidden=true;focusOn(lastFocus)}
/* ---------- 메타데이터 칸 ---------- */
const metaInputs=[...root.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('[data-meta]')];
function hangulRatio(){
  const t=H.value.slice(0,60000).replace(/<[^>]*>/g,'');
  const k=(t.match(/[가-힣]/g)||[]).length,a=(t.match(/[A-Za-z가-힣]/g)||[]).length;
  return a?k/a:0;
}
function checkMeta(){
  const msgs=[];
  if((meta.isbn||'').trim()&&!isbnValid(meta.isbn))msgs.push('ISBN 확인 숫자가 맞지 않아 책에 넣지 않아요');
  if((meta.date||'').trim()&&!dateOk(meta.date))msgs.push('발행일은 2025-02-27 처럼 써 주세요 (지금은 넣지 않아요)');
  if((meta.lang||'').trim()&&!LANG_RE.test(meta.lang.trim()))msgs.push('언어 코드가 올바르지 않아 ko 로 넣어요');
  const lang=bookLang();
  if(!/^ko\b/i.test(lang)&&hangulRatio()>0.3)msgs.push('본문이 한국어인데 언어가 '+lang+' 이에요. ko 로 바꾸면 리더가 한글 글꼴·줄바꿈을 맞게 써요');
  $('epMetaMsg').textContent=msgs.join(' · ');
  const n=META_KEYS.filter(k=>(meta[k]||'').trim()).length;
  $('epMetaSum').textContent=n?n+'개 입력됨':'출판사·발행일·ISBN·언어…';
}
function fillMeta(){for(const i of metaInputs)i.value=meta[i.dataset.meta||'']||'';checkMeta()}
for(const i of metaInputs)i.addEventListener('input',()=>{
  meta=normMeta({...meta,[i.dataset.meta||'']:i.value});
  checkMeta();persistLocal();cloudSave();scheduleBook();
});

/* ---------- 햄버거 메뉴: 저장 · 보기 방식 · 사용법 ---------- */
let menuReturn:Element|null=null;
function openMenu(focusId?:'helpEpisodes'){
  menuReturn=document.activeElement;
  $('menuWrap').hidden=false;$('menuBtn').setAttribute('aria-expanded','true');
  const target=focusId?$(focusId):null;
  if(target){target.open=true;target.querySelector('summary')?.focus();target.scrollIntoView({block:'start'})}
  else $('menuClose').focus();
}
function closeMenu(restore?:boolean){
  if($('menuWrap').hidden)return;
  $('menuWrap').hidden=true;$('menuBtn').setAttribute('aria-expanded','false');
  if(restore!==false)focusOn(menuReturn);
}
$('menuBtn').addEventListener('click',()=>$('menuWrap').hidden?openMenu():closeMenu());
$('menuClose').addEventListener('click',()=>closeMenu());
$('menuWrap').addEventListener('click',e=>{if(e.target===$('menuWrap'))closeMenu()});
$('helpLink').addEventListener('click',()=>openMenu('helpEpisodes'));
$('epubOpen').addEventListener('click',()=>$('epubFile').click());
$('epubFile').addEventListener('change',()=>{const [f]=takeFiles($('epubFile'));if(f){closeMenu();importEpub(f)}});
$('splitBtn').addEventListener('click',()=>{
  const s=H.selectionStart,e=H.selectionEnd,v=H.value;
  const head=v.slice(0,s),tail=v.slice(e);
  const ins=(head&&!head.endsWith('\n')?'\n':'')+SPLIT_TAG+(tail.startsWith('\n')?'':'\n');
  H.focus();H.setRangeText(ins,s,e,'end');render();toast('파일 나누기 표시를 넣었어요');
});

$('epub').addEventListener('click',()=>{closeMenu(false);menuReturn=null;openEpub()});
$('epCancel').addEventListener('click',closeEpub);
$('ep').addEventListener('click',e=>{if(e.target===$('ep'))closeEpub()});
on(document,'keydown',e=>{
  if(e.key!=='Escape')return;
  if(!$('ep').hidden)closeEpub();else if(!$('menuWrap').hidden)closeMenu();
});
$('epTocBtn').addEventListener('click',()=>{closeEpub();setTab('toc');$('tabToc').focus()});
$('epSplit').addEventListener('change',()=>{refreshEpisodes();scheduleBook();scheduleToc()});
for(const i of [TI,AU])i.addEventListener('input',()=>{persistLocal();cloudSave();scheduleBook();scheduleToc()});

/* ---------- EPUB 구조 보기 (Sigil 북 브라우저) ---------- */
const MT:Record<string,string>={opf:'application/oebps-package+xml',ncx:'application/x-dtbncx+xml',xhtml:'application/xhtml+xml',css:'text/css',xml:'application/xml',jpg:'image/jpeg',png:'image/png',gif:'image/gif'};
const mediaType=(n:string)=>n==='mimetype'?'text/plain':MT[extOf(n)]||'application/octet-stream';
const kindOf=(n:string)=>{const e=extOf(n);return e==='xhtml'?'xhtml':e==='css'?'css':/^(jpg|png|gif)$/.test(e)?'img':/^(opf|ncx|xml)$/.test(e)?e:'etc'};
const bytesOf=(d:FileData)=>typeof d==='string'?enc.encode(d):d;
const kb=(n:number)=>n<1024?n+' B':(n/1024).toFixed(n<10240?1:0)+' KB';
const b64=(u:Bytes)=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(s)};
let bookPlan:BookPlan|null=null,bookSel:{book:string;path:string}|null=null,bookT:number|null=null,fvMode='code',fvUrl:string|null=null;
const openKeys=new Map<string,boolean>();
const bookOn=()=>!$('stageStruct').hidden;
function scheduleBook(){if(!bookOn())return;clearTimeout(bookT);bookT=setTimeout(renderBook,350)}
function el<K extends keyof HTMLElementTagNameMap>(tag:K,cls?:string|null,text?:string|null):HTMLElementTagNameMap[K]{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function folder(parent:Element,label:string,key:string,def:boolean,size?:number,extraCls?:string){
  const d=el('details');d.open=openKeys.get(key)??def;
  d.addEventListener('toggle',()=>openKeys.set(key,d.open));
  const s=el('summary',extraCls||'folder');s.appendChild(el('span','nm',label));if(size!=null)s.appendChild(el('span','sz',kb(size)));
  d.appendChild(s);const kids=el('div','kids');d.appendChild(kids);parent.appendChild(d);return kids;
}
function renderBook(){
  let plan:BookPlan;
  try{plan=planBooks($('epSplit').checked)}catch(e){$('tree').textContent='구조를 만들 수 없어요: '+errorText(e);return}
  bookPlan=plan;
  let total=0;
  for(const b of plan.list){for(const f of b.files)f.size=bytesOf(f.data).length;const size=zip(b.files).size;b.size=size;total+=size}
  const multi=plan.list.length>1;
  $('bookSum').textContent=multi?plan.list.length+'권 · '+kb(total):kb(total);
  // 책 정보
  const m=$('bookMeta');m.textContent='';
  const row=(k:string,v:string)=>{m.appendChild(el('dt',null,k));m.appendChild(el('dd',null,v))};
  row('제목',plan.title);row('저자',AU.value.trim()||'없음');
  if((meta.publisher||'').trim())row('출판사',meta.publisher.trim());
  if(dateOk(meta.date))row('발행일',meta.date.trim());
  if(isbnValid(meta.isbn))row('ISBN',isbnDigits(meta.isbn));
  row('언어',bookLang());
  row('표지',cover?cover.ext.toUpperCase()+' '+cover.w+'×'+cover.h:'없음');
  const marks=findMarks(parseBody(H.value)).length;
  row('회차',marks?($('epSplit').checked?plan.list.length+'권으로 나눔':'나누기 꺼짐 · 1권'):'표시 없음 · 1권');
  row('목차',tocCountText(tocPlan()));
  const tb=el('button','btn','목차 구성');tb.addEventListener('click',()=>setTab('toc'));m.appendChild(tb);
  const set=el('button','btn','제목·저자·표지 설정 / 저장');set.addEventListener('click',openEpub);m.appendChild(set);
  // 파일 트리
  const t=$('tree');t.textContent='';
  const host=multi?folder(t,plan.zipName,'zip',true,total,'bk'):t;
  plan.list.forEach((b,bi)=>{
    const bookKids=folder(host,b.name,'book:'+b.name,!multi||bi===0,b.size,'bk');
    const root:Dir<{label:string;fi:number}>={dirs:new Map(),files:[]};
    b.files.forEach((f,fi)=>{
      const parts=f.name.split('/');let n=root;
      for(const p of parts.slice(0,-1)){let sub=n.dirs.get(p);if(!sub){sub={dirs:new Map(),files:[]};n.dirs.set(p,sub)}n=sub}
      n.files.push({label:parts[parts.length-1],fi});
    });
    const draw=(node:typeof root,parent:Element,path:string)=>{
      for(const [name,sub] of node.dirs){
        const key='dir:'+b.name+':'+path+name;
        draw(sub,folder(parent,name+'/',key,name==='OEBPS'||name==='Text'||name==='Images'||name==='Styles'),path+name+'/');
      }
      for(const it of node.files){
        const f=b.files[it.fi];
        const btn=el('button','file');btn.type='button';
        btn.appendChild(el('span','ic k-'+kindOf(f.name)));btn.appendChild(el('span','nm',it.label));btn.appendChild(el('span','sz',kb(f.size||0)));
        btn.title=f.name+' · '+mediaType(f.name);
        if(bookSel&&bookSel.book===b.name&&bookSel.path===f.name)btn.setAttribute('aria-current','true');
        btn.addEventListener('click',()=>{
          bookSel={book:b.name,path:f.name};
          for(const o of t.querySelectorAll('.file[aria-current]'))o.removeAttribute('aria-current');
          btn.setAttribute('aria-current','true');
          setTab('file');showFile();
        });
        parent.appendChild(btn);
      }
    };
    draw(root,bookKids,'');
  });
  if(bookSel)showFile();
}
function inlineXhtml(text:string,b:BookPlanItem){
  const css=b.files.find(x=>x.name.endsWith('.css'))?.data||'';
  let out=text.replace(/<link[^>]*Style0001\.css[^>]*\/>/,()=>'<style>'+String(css).replace(/<\/style/gi,'<\\/style')+'</style>');
  for(const im of b.files.filter(x=>x.name.startsWith('OEBPS/Images/'))){
    const fn=fileNameOf(im.name);
    out=out.split('../Images/'+fn).join('data:'+mediaType(im.name)+';base64,'+b64(bytesOf(im.data)));
  }
  return out;
}
function showFile(){
  const body=$('fvBody');body.textContent='';
  if(fvUrl){URL.revokeObjectURL(fvUrl);fvUrl=null}
  const pick=bookSel,b=pick&&bookPlan?.list.find(x=>x.name===pick.book);
  const f=b&&b.files.find(x=>x.name===pick.path);
  if(!f||!bookPlan){
    $('fvPath').textContent='';$('fvInfo').textContent='';$('fvMode').hidden=true;
    const e=el('div','fv-empty');e.appendChild(el('b',null,bookSel?'이 파일은 이제 없어요':'파일을 골라 주세요'));
    e.appendChild(el('span',null,'왼쪽 EPUB 구조에서 파일을 누르면 여기에 내용이 보여요.'));body.appendChild(e);return;
  }
  $('fvPath').textContent=(bookPlan.list.length>1?b.name+' / ':'')+f.name;
  $('fvInfo').textContent=mediaType(f.name)+' · '+kb(bytesOf(f.data).length);
  const isX=extOf(f.name)==='xhtml',type=mediaType(f.name);
  $('fvMode').hidden=!isX;
  if(type.startsWith('image/')){
    fvUrl=URL.createObjectURL(new Blob([f.data],{type}));
    const i=el('img');i.src=fvUrl;i.alt=f.name;body.appendChild(i);return;
  }
  const text=typeof f.data==='string'?f.data:new TextDecoder().decode(f.data);
  if(isX&&fvMode==='render'){
    const fr=el('iframe');fr.setAttribute('sandbox','');fr.title=f.name+' 렌더링';fr.srcdoc=inlineXhtml(text,b);body.appendChild(fr);return;
  }
  body.appendChild(el('pre',null,text));
}
for(const btn of $('fvMode').querySelectorAll('button')){
  btn.addEventListener('click',()=>{
    fvMode=btn.dataset.m||'code';
    for(const o of $('fvMode').querySelectorAll('button'))o.setAttribute('aria-pressed',o===btn?'true':'false');
    showFile();
  });
}
const TABS={prev:['tabPrev','stagePrev'],toc:['tabToc','stageToc'],file:['tabFile','stageStruct']};
function setTab(which:'prev'|'toc'|'file'){
  for(const [k,[t,s]] of Object.entries(TABS)){$(t).setAttribute('aria-selected',String(k===which));$(s).hidden=k!==which}
  $('widthSeg').hidden=which!=='prev';
  if(which==='file'){renderBook();showFile()}
  if(which==='toc')renderToc();
}
$('tabPrev').addEventListener('click',()=>setTab('prev'));
$('tabToc').addEventListener('click',()=>setTab('toc'));
$('tabFile').addEventListener('click',()=>setTab('file'));

/* ---------- 목차 구성 ---------- */
let tocT:number|null=null;
function scheduleToc(){if($('stageToc').hidden)return;clearTimeout(tocT);tocT=setTimeout(renderToc,350)}
function tocChanged(rerender:boolean){
  persistLocal();cloudSave();scheduleBook();
  if(rerender)renderToc();
}
function setTocItem(key:string,patch:TocItem){
  const cur:TocItem={...(tocCfg.items[key]||{}),...patch};
  for(const k of ['off','label','level'] as const)if(cur[k]==null||cur[k]===false||cur[k]==='')delete cur[k];
  const items={...tocCfg.items};
  if(Object.keys(cur).length)items[key]=cur;else delete items[key];
  tocCfg={levels:tocCfg.levels,items};
}
function renderToc(){
  if($('stageToc').hidden)return;
  // 다시 그려도 보던 입력 칸의 포커스·커서를 지킨다
  const a=document.activeElement,row=a&&a.closest<HTMLElement>('#tocBody .tr');
  const keep=row&&a instanceof HTMLElement?{key:row.dataset.key||'',role:a.dataset.role,s:a instanceof HTMLInputElement?a.selectionStart:null,e:a instanceof HTMLInputElement?a.selectionEnd:null}:null;
  for(const b of $('tocLv').querySelectorAll('button'))b.setAttribute('aria-pressed',String(tocCfg.levels.includes(Number(b.dataset.l))));
  const books=tocPlan(),body=$('tocBody');body.textContent='';
  $('tocSum').textContent=tocCountText(books)+(books.length>1?' · '+books.length+'권':'');
  const multi=books.length>1;
  for(const b of books){
    if(multi)body.appendChild(el('div','tc-book',b.name+' · '+b.rows.filter(r=>!r.off).length+'개'));
    if(!b.rows.length){body.appendChild(el('p','tc-none','넣을 제목이 없어요. 목차에는 책 제목 하나만 들어가요.'));continue}
    for(const r of b.rows){
      const tr=el('div','tr'+(r.off?' off':''));tr.dataset.key=r.key;tr.dataset.text=r.text;tr.dataset.rank=String(r.rank);tr.dataset.want=String(r.want);
      tr.style.setProperty('--d',String(r.off?r.want:r.depth));
      const cb=el('input');cb.type='checkbox';cb.checked=!r.off;cb.dataset.role='on';cb.setAttribute('aria-label','목차에 넣기: '+r.text);
      const tag=el('span','tag',r.tag);
      const lbl=el('input','lbl');lbl.value=r.label;lbl.placeholder=r.text;lbl.maxLength=200;lbl.dataset.role='label';lbl.setAttribute('aria-label','목차 이름 ('+r.text+')');lbl.disabled=r.off;
      const out=el('button','ib','←');out.dataset.role='out';out.setAttribute('aria-label','한 단계 위로');out.disabled=r.off||r.want<=1;
      const inn=el('button','ib','→');inn.dataset.role='in';inn.setAttribute('aria-label','한 단계 아래로');inn.disabled=r.off||r.want>=6;
      const rs=el('button','ib rs','↺');rs.dataset.role='reset';rs.setAttribute('aria-label','원래대로');rs.title='원래대로';rs.hidden=!r.custom;
      if(!r.off&&r.depth!==r.want)tr.title='바로 위 항목보다 두 단계 이상 깊어질 수 없어 '+r.depth+'단계로 들어가요';
      for(const c of [cb,tag,lbl,out,inn,rs])tr.appendChild(c);
      body.appendChild(tr);
    }
  }
  if(keep){
    const t=body.querySelector<HTMLInputElement|HTMLButtonElement>('.tr[data-key="'+CSS.escape(keep.key)+'"] [data-role="'+keep.role+'"]');
    if(t&&!t.disabled){t.focus();if(t instanceof HTMLInputElement&&keep.role==='label'&&keep.s!=null)try{t.setSelectionRange(keep.s,keep.e)}catch{}}
  }
}
$('tocBody').addEventListener('change',e=>{
  const t=e.target as HTMLInputElement,row=t.closest<HTMLElement>('.tr'),key=row?.dataset.key;if(!row||!key||t.dataset.role!=='on')return;
  setTocItem(key,{off:!t.checked});tocChanged(true);
});
$('tocBody').addEventListener('input',e=>{
  const t=e.target as HTMLInputElement,row=t.closest<HTMLElement>('.tr'),key=row?.dataset.key;if(!row||!key||t.dataset.role!=='label')return;
  const v=t.value.trim();
  setTocItem(key,{label:v&&v!==row.dataset.text?t.value:''});
  const rs=row.querySelector<HTMLElement>('.rs');if(rs)rs.hidden=!tocCfg.items[key];
  tocChanged(false); // 입력 중에는 다시 그리지 않는다
});
$('tocBody').addEventListener('click',e=>{
  const t=(e.target as Element).closest('button'),row=t&&t.closest<HTMLElement>('.tr'),key=row?.dataset.key;if(!row||!key)return;
  const want=Number(row.dataset.want),rank=Number(row.dataset.rank);
  if(t.dataset.role==='reset'){setTocItem(key,{off:null,label:null,level:null});tocChanged(true);return}
  const next=Math.max(1,Math.min(6,want+(t.dataset.role==='in'?1:-1)));
  setTocItem(key,{level:next===rank?null:next});tocChanged(true);
});
for(const b of $('tocLv').querySelectorAll('button')){
  b.addEventListener('click',()=>{
    const l=Number(b.dataset.l),has=tocCfg.levels.includes(l);
    if(has&&tocCfg.levels.length===1){toast('제목 단계는 하나 이상 골라야 해요');return}
    tocCfg={levels:has?tocCfg.levels.filter(x=>x!==l):[...tocCfg.levels,l].sort(),items:tocCfg.items};
    tocChanged(true);
  });
}
$('tocReset').addEventListener('click',()=>{
  if(!Object.keys(tocCfg.items).length&&tocCfg.levels.join()==='1,2,3')return;
  tocCfg=normToc(null);tocChanged(true);toast('목차를 처음 상태로 돌렸어요');
});

$('epGo').addEventListener('click',async()=>{
  const go=$('epGo');go.disabled=true;go.textContent='만드는 중…';$('epMsg').textContent='';
  try{
    const plan=planBooks($('epSplit').checked);
    let filename:string,data:Blob;
    if(plan.list.length===1){
      filename=plan.list[0].name;data=zip(plan.list[0].files);
    }else{
      const books:ZipFile[]=[];
      for(const b of plan.list)books.push({name:b.name,data:new Uint8Array(await zip(b.files).arrayBuffer())});
      filename=plan.zipName;data=zip(books);
    }
    await dl.save({filename,data});
    closeEpub();
    toast(plan.list.length>1?'EPUB '+plan.list.length+'개를 '+filename+' 로 저장했어요':filename+' 을(를) 저장했어요');
  }catch(e){
    const c=errorField(e,'code');
    if(c==='declined')$('epMsg').textContent='저장을 취소했어요';
    else if(c==='rate_limited')$('epMsg').textContent='잠시 뒤에 다시 눌러 주세요';
    else if(c)$('epMsg').textContent='여기서는 파일로 저장할 수 없어요';
    else $('epMsg').textContent='EPUB을 만들지 못했어요: '+errorText(e);
  }finally{go.disabled=false;go.textContent='저장'}
});

/* ---------- EPUB 파일별 편집 (Sigil 처럼 원래 구조 그대로) ---------- */
const TEXT_EXT=/^(xhtml|html|htm|xml|opf|ncx|css|txt|svg|smil|js|json)$/;
const MEDIA:Record<string,string>={xhtml:'application/xhtml+xml',html:'application/xhtml+xml',htm:'application/xhtml+xml',css:'text/css',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',ttf:'font/ttf',otf:'font/otf',woff:'font/woff',woff2:'font/woff2',ncx:'application/x-dtbncx+xml',opf:'application/oebps-package+xml',xml:'application/xml',mp3:'audio/mpeg',mp4:'video/mp4',js:'application/javascript',txt:'text/plain',smil:'application/smil+xml'};
const OPFNS='http://www.idpf.org/2007/opf',DCNS='http://purl.org/dc/elements/1.1/';
const mediaOfP=(p:string)=>p==='mimetype'?'text/plain':MEDIA[extOf(p)]||'application/octet-stream';
const dirOf=(p:string)=>p.includes('/')?p.slice(0,p.lastIndexOf('/')+1):'';
const isDocP=(p:string|null|undefined)=>/^(xhtml|html|htm)$/.test(extOf(p||''));
const kindOfP=(p:string)=>{const e=extOf(p);return isDocP(p)?'xhtml':e==='css'?'css':/^(jpg|jpeg|png|gif|webp|svg)$/.test(e)?'img':/^(ttf|otf|woff2?)$/.test(e)?'font':/^(opf|ncx|xml)$/.test(e)?e:'etc'};
function relPath(fromFile:string,to:string){
  const a=dirOf(fromFile).split('/').filter(Boolean),b=to.split('/');let i=0;
  while(i<a.length&&i<b.length-1&&a[i]===b[i])i++;
  return '../'.repeat(a.length-i)+b.slice(i).map(encodeURIComponent).join('/');
}
let bk:EditorBook|null=null,bkTimer:number|null=null,bkSaveT:number|null=null,bkWriting=false,bkAgain=false,bkRemote:{name:string}|null=null;
// 책을 열어 둔 상태에서만 부른다
const openBook=()=>{if(!bk)throw new Error('열어 둔 EPUB 이 없어요');return bk};
const uriCache=new Map<string,string>(),bkErrors=new Map<string,string|null>();
const fidNew=()=>Math.random().toString(36).slice(2,10);
const bkText=(p:string)=>{const f=bk&&openBook().files.get(p);return f?(typeof f.data==='string'?f.data:utf8(f.data)):''};
function bkSet(p:string,data:FileData,kind:FileKind,quiet?:boolean){
  const f=openBook().files.get(p);
  if(f){f.kind=kind;f.data=data;f.dirty=true}
  else{openBook().files.set(p,{fid:fidNew(),parts:0,rev:0,kind,data,dirty:true});openBook().order.push(p)}
  uriCache.delete(p);bkErrors.set(p,xmlCheck(p));
  if(!quiet)bkChanged();
}
function bkRemove(p:string){
  const f=openBook().files.get(p);if(!f)return;
  openBook().files.delete(p);openBook().order=openBook().order.filter(x=>x!==p);
  if(f.parts)openBook().removed.push({fid:f.fid,parts:f.parts});
  uriCache.delete(p);bkErrors.delete(p);bkChanged();
}
function xmlCheck(p:string){
  if(!/^(xhtml|html|htm|opf|ncx|xml|svg)$/.test(extOf(p)))return null;
  const d=new DOMParser().parseFromString(bkText(p),'application/xml');
  const pe=d.getElementsByTagName('parsererror')[0];
  return pe?(pe.textContent||'XML 오류').replace(/\s+/g,' ').trim().slice(0,200):null;
}
function opfParse(){
  const d=new DOMParser().parseFromString(bkText(openBook().opfPath),'application/xml');
  return d.getElementsByTagName('parsererror').length?null:d;
}
function writeOpf(d:Document){
  const t=new XMLSerializer().serializeToString(d);
  bkSet(openBook().opfPath,(/^<\?xml/.test(t)?'':'<?xml version="1.0" encoding="utf-8"?>\n')+t,'text');
}
function manifestPathMap(d:Document){
  const m=new Map<string|null,Element>();
  for(const it of byTag(d,'item')){const h=it.getAttribute('href');if(h)m.set(resolvePath(openBook().opfPath,h),it)}
  return m;
}
function spinePaths(d:Document):string[]{
  const byId=new Map(byTag(d,'item').map(it=>[it.getAttribute('id'),resolvePath(openBook().opfPath,it.getAttribute('href')||'')]));
  return byTag(d,'itemref').map(r=>byId.get(r.getAttribute('idref'))).filter(p=>typeof p==='string').filter(p=>p!=='');
}
function uniqId(d:Document,base:string){
  const ids=new Set([...d.querySelectorAll('[id]')].map(e=>e.getAttribute('id')));
  let b=base.replace(/[^A-Za-z0-9_.-]/g,'_');if(!/^[A-Za-z_]/.test(b))b='x'+b;
  let id=b,n=2;while(ids.has(id))id=b+'-'+(n++);return id;
}
function addTo(parent:Element,el:Element,ind:string){
  const d=parent.ownerDocument;
  parent.appendChild(d.createTextNode('\n'+ind));parent.appendChild(el);
}
function tidyChildren(parent:Element,ind:string,endInd:string){
  for(const n of [...parent.childNodes])if(n.nodeType===3&&!(n.nodeValue||'').trim())n.remove();
  const d=parent.ownerDocument;
  for(const el of [...parent.children])parent.insertBefore(d.createTextNode('\n'+ind),el);
  parent.appendChild(d.createTextNode('\n'+endInd));
}

/* 열기 */
async function openBookEditor(file:File){
  if(bk&&!await askConfirm('지금 편집 중인 '+openBook().name+' 을(를) 닫고 '+file.name+' 을(를) 열까요? 닫는 책은 계정에서도 바뀌어요. 필요하면 먼저 EPUB 저장으로 내려받아 두세요.','열기'))return;
  toast(file.name+' 여는 중…');
  let files:Map<string,Bytes>;
  try{files=await unzipEntries(await file.arrayBuffer())}catch(e){toast('EPUB 을 열지 못했어요: '+errorText(e));return}
  const encx=files.get('META-INF/encryption.xml');
  if(encx&&/EncryptedData/.test(utf8(encx))&&!/obfuscation/i.test(utf8(encx))){toast('암호화(DRM)된 EPUB 은 열 수 없어요');return}
  const cont=files.get('META-INF/container.xml');
  const opfPath=cont&&byTag(xmlDoc(cont),'rootfile')[0]?.getAttribute('full-path');
  if(!opfPath||!files.has(opfPath)){toast('EPUB 안에서 content.opf 를 찾지 못했어요');return}
  const old=bk;
  bk={name:file.name.replace(/[\\/:*?"<>|]+/g,'-'),opfPath,files:new Map(),order:[],sel:'',lastDoc:null,removed:[]};
  if(old)for(const f of old.files.values())if(f.parts)openBook().removed.push({fid:f.fid,parts:f.parts});
  uriCache.clear();bkErrors.clear();
  for(const [name,data] of files){
    let kind:FileKind='bin',v:FileData=data;
    if(name==='mimetype'||TEXT_EXT.test(extOf(name))){try{v=new TextDecoder('utf-8',{fatal:true}).decode(data);kind='text'}catch{}}
    bkSet(name,v,kind,true);
  }
  if(!openBook().files.has('mimetype'))bkSet('mimetype','application/epub+zip','text',true);
  const d=opfParse();
  const first=d&&spinePaths(d).find(p=>openBook().files.has(p)&&isDocP(p));
  openBook().sel=first||opfPath;openBook().lastDoc=first||null;
  setBkMode(true);bkRenderAll();
  const errs=[...bkErrors.values()].filter(Boolean).length;
  toast(file.name+' 을(를) 열었어요 · 파일 '+openBook().order.length+'개'+(errs?' · XML 오류 '+errs+'개':''));
  bkQueueSave(0);
}
function setBkMode(on:boolean){
  root.classList.toggle('bk-mode',on);$('bkWork').hidden=!on;
  $('modeWrite').setAttribute('aria-selected',String(!on));$('modeBook').setAttribute('aria-selected',String(on));
  $('bkWork').classList.toggle('empty',!bk);
  const opened=bk||bkRemote;
  $('bkEmptyResume').hidden=!!bk||!bkRemote;$('bkEmptyName').textContent=bkRemote?bkRemote.name:'';
  $('saveBtn').disabled=on&&!bk;
  try{localStorage.setItem(KEY+':bk',on?'1':'')}catch{}
  $('bkResume').hidden=on||!opened;
  if(!on&&opened)$('bkResumeName').textContent=opened.name;
}

/* 화면 */
function bkChanged(){clearTimeout(bkTimer);bkTimer=setTimeout(bkRenderAll,250);bkQueueSave()}
function bkRenderAll(){if(!bk)return;bkRenderTree();bkRenderHead();bkRenderPreview()}
function bkRenderTree(){
  const t=$('bkTree');t.textContent='';
  const d=opfParse(),spine=d?spinePaths(d):[],spIdx=new Map(spine.map((p,i)=>[p,i] as const));
  let total=0;for(const f of openBook().files.values())total+=(bytesOf(f.data).length);
  $('bkName').textContent=openBook().name;$('bkSum').textContent='파일 '+openBook().order.length+'개 · '+kb(total);
  const root:Dir<string>={dirs:new Map(),files:[]};
  for(const p of openBook().order){
    const parts=p.split('/');let n=root;
    for(const seg of parts.slice(0,-1)){let sub=n.dirs.get(seg);if(!sub){sub={dirs:new Map(),files:[]};n.dirs.set(seg,sub)}n=sub}
    n.files.push(p);
  }
  const draw=(node:Dir<string>,parent:Element,path:string)=>{
    for(const [name,sub] of [...node.dirs].sort((a,b)=>a[0].localeCompare(b[0])))draw(sub,folder(parent,name+'/','bk:'+path+name,true),path+name+'/');
    const files=[...node.files].sort((a,b)=>{
      const ia=spIdx.get(a)??1e9,ib=spIdx.get(b)??1e9;
      return ia-ib||a.localeCompare(b);
    });
    for(const p of files){
      const f=openBook().files.get(p);if(!f)continue;
      const btn=el('button','file'),order=spIdx.get(p);btn.type='button';
      btn.appendChild(el('span','ic k-'+kindOfP(p)));btn.appendChild(el('span','nm',fileNameOf(p)));
      if(bkErrors.get(p)){const w=el('span','err','⚠');w.title='XML 오류';btn.appendChild(w)}
      btn.appendChild(el('span','sz',kb(bytesOf(f.data).length)));
      btn.title=p+' · '+mediaOfP(p)+(order===undefined?'':' · 읽는 순서 '+(order+1)+'번째');
      if(p===openBook().sel)btn.setAttribute('aria-current','true');
      btn.addEventListener('click',()=>bkSelect(p));
      parent.appendChild(btn);
    }
  };
  draw(root,t,'');
}
function bkSelect(p:string){
  if(!openBook().files.has(p))return;
  openBook().sel=p;if(isDocP(p))openBook().lastDoc=p;
  for(const o of $('bkTree').querySelectorAll('.file[aria-current]'))o.removeAttribute('aria-current');
  for(const o of $('bkTree').querySelectorAll<HTMLElement>('.file'))if(o.title.split(' · ')[0]===p)o.setAttribute('aria-current','true');
  bkRenderHead();bkRenderPreview();
  if(!$('bkText').hidden){$('bkText').scrollTop=0}
  bkQueueSave(4000);
}
function bkRenderHead(){
  const p=openBook().sel,f=openBook().files.get(p);if(!f)return;
  $('bkPath').textContent=p;
  $('bkInfo').textContent=mediaOfP(p)+' · '+kb(bytesOf(f.data).length);
  const err=bkErrors.get(p);$('bkErr').hidden=!err;$('bkErr').textContent=err?'XML 오류: '+err:'';
  const locked=p==='mimetype'||p==='META-INF/container.xml'||p===openBook().opfPath;
  $('bkDel').hidden=locked;
  $('bkReplace').hidden=f.kind==='text';
  const ta=$('bkText'),bin=$('bkBin');
  if(typeof f.data==='string'){
    ta.hidden=false;bin.hidden=true;
    if(ta.dataset.path!==p||ta.value!==f.data){ta.value=f.data;ta.dataset.path=p}
    ta.readOnly=p==='mimetype';
  }else{
    ta.hidden=true;bin.hidden=false;bin.textContent='';
    if(kindOfP(p)==='img'){const i=el('img');i.src=dataUri(p)||'';i.alt=p;bin.appendChild(i)}
    else bin.appendChild(el('p',null,'이 파일은 미리 볼 수 없어요.'));
    bin.appendChild(el('p',null,'그림·글꼴 같은 파일은 여기서 고칠 수 없어요. "파일 바꾸기"로 다른 파일로 바꿀 수 있어요.'));
  }
}
function dataUri(p:string|null){
  const f=p?openBook().files.get(p):undefined;if(!p||!f)return null;
  const cached=uriCache.get(p);if(cached!==undefined)return cached;
  const u='data:'+mediaOfP(p)+';base64,'+toB64(bytesOf(f.data));
  uriCache.set(p,u);return u;
}
const cssUrls=(css:string,base:string)=>css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,(m:string,q:string,u:string)=>{
  if(/^(data:|https?:|#)/i.test(u))return m;
  const d=dataUri(resolvePath(base,u));return d?'url("'+d+'")':m;
});
function bkRenderPreview(){
  const p=isDocP(openBook().sel)?openBook().sel:openBook().lastDoc;
  $('bkViewPath').textContent=p||'';
  if(!p||!openBook().files.has(p)){$('bkFrame').srcdoc='<p style="font:14px system-ui;color:#666;padding:20px">미리 볼 XHTML 문서를 골라 주세요.</p>';return}
  const d=new DOMParser().parseFromString(bkText(p),'text/html');
  for(const st of d.querySelectorAll('style'))st.textContent=cssUrls(st.textContent,p);
  for(const l of [...d.querySelectorAll('link[href]')]){
    if(!/stylesheet/i.test(l.getAttribute('rel')||''))continue;
    const cp=resolvePath(p,l.getAttribute('href')||''),st=d.createElement('style');
    st.textContent=cp&&openBook().files.has(cp)?cssUrls(bkText(cp),cp):'';l.replaceWith(st);
  }
  for(const i of d.querySelectorAll('img[src]')){const u=dataUri(resolvePath(p,i.getAttribute('src')||''));if(u)i.setAttribute('src',u)}
  for(const i of d.querySelectorAll('image'))for(const a of ['xlink:href','href']){const v=i.getAttribute(a);if(v){const u=dataUri(resolvePath(p,v));if(u)i.setAttribute(a,u)}}
  $('bkFrame').srcdoc='<!DOCTYPE html>'+d.documentElement.outerHTML;
}
let bkEditT:number|null=null;
$('bkText').addEventListener('input',()=>{
  const ta=$('bkText'),p=ta.dataset.path,f=bk&&p?openBook().files.get(p):undefined;if(!p||!f)return;
  f.data=ta.value;f.dirty=true;uriCache.delete(p);
  clearTimeout(bkEditT);
  bkEditT=setTimeout(()=>{
    const before=!!bkErrors.get(p);bkErrors.set(p,xmlCheck(p));
    bkRenderHead();bkRenderPreview();
    if(before!==!!bkErrors.get(p)||p===openBook().opfPath)bkRenderTree();
  },350);
  bkQueueSave();
});
$('bkText').addEventListener('keydown',e=>{
  const t=$('bkText');
  if(e.key==='Tab'&&!e.shiftKey&&!t.readOnly){e.preventDefault();t.setRangeText('  ',t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input'))}
});

/* 파일 다루기 */
const KIND_DIRS:Record<string,string>={img:'Images/',css:'Styles/',font:'Fonts/',xhtml:'Text/'};
function kindDir(kind:string){
  const has=openBook().order.find(p=>kindOfP(p)===kind&&p!=='mimetype');
  if(has)return dirOf(has);
  return dirOf(openBook().opfPath)+(KIND_DIRS[kind]||'Misc/');
}
function bkAddChapter(){
  const d=opfParse();if(!d){toast('content.opf 에 XML 오류가 있어 장을 넣을 수 없어요');return}
  const spine=spinePaths(d),cur=isDocP(openBook().sel)?openBook().sel:(openBook().lastDoc||spine[spine.length-1]);
  const dir=cur?dirOf(cur):kindDir('xhtml');
  let n=1,name='';do{name=dir+'Section'+String(n++).padStart(4,'0')+'.xhtml'}while(openBook().files.has(name));
  let links='';
  if(cur&&openBook().files.has(cur)){
    const cd=new DOMParser().parseFromString(bkText(cur),'text/html');
    links=[...cd.querySelectorAll('link[href]')].filter(l=>/stylesheet/i.test(l.getAttribute('rel')||'')).map(l=>'\n  <link href="'+esc(relPath(name,resolvePath(cur,l.getAttribute('href')||'')||''))+'" type="text/css" rel="stylesheet"/>').join('');
  }
  let lang=(byTag(d,'language')[0]?.textContent||'ko').trim();if(!LANG_RE.test(lang))lang='ko';
  const v3=/^3/.test(d.documentElement.getAttribute('version')||'');
  // 책의 EPUB 버전에 맞는 문서 틀: EPUB 3 은 HTML5, EPUB 2 는 XHTML 1.1
  const tpl=v3?xhtml('새 장','  <h1>새 장</h1>\n  <p></p>',links,'',lang):`<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="${lang}">
<head>
  <title>새 장</title>${links}
</head>
<body>
  <h1>새 장</h1>
  <p></p>
</body>
</html>
`;
  bkSet(name,tpl,'text',true);
  const man=byTag(d,'manifest')[0],sp=byTag(d,'spine')[0];
  const id=uniqId(d,fileNameOf(name));
  const it=d.createElementNS(OPFNS,'item');it.setAttribute('id',id);it.setAttribute('href',relPath(openBook().opfPath,name));it.setAttribute('media-type','application/xhtml+xml');
  addTo(man,it,'    ');tidyChildren(man,'    ','  ');
  const ir=d.createElementNS(OPFNS,'itemref');ir.setAttribute('idref',id);
  const mp=manifestPathMap(d),curItem=cur?mp.get(cur):undefined,curRef=curItem&&byTag(sp,'itemref').find(r=>r.getAttribute('idref')===curItem.getAttribute('id'));
  if(curRef)curRef.after(ir);else sp.appendChild(ir);
  tidyChildren(sp,'    ','  ');
  writeOpf(d);bkSelect(name);bkRenderTree();
  toast(fileNameOf(name)+' 을(를) 만들어 읽는 순서에 넣었어요');
}
async function bkAddFiles(list:File[]){
  const d=opfParse();if(!d){toast('content.opf 에 XML 오류가 있어 파일을 넣을 수 없어요');return}
  const man=byTag(d,'manifest')[0],sp=byTag(d,'spine')[0];let last:string|null=null;
  for(const file of list){
    const k=kindOfP(file.name),dir=kindDir(k);
    const base=file.name.replace(/[\\/:*?"<>|#%\s]+/g,'_');
    let name=dir+base,n=2;while(openBook().files.has(name))name=dir+base.replace(/(\.[^.]+)?$/,'-'+(n++)+'$1');
    const bytes=new Uint8Array(await file.arrayBuffer());
    let v:FileData=bytes,kind:FileKind='bin';
    if(TEXT_EXT.test(extOf(name))){try{v=new TextDecoder('utf-8',{fatal:true}).decode(bytes);kind='text'}catch{}}
    bkSet(name,v,kind,true);
    const id=uniqId(d,fileNameOf(name));
    const it=d.createElementNS(OPFNS,'item');it.setAttribute('id',id);it.setAttribute('href',relPath(openBook().opfPath,name));it.setAttribute('media-type',mediaOfP(name));
    addTo(man,it,'    ');
    if(isDocP(name)){const ir=d.createElementNS(OPFNS,'itemref');ir.setAttribute('idref',id);sp.appendChild(ir)}
    last=name;
  }
  tidyChildren(man,'    ','  ');tidyChildren(sp,'    ','  ');
  writeOpf(d);if(last)bkSelect(last);bkRenderTree();
  toast('파일 '+list.length+'개를 넣었어요');
}
async function bkDelete(p:string){
  if(!await askConfirm(p+' 을(를) 지울까요? 목록(manifest)과 읽는 순서(spine)에서도 빠져요. 이 파일을 가리키는 링크는 직접 고쳐야 해요.','지우기'))return;
  const d=opfParse();
  if(d){
    const it=manifestPathMap(d).get(p);
    if(it){
      const id=it.getAttribute('id');
      for(const r of byTag(d,'itemref'))if(r.getAttribute('idref')===id)r.remove();
      for(const m of byTag(d,'meta'))if(m.getAttribute('name')==='cover'&&m.getAttribute('content')===id)m.remove();
      it.remove();
      for(const x of [byTag(d,'manifest')[0],byTag(d,'spine')[0]])if(x)tidyChildren(x,'    ','  ');
      writeOpf(d);
    }
  }
  const idx=openBook().order.indexOf(p);bkRemove(p);
  bkSelect(openBook().order[Math.min(idx,openBook().order.length-1)]||openBook().opfPath);bkRenderTree();
  toast(fileNameOf(p)+' 을(를) 지웠어요');
}
async function bkReplaceFile(p:string,file:File){
  let bytes:Bytes=new Uint8Array(await file.arrayBuffer());
  const want=mediaOfP(p);
  if(want.startsWith('image/')&&want!=='image/svg+xml'&&(file.type||mediaOfP(file.name))!==want){
    try{ // 파일 이름·형식은 그대로 두고 그림만 그 형식으로 바꾼다
      const bmp=await createImageBitmap(file),cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height;
      const x=cv.getContext('2d');if(!x)throw new Error('그림을 바꿀 수 없어요');if(want==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height)}x.drawImage(bmp,0,0);
      const b=await new Promise<Blob|null>(r=>cv.toBlob(r,want,0.92));if(!b)throw new Error('그림을 바꿀 수 없어요');bytes=new Uint8Array(await b.arrayBuffer());
    }catch{toast(file.name+' 을(를) '+want+' 로 바꾸지 못했어요');return}
  }
  bkSet(p,bytes,'bin');bkRenderHead();toast(fileNameOf(p)+' 을(를) 바꿨어요');
}

/* 책 정보 ↔ content.opf */
function readOpfMeta(d:Document):Meta{
  const md=byTag(d,'metadata')[0]||d,metas=byTag(md,'meta');
  const dc=(n:string)=>byTag(md,n).map(e=>e.textContent.trim()).filter(Boolean);
  const refine=(id:string|null,prop:string)=>{if(!id)return'';const m=metas.find(x=>x.getAttribute('refines')==='#'+id&&x.getAttribute('property')===prop);return m?m.textContent.trim():''};
  const opfAttr=(e:Element,n:string)=>e.getAttributeNS(OPFNS,n)||e.getAttribute('opf:'+n)||'';
  const named=(n:string)=>{const m=metas.find(x=>x.getAttribute('name')===n);return m?(m.getAttribute('content')||'').trim():''};
  const cr=byTag(md,'creator').map(c=>({name:c.textContent.trim(),role:opfAttr(c,'role')||refine(c.getAttribute('id'),'role')||'aut',fileAs:opfAttr(c,'file-as')||refine(c.getAttribute('id'),'file-as')})).filter(c=>c.name);
  const au=cr.filter(c=>c.role==='aut').length?cr.filter(c=>c.role==='aut'):cr;
  let isbn='';
  for(const e of byTag(md,'identifier')){
    const v=e.textContent.trim(),sc=opfAttr(e,'scheme').toLowerCase(),c=isbnDigits(v.replace(/^urn:isbn:/i,''));
    if((sc==='isbn'||/isbn/i.test(v)||/^97[89]\d{10}$/.test(c))&&(c.length===10||c.length===13)){isbn=c;break}
  }
  const dm=(dc('date')[0]||'').match(/^(\d{4})(-\d{2})?(-\d{2})?/);
  let desc=dc('description')[0]||'';
  if(/<[a-z][\s\S]*>/i.test(desc))desc=(new DOMParser().parseFromString(desc,'text/html').body.textContent||'').trim();
  let series=named('calibre:series'),si=named('calibre:series_index');
  const col=metas.find(x=>x.getAttribute('property')==='belongs-to-collection');
  if(!series&&col){series=col.textContent.trim();si=refine(col.getAttribute('id'),'group-position')}
  if(si&&/^\d+(\.0+)?$/.test(si))si=String(parseInt(si,10));
  return{title:dc('title')[0]||'',author:au.map(a=>a.name).join(', '),authorSort:au[0]&&au[0].fileAs!==au[0].name?au[0].fileAs||'':'',
    publisher:dc('publisher')[0]||'',date:dm&&+dm[1]>=1000?dm[0]:'',isbn,lang:dc('language')[0]||'',
    series,seriesIndex:si,subjects:dc('subject').join(', '),rights:dc('rights')[0]||'',description:desc};
}
function writeOpfMeta(m:Meta){
  const d=opfParse();if(!d)throw new Error('content.opf 에 XML 오류가 있어 고칠 수 없어요. 먼저 OPF 의 오류를 고쳐 주세요');
  const pkg=d.documentElement,v3=/^3/.test(pkg.getAttribute('version')||''),uid=pkg.getAttribute('unique-identifier');
  const md=byTag(d,'metadata')[0];if(!md)throw new Error('content.opf 에 metadata 가 없어요');
  const metas=()=>byTag(md,'meta');
  const dropRef=(id:string|null)=>{if(id)for(const x of metas())if(x.getAttribute('refines')==='#'+id)x.remove()};
  for(const n of ['title','creator','publisher','date','language','description','subject','rights'])
    for(const e of byTag(md,n)){dropRef(e.getAttribute('id'));e.remove()}
  for(const e of byTag(md,'identifier')){
    if(e.getAttribute('id')===uid)continue;
    const v=e.textContent,sc=(e.getAttributeNS(OPFNS,'scheme')||e.getAttribute('opf:scheme')||'').toLowerCase();
    if(sc==='isbn'||/isbn/i.test(v)||/^97[89]\d{10}$/.test(isbnDigits(v))){dropRef(e.getAttribute('id'));e.remove()}
  }
  for(const x of metas()){
    const n=x.getAttribute('name'),pr=x.getAttribute('property');
    if(n==='calibre:series'||n==='calibre:series_index')x.remove();
    else if(n==='calibre:title_sort')x.setAttribute('content',m.title.trim()||'제목 없음');
    else if(pr==='belongs-to-collection'){dropRef(x.getAttribute('id'));x.remove()}
  }
  const first=md.firstElementChild;
  const add=(ns:string,qn:string,text:string|null,attrs?:Record<string,string>)=>{
    const e=d.createElementNS(ns,qn);if(text!=null)e.textContent=text;
    for(const [k,v] of Object.entries(attrs||{}))if(k.startsWith('opf:'))e.setAttributeNS(OPFNS,k,v);else e.setAttribute(k,v);
    md.insertBefore(e,first);return e;
  };
  const lang=LANG_RE.test((m.lang||'').trim())?m.lang.trim():'ko';
  add(DCNS,'dc:title',m.title.trim()||'제목 없음');
  splitList(m.author).forEach((a,i)=>{
    if(v3){
      const id=uniqId(d,'cre'+(i+1));add(DCNS,'dc:creator',a,{id});
      add(OPFNS,'meta','aut',{refines:'#'+id,property:'role',scheme:'marc:relators'});
      if(i===0&&m.authorSort.trim())add(OPFNS,'meta',m.authorSort.trim(),{refines:'#'+id,property:'file-as'});
    }else add(DCNS,'dc:creator',a,{'opf:role':'aut',...(i===0&&m.authorSort.trim()?{'opf:file-as':m.authorSort.trim()}:{})});
  });
  add(DCNS,'dc:language',lang);
  if(m.publisher.trim())add(DCNS,'dc:publisher',m.publisher.trim());
  if(dateOk(m.date))add(DCNS,'dc:date',m.date.trim(),v3?{}:{'opf:event':'publication'});
  if(isbnValid(m.isbn)&&v3)add(DCNS,'dc:identifier','urn:isbn:'+isbnDigits(m.isbn),{id:uniqId(d,'isbn')});
  else if(isbnValid(m.isbn))add(DCNS,'dc:identifier',isbnDigits(m.isbn),{'opf:scheme':'ISBN'});
  if(m.description.trim())add(DCNS,'dc:description',m.description.trim());
  for(const s of splitList(m.subjects))add(DCNS,'dc:subject',s);
  if(m.rights.trim())add(DCNS,'dc:rights',m.rights.trim());
  if(m.series.trim()){
    const pos=isFinite(parseFloat(m.seriesIndex))?String(parseFloat(m.seriesIndex)):'';
    if(v3){
      const id=uniqId(d,'c01');add(OPFNS,'meta',m.series.trim(),{property:'belongs-to-collection',id});
      add(OPFNS,'meta','series',{refines:'#'+id,property:'collection-type'});
      if(pos)add(OPFNS,'meta',pos,{refines:'#'+id,property:'group-position'});
    }
    add(OPFNS,'meta',null,{name:'calibre:series',content:m.series.trim()});
    if(pos)add(OPFNS,'meta',null,{name:'calibre:series_index',content:pos});
  }
  if(v3){
    let mod=metas().find(x=>x.getAttribute('property')==='dcterms:modified');
    if(!mod)mod=add(OPFNS,'meta','',{property:'dcterms:modified'});
    mod.textContent=new Date().toISOString().replace(/\.\d+Z$/,'Z');
  }
  tidyChildren(md,'    ','  ');
  writeOpf(d);
  // toc.ncx 의 책 제목도 맞춘다
  const ncx=[...manifestPathMap(d).entries()].find(([,it])=>/ncx/.test(it.getAttribute('media-type')||''));
  const ncxPath=ncx&&ncx[0];
  if(ncxPath&&openBook().files.has(ncxPath)){
    const nd=new DOMParser().parseFromString(bkText(ncxPath),'application/xml');
    const t=nd.getElementsByTagName('parsererror').length?null:byTag(nd,'docTitle')[0];
    const tx=t&&byTag(t,'text')[0];
    if(tx){tx.textContent=m.title.trim()||'제목 없음';const s=new XMLSerializer().serializeToString(nd);bkSet(ncxPath,(/^<\?xml/.test(s)?'':'<?xml version="1.0" encoding="utf-8"?>\n')+s,'text',true)}
  }
}
const bmInputs=[...root.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('[data-bm]')];
function bmCheck(){
  const g=(k:string)=>(bmInputs.find(i=>i.dataset.bm===k)?.value||'').trim(),msgs:string[]=[];
  if(g('isbn')&&!isbnValid(g('isbn')))msgs.push('ISBN 확인 숫자가 맞지 않아 넣지 않아요');
  if(g('date')&&!dateOk(g('date')))msgs.push('발행일은 2025-02-27 처럼 써 주세요');
  if(g('lang')&&!LANG_RE.test(g('lang')))msgs.push('언어 코드가 올바르지 않아 ko 로 넣어요');
  $('bmMsg').textContent=msgs.join(' · ');
}
let bmReturn:Element|null=null;
function openBookMeta(){
  const d=opfParse();if(!d){toast('content.opf 에 XML 오류가 있어요. 먼저 고쳐 주세요');bkSelect(openBook().opfPath);return}
  const m=readOpfMeta(d),v=d.documentElement.getAttribute('version')||'?';
  for(const i of bmInputs)i.value=m[i.dataset.bm||'']||'';
  $('bmVer').textContent='EPUB '+v+' 형식';bmCheck();
  bmReturn=document.activeElement;$('bm').hidden=false;bmInputs[0].focus();
}
function closeBookMeta(){$('bm').hidden=true;focusOn(bmReturn)}
for(const i of bmInputs)i.addEventListener('input',bmCheck);
$('bmCancel').addEventListener('click',closeBookMeta);
$('bm').addEventListener('click',e=>{if(e.target===$('bm'))closeBookMeta()});
$('bmGo').addEventListener('click',()=>{
  const m:Meta={};for(const i of bmInputs)m[i.dataset.bm||'']=i.value||'';
  try{writeOpfMeta(m)}catch(e){$('bmMsg').textContent=errorText(e);return}
  closeBookMeta();if(openBook().sel===openBook().opfPath)bkRenderHead();bkRenderTree();toast('책 정보를 content.opf 에 넣었어요');
});

/* 확인 창 */
let cfResolve:((ok:boolean)=>void)|null=null,cfReturn:Element|null=null;
function askConfirm(text:string,yes:string){
  return new Promise<boolean>(res=>{
    cfResolve=res;cfReturn=document.activeElement;
    $('cfText').textContent=text;$('cfYes').textContent=yes;$('cf').hidden=false;$('cfNo').focus();
  });
}
function cfDone(v:boolean){$('cf').hidden=true;const r=cfResolve;cfResolve=null;focusOn(cfReturn);if(r)r(v)}
$('cfYes').addEventListener('click',()=>cfDone(true));
$('cfNo').addEventListener('click',()=>cfDone(false));
$('cf').addEventListener('click',e=>{if(e.target===$('cf'))cfDone(false)});

/* EPUB 로 저장 (원래 구조 그대로) */
async function bkDownload(){
  for(const p of openBook().order)bkErrors.set(p,xmlCheck(p));
  const errs=openBook().order.filter(p=>bkErrors.get(p));
  if(errs.length&&!await askConfirm('XML 오류가 있는 파일이 '+errs.length+'개 있어요: '+errs.join(', ')+'. 리더에서 열리지 않을 수 있어요. 그래도 저장할까요?','그래도 저장'))return;
  const files:ZipFile[]=[{name:'mimetype',data:'application/epub+zip'}];
  for(const p of openBook().order){if(p==='mimetype')continue;const f=openBook().files.get(p);if(f)files.push({name:p,data:f.data})}
  try{await dl.save({filename:openBook().name,data:zip(files)});toast(openBook().name+' 을(를) 저장했어요')}
  catch(e){const c=errorField(e,'code');toast(c==='declined'?'저장을 취소했어요':c==='rate_limited'?'잠시 뒤에 다시 눌러 주세요':'여기서는 파일로 저장할 수 없어요')}
}

/* 계정에 파일별로 저장: data/users/<id>/book (목록) + bk-<파일id>-<조각> */
const bkSync=(t:string,s?:string)=>{if(dead)return;const e=$('bkSync');e.textContent=t;e.dataset.state=s||''};
function bkQueueSave(delay?:number){
  if(!bk)return;
  if(!api||!serverOk){bkSync(api?'계정에 연결되지 않았어요 · 새로고침하면 사라져요':'계정 저장 안 됨 · 새로고침하면 사라져요','warn');return}
  clearTimeout(bkSaveT);bkSync('저장 대기…');bkSaveT=setTimeout(bkFlush,delay??1500);
}
async function bkFlush(){
  if(!bk||!api||!serverOk||dead)return;
  if(bkWriting){bkAgain=true;return}
  bkWriting=true;
  try{
    const dirty=openBook().order.filter(p=>openBook().files.get(p)?.dirty);
    let i=0;
    for(const p of dirty){
      const f=openBook().files.get(p);if(!f)continue;f.dirty=false;
      bkSync('계정에 저장 중… '+(++i)+'/'+dirty.length);
      try{await api.saveBookFile(f.fid,p,f.kind,bytesOf(f.data))}catch(e){f.dirty=true;throw e}
    }
    openBook().removed.length=0; // 목록에서 빠진 파일은 서버가 목록을 받을 때 지운다
    await api.saveBook({name:openBook().name,opf_path:openBook().opfPath,sel:openBook().sel||'',files:openBook().order.flatMap(p=>{const f=openBook().files.get(p);return f?[{path:p,fid:f.fid,kind:f.kind}]:[]})});
    bkRemote={name:openBook().name};$('bkForget').hidden=false;
    bkSync('계정에 저장됨 · '+hhmm(Date.now()),'ok');
  }catch(e){
    const big=errorField(e,'status')===413;
    bkSync(big?'책이 너무 커서 계정에 저장하지 못했어요':'계정 저장 실패 · 다시 시도할게요','warn');
    if(!big){bkWriting=false;bkQueueSave(5000);return}
  }
  bkWriting=false;
  if(bkAgain){bkAgain=false;bkFlush()}
}
/* 텍스트 편집은 f.dirty 만 켜 두므로, 다른 파일로 옮기거나 쉬면 저장된다 */
async function bkLoadRemote(){
  if(!api)return null;
  const m=await api.loadBook();
  if(!m||!Array.isArray(m.files))return null;
  const b:EditorBook={name:m.name||'book.epub',opfPath:m.opf_path,files:new Map(),order:[],sel:m.sel,lastDoc:null,removed:[]};
  let done=0;
  for(const e of m.files){
    toast('계정에서 EPUB 불러오는 중… '+(++done)+'/'+m.files.length);
    const buf=new Uint8Array(await api.loadBookFile(e.fid));
    b.files.set(e.path,{fid:e.fid,parts:0,rev:1,kind:e.kind,data:e.kind==='text'?utf8(buf):buf,dirty:false});b.order.push(e.path);
  }
  return b;
}
async function bkResume(){
  if(bk){setBkMode(true);bkRenderAll();return}
  if(!api){toast('계정에 연결되지 않아 이어서 편집할 수 없어요');return}
  try{
    const b=await bkLoadRemote();if(!b){toast('계정에 열어 둔 EPUB 이 없어요');$('bkResume').hidden=true;return}
    bk=b;uriCache.clear();bkErrors.clear();
    for(const p of openBook().order)bkErrors.set(p,xmlCheck(p));
    if(!openBook().files.has(openBook().sel))openBook().sel=openBook().opfPath;
    const d=opfParse();openBook().lastDoc=isDocP(openBook().sel)?openBook().sel:(d&&spinePaths(d).find(p=>openBook().files.has(p)))||null;
    setBkMode(true);bkRenderAll();bkSync('계정에 저장됨','ok');toast(openBook().name+' 을(를) 이어서 편집해요');
  }catch(e){toast('계정에서 EPUB 을 불러오지 못했어요: '+errorText(e))}
}
async function bkInit(){
  if(!api)return;
  try{
    const m=await api.loadBook();
    serverOk=true;
    if(!m||dead)return;
    bkRemote={name:m.name||'book.epub'};
    $('bkResume').hidden=isBk();$('bkResumeName').textContent=bkRemote.name;$('bkForget').hidden=false;
    $('bkEmptyResume').hidden=!!bk;$('bkEmptyName').textContent=bkRemote.name;
    let open='';try{open=localStorage.getItem(KEY+':bk')||''}catch{}
    if(open==='1'&&!bk)await bkResume();
  }catch{}
}
async function bkForget(){
  if(!api)return;
  if(!await askConfirm('계정에 열어 둔 EPUB'+(bkRemote?' ('+bkRemote.name+')':'')+' 을(를) 지울까요? 내려받아 둔 파일은 그대로예요.','지우기'))return;
  try{await api.deleteBook()}catch{toast('지우지 못했어요');return}
  bk=null;bkRemote=null;setBkMode(false);$('bkResume').hidden=true;$('bkForget').hidden=true;toast('계정에서 지웠어요');
}

/* 버튼 */
$('bkOpen').addEventListener('click',()=>{closeMenu();$('bkFile').click()});
$('bkFile').addEventListener('change',()=>{const [f]=takeFiles($('bkFile'));if(f)openBookEditor(f)});
$('bkResume').addEventListener('click',()=>{closeMenu();bkResume()});
$('bkForget').addEventListener('click',()=>{closeMenu();bkForget()});
$('bkAddCh').addEventListener('click',bkAddChapter);
$('bkAddFile').addEventListener('click',()=>$('bkAddInput').click());
$('bkAddInput').addEventListener('change',()=>{const l=takeFiles($('bkAddInput'));if(l.length)bkAddFiles(l)});
$('bkDel').addEventListener('click',()=>bkDelete(openBook().sel));
$('bkReplace').addEventListener('click',()=>{$('bkReplaceInput').accept=mediaOfP(openBook().sel).startsWith('image/')?'image/*':'';$('bkReplaceInput').click()});
$('bkReplaceInput').addEventListener('change',()=>{const [f]=takeFiles($('bkReplaceInput'));if(f)bkReplaceFile(openBook().sel,f)});
on(document,'keydown',e=>{
  if(e.key!=='Escape')return;
  if(!$('cf').hidden)cfDone(false);else if(!$('bm').hidden)closeBookMeta();
});
on(window,'pagehide',()=>{if(bk&&openBook().order.some(p=>openBook().files.get(p)?.dirty))bkFlush()});

/* ---------- 상단 바 · 화면 연결 ---------- */
const isBk=()=>root.classList.contains('bk-mode');
// 펼침 메뉴
const ddClosers:(()=>void)[]=[];
function closeDD(){ddClosers.forEach(f=>f())}
function setupDD(btnId:'openMore'|'saveMore',menuId:'ddOpen'|'ddSave'){
  const b=$(btnId),m=$(menuId);
  const close=()=>{m.hidden=true;b.setAttribute('aria-expanded','false')};
  ddClosers.push(close);
  b.addEventListener('click',e=>{
    e.stopPropagation();const wasOpen=!m.hidden;closeDD();
    if(!wasOpen){m.style.setProperty('--ddTop',Math.round(b.getBoundingClientRect().bottom+6)+'px');m.hidden=false;b.setAttribute('aria-expanded','true');focusOn(m.querySelector('button:not([hidden])'))}
  });
  m.addEventListener('click',e=>{if((e.target as Element).closest('button'))close()});
  m.addEventListener('keydown',e=>{
    const items=[...m.querySelectorAll<HTMLButtonElement>('button:not([hidden])')],i=items.findIndex(x=>x===document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();items[(i+1)%items.length].focus()}
    else if(e.key==='ArrowUp'){e.preventDefault();items[(i-1+items.length)%items.length].focus()}
    else if(e.key==='Escape'){e.stopPropagation();close();b.focus()}
  });
}
setupDD('openMore','ddOpen');setupDD('saveMore','ddSave');
on(document,'click',e=>{if(!(e.target as Element).closest('.dd-wrap'))closeDD()});
// 작업 방식 탭
function switchMode(which:'write'|'book'){
  if(which==='write'){if(isBk()){if(bk)bkFlush();setBkMode(false)}return}
  if(bk){setBkMode(true);bkRenderAll();return}
  setBkMode(true);
  if(bkRemote)bkResume();
}
$('modeWrite').addEventListener('click',()=>switchMode('write'));
$('modeBook').addEventListener('click',()=>switchMode('book'));
for(const id of ['sample','clear','open','epubOpen'])$(id).addEventListener('click',()=>{if(isBk())switchMode('write')});
$('bkEmptyOpen').addEventListener('click',()=>$('bkFile').click());
$('bkEmptyResume').addEventListener('click',bkResume);
// 열기 · 저장 · 책 정보
$('openBtn').addEventListener('click',()=>{closeDD();$('file').click()});
$('saveBtn').addEventListener('click',()=>{closeDD();if(isBk()){if(bk)bkDownload()}else openEpub()});
$('infoBtn').addEventListener('click',()=>{
  closeDD();
  if(isBk()){if(bk)openBookMeta();else toast('먼저 EPUB 을 열어 주세요');return}
  openEpub();$('epMore').open=true;TI.focus();
});
$('bookCard').addEventListener('click',()=>{openEpub();$('epMore').open=true;TI.focus()});
on(document,'keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.altKey)return;
  const k=e.key.toLowerCase();
  if(k==='s'){e.preventDefault();if(!$('ep').hidden)$('epGo').click();else $('saveBtn').click()}
  else if(k==='o'){e.preventDefault();$('file').click()}
});
// 편집 칸 탭: HTML | CSS
function setEdTab(which:'html'|'css'){
  const css=which==='css';
  $('tabHtml').setAttribute('aria-selected',String(!css));$('tabCss').setAttribute('aria-selected',String(css));
  H.hidden=css;C.hidden=!css;$('edTools').hidden=css;
  (css?C:H).focus();
}
$('tabHtml').addEventListener('click',()=>setEdTab('html'));
$('tabCss').addEventListener('click',()=>setEdTab('css'));
function insertAtCaret(text:string,selFrom:number,selTo:number){
  setEdTab('html');
  const s=H.selectionStart,e=H.selectionEnd,v=H.value,head=v.slice(0,s),tail=v.slice(e);
  const pre=head&&!head.endsWith('\n')?'\n':'',post=tail.startsWith('\n')?'':'\n';
  H.setRangeText(pre+text+post,s,e,'end');
  const b=s+pre.length;H.setSelectionRange(b+selFrom,b+selTo);
  render();
}
$('insEp').addEventListener('click',()=>{
  const n=findMarks(parseBody(H.value)).length+1;
  const label=String(n);insertAtCaret('##'+label,2,2+label.length);
  toast('회차 표시를 넣었어요. ## 뒤의 이름이 파일 이름이 돼요');
});
$('insH').addEventListener('click',()=>{
  setEdTab('html');
  const s=H.selectionStart,e=H.selectionEnd,t=H.value.slice(s,e).trim();
  if(t){H.setRangeText('<h2>'+t+'</h2>',s,e,'end');render()}
  else insertAtCaret('<h2>제목</h2>',4,6);
});
// 개요: 회차·파일 나누기·제목 → 누르면 그 위치로
const OL_RE=/(^|\n|>)[ \t]*##[ \t]*([^\s#<][^\n<]*)|<hr\b[^>]*sigil_split_marker[^>]*>|<(h[1-6])\b([^>]*)>([\s\S]*?)<\/\3>|<([a-z][a-z0-9]*)\b[^>]*\bdata-toc-level="([1-6])"[^>]*>([\s\S]*?)<\/\6>/gi;
const stripTags=(t:string)=>t.replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();
let olT:number|null=null;
function scheduleOutline(){clearTimeout(olT);olT=setTimeout(renderOutline,300)}
function renderOutline(){
  const v=H.value,items:OutlineItem[]=[],lv=v.toLowerCase();let ep=0,sp=0;
  const inside=(pos:number)=>['code','pre','script','style','textarea'].some(t=>{const o=lv.lastIndexOf('<'+t,pos);return o>=0&&o>lv.lastIndexOf('</'+t,pos)});
  for(const m of v.matchAll(OL_RE)){
    if(items.length>=800)break;
    if(m[2]!==undefined&&m[0].includes('##')){const at=m.index+m[0].indexOf('##');if(inside(at))continue;ep++;items.push({k:'ep',t:m[2].trim(),pos:at})}
    else if(m[0].startsWith('<hr')){sp++;items.push({k:'split',t:'파일 '+(sp+1),pos:m.index})}
    else if(m[3]){
      if(/data-toc-level="0"/.test(m[4]||''))continue;
      const lv=(m[4]||'').match(/data-toc-level="([1-6])"/);
      items.push({k:'h',l:lv?+lv[1]:+m[3][1],tag:m[3].toLowerCase(),t:stripTags(m[5]),pos:m.index});
    }
    else if(m[6])items.push({k:'h',l:+m[7],tag:m[6].toLowerCase(),t:stripTags(m[8]),pos:m.index});
  }
  const box=$('outline');box.textContent='';
  const hs=items.filter(x=>x.k==='h').length;
  $('olSum').textContent=[ep?'회차 '+ep:'',hs?'제목 '+hs:'',sp?'파일 '+(sp+1):''].filter(Boolean).join(' · ');
  if(!items.length){box.appendChild(el('p','ol-empty','제목(h1~h3)이나 ##회차 표시를 넣으면 여기에 개요가 생겨요. 누르면 그 위치로 가요.'));return}
  const minL=Math.min(...items.flatMap(x=>x.k==='h'?[x.l]:[]),6);
  for(const it of items){
    const b=el('button','ol-i'+(it.k==='ep'?' olep':it.k==='split'?' olsp':''));b.type='button';
    if(it.k==='h'){b.style.setProperty('--l',String(it.l-minL+1));b.appendChild(el('span','tag',it.tag));}
    if(it.k==='ep')b.appendChild(el('span','tag','회차'));
    b.appendChild(el('span','t',it.k==='split'?it.t:(it.t||'(빈 제목)')));
    b.title=it.k==='split'?'본문 파일 나누기':it.t;
    b.addEventListener('click',()=>jumpTo(it.pos));
    box.appendChild(b);
  }
}
function jumpTo(pos:number){
  setEdTab('html');
  H.focus();H.setSelectionRange(pos,pos);
  const line=H.value.slice(0,pos).split('\n').length-1,lh=parseFloat(getComputedStyle(H).lineHeight)||24;
  H.scrollTop=Math.max(0,line*lh-H.clientHeight/3);
}
// 책 카드
function updateCard(){
  const t=TI.value.trim()||baseTitle();
  $('bcTitle').textContent=t;$('bcAuthor').textContent=AU.value.trim()||'저자 없음';
  const c=$('bcCover');c.textContent='';
  if(cover){const i=el('img');i.src=cover.url;i.alt='';c.appendChild(i)}else c.textContent='EPUB';
  const chars=stripTags(H.value).replace(/\s/g,'').length,eps=findMarks(parseBody(H.value)).length,files=(H.value.match(/sigil_split_marker/g)||[]).length+1;
  $('bcStats').textContent='글자 '+chars.toLocaleString('ko-KR')+(eps?' · 회차 '+eps:'')+(files>1?' · 파일 '+files:'');
}
let cardT:number|null=null;
const scheduleCard=()=>{clearTimeout(cardT);cardT=setTimeout(updateCard,300)};
for(const i of [TI,AU])i.addEventListener('input',scheduleCard);

/* ---------- 시작 ---------- */
function readSaved():(Partial<DraftState>&{t?:number})|null{
  try{const v:unknown=JSON.parse(localStorage.getItem(KEY)||'null');return isRecord(v)?v:null}catch{return null}
}
const saved=readSaved();
const start:Partial<DraftState>=saved&&(saved.html||saved.css)?saved:SAMPLE;
H.value=start.html||'';C.value=start.css||'';TI.value=start.title||'';AU.value=start.author||'';tocCfg=normToc(start.toc);meta=normMeta(start.meta);
fillMeta();
localSig=sig();localT=saved&&saved.t||0;
render();

for(const t of [H,C]){
  t.addEventListener('input',later);
  t.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&!e.shiftKey){
      e.preventDefault();
      const s=t.selectionStart,en=t.selectionEnd;
      t.setRangeText('  ',s,en,'end');later();
    }
  });
}
$('sample').addEventListener('click',()=>{H.value=SAMPLE.html;C.value=SAMPLE.css;render();toast('예제를 불러왔어요')});
$('clear').addEventListener('click',()=>{H.value='';C.value='';render();H.focus();toast('비웠어요')});

/* 파일 내려받기 (홈페이지에서는 브라우저가 바로 내려받는다) */
const dl={save:async({filename,data}:{filename:string;data:Blob|string})=>{
  const blob=data instanceof Blob?data:new Blob([data]);
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();a.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),10000);
  return{status:'saved'};
}};
$('save').hidden=false;$('epub').hidden=false;
connectAccount();

$('save').addEventListener('click',async()=>{
  closeMenu();
  try{await dl.save({filename:(safeName(TI.value.trim())||fileStem())+'.html',data:doc()});toast('저장했어요')}
  catch(e){
    const c=errorField(e,'code');
    if(c==='declined')toast('저장을 취소했어요');
    else if(c==='rate_limited')toast('잠시 뒤에 다시 눌러 주세요');
    else{toast('여기서는 파일로 저장할 수 없어요. 복사를 써 주세요');$('save').hidden=true;$('epub').hidden=true}
  }
});
$('copy').addEventListener('click',async()=>{
  closeMenu();
  try{await navigator.clipboard.writeText(doc());toast('복사했어요')}
  catch{toast('복사가 막혔어요')}
});
const segBtns=root.querySelectorAll<HTMLButtonElement>('#widthSeg button');
for(const b of segBtns){
  b.addEventListener('click',()=>{
    for(const o of segBtns)o.setAttribute('aria-pressed',o===b?'true':'false');
    const w=Number(b.dataset.w);
    F.style.width=w?w+'px':'100%';F.style.flex=w?'none':'';
    $('size').textContent=w?w+'px':'전체 폭';
  });
}

return function destroy(){
  if(dead)return;
  try{if(cloud&&sig()!==synced)flush()}catch{}
  try{if(bk&&openBook().order.some(p=>openBook().files.get(p)?.dirty))bkFlush()}catch{}
  dead=true;
  offs.forEach(f=>f());offs.length=0;
  timers.forEach(id=>window.clearTimeout(id));timers.clear();
  if(cover)URL.revokeObjectURL(cover.url);
  root.innerHTML='';root.classList.remove('epub-studio','bk-mode','dragging');
};
}
