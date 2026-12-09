import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const intake = readFileSync(new URL('../intake-form.js', import.meta.url), 'utf8');
const standalone = readFileSync(new URL('../start-project.js', import.meta.url), 'utf8');
const contact = {fullName:'Test Visitor', email:'visitor@example.invalid', description:'Fictional test'};
const response = (status, success) => ({ok:status >= 200 && status < 300, status, json:async()=>({success})});
function node() {
  const events = {};
  const classes = new Set();
  const n = {
    events, style:{}, hidden:false, disabled:false, value:'', textContent:'',
    classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
    addEventListener:(kind,fn)=>{ events[kind]=fn; },
    click(){ if(!n.disabled)return events.click?.(); },
    setAttribute(){}, querySelector:()=>null, querySelectorAll:()=>[],
    focus(){n.focused=true;}, remove(){}
  };
  return n;
}
function context(scenario, {consent=true, online=true, backupStatus=201, fastTimeout=false}={}) {
  const network=[], ga=[], events=[];
  const ctx = {
    document:{referrer:'',cookie:'',getElementById:()=>null}, location:{href:'https://example.invalid/start/', pathname:'/start/', search:''},
    navigator:{onLine:online,userAgent:'mock browser'}, localStorage:{getItem:()=>consent?'granted':'denied'},
    sessionStorage:{getItem:()=>null}, URLSearchParams, AbortController,
    setTimeout: fastTimeout ? (f,ms)=>setTimeout(f,ms===12000?2:ms) : setTimeout,
    clearTimeout, console:{error(){}}, gtag:(...args)=>ga.push(args),
    trackEvent:(...args)=>events.push(args),
    fetch:async (url,init)=>{
      network.push({url,init});
      if (url === 'https://api.web3forms.com/submit') return scenario(init);
      if (url.endsWith('/rest/v1/leads')) return response(backupStatus,true);
      if (url === '/api/capi-lead/') return response(200,true);
      throw Error('Unexpected network destination');
    }
  };
  ctx.window=ctx;
  vm.runInNewContext(intake,ctx);
  return {ctx,network,ga,events};
}
const noSend=async(result,expected,opts)=> {
  const {ctx,network,ga,events}=context(result,opts);
  assert.equal(await ctx.designitSubmitLead(contact),expected);
  assert.equal(network.filter(x=>x.url.endsWith('/rest/v1/leads')).length,0);
  assert.deepEqual(ga,[]); assert.deepEqual(events,[]);
};
await noSend(()=>response(422,false),'rejected');
await noSend(()=>response(200,false),'rejected');
await noSend(()=>response(503,false),'uncertain');
await noSend(()=>{throw Error('connection lost');},'uncertain');
await noSend(()=>({status:200,ok:true,json:async()=>{throw Error('malformed');}}),'uncertain');
await noSend(()=>({status:200,ok:true,json:()=>new Promise(()=>{})}),'uncertain',{fastTimeout:true});
{
  const {ctx,network}=context(()=>response(200,true),{online:false});
  assert.equal(await ctx.designitSubmitLead(contact),'rejected');
  assert.equal(network.length,0);
}
{
  let complete;
  const {ctx,network,ga,events}=context(()=>new Promise(r=>{complete=r;}),{backupStatus:500});
  ctx.fbq=()=>{};
  const first=ctx.designitSubmitLead(contact);
  assert.equal(await ctx.designitSubmitLead(contact),'busy');
  assert.equal(network.length,1); assert.equal(ga.length,0);
  complete(response(200,true));
  assert.equal(await first,'accepted');
  assert.equal(network.filter(x=>x.url.endsWith('/rest/v1/leads')).length,1);
  assert.equal(network.filter(x=>x.url==='/api/capi-lead/').length,1);
  assert.equal(events.filter(e=>e[0]==='form_submitted').length,1);
  assert.equal(ga.filter(e=>e[1]==='generate_lead').length,1);
  assert(!JSON.stringify(ga).includes(contact.email));
}
{
  let sent=0;
  const {ctx,network,ga}=context(()=>sent++ ? response(200,true):response(422,false),{consent:false});
  assert.equal(await ctx.designitSubmitLead(contact),'rejected');
  assert.equal(await ctx.designitSubmitLead(contact),'accepted');
  assert.equal(network.filter(x=>x.url.endsWith('/rest/v1/leads')).length,1);
  assert.deepEqual(ga,[]);
}
function setupStandalone(ctx) {
  const ids={};
  const get=k=>ids[k] ||= node();
  const form=get('spForm'), steps=Array.from({length:10},()=>node());
  get('spDone').hidden=true;
  get('spDone').querySelector=()=>node();
  form.elements={fullName:{value:contact.fullName},email:{value:contact.email},recommendation:{value:''}};
  form.querySelectorAll=s=>s==='.sp-step'?steps:[];
  steps.forEach((e,i)=>{e.getAttribute=()=>i===9?'contact':null;});
  ctx.document.getElementById=get;
  vm.runInNewContext(standalone,ctx);
  const send=get('spNext');
  for (let n=0;n<9;n++)send.click();
  return {get,send,form,steps};
}
function setupModal(ctx) {
  const ids={};
  const get=k=>ids[k] ||= node();
  const steps=Array.from({length:5},()=>node());
  const overlay=get('intakeOverlay'), input=node();
  let key='';
  overlay.querySelector=s=>{const m=/data-step="(\d)"/.exec(s);return m?steps[Number(m[1])]:null;};
  overlay.querySelectorAll=s=>s==='.intake-step'?steps:[];
  steps[3].querySelectorAll=()=>[input];
  ctx.document.getElementById=get;
  ctx.document.body={appendChild(){},style:{}};
  ctx.document.createElement=()=>({set textContent(v){this.innerHTML=v;},firstElementChild:overlay});
  ctx.document.addEventListener=()=>{};
  ctx.requestAnimationFrame=f=>f();
  ctx.openIntakeForm();
  get('intakeBtnStart').click();
  for(const [k,value] of Object.entries(contact)){
    key=k;
    overlay.events.input({target:{value,getAttribute:()=>key,closest:()=>null}});
  }
  function select(group,value){
    overlay.events.click({target:{closest:()=>({getAttribute:n=>n==='data-group'?group:value, closest:()=>null})}});
  }
  select('projectType','Website');select('budget','Not sure yet');select('timeline','Flexible');
  const send=get('intakeBtnNext');
  send.click();send.click();
  return {get,send,steps,input};
}
const flush=()=>new Promise(r=>setImmediate(r));
for (const mode of ['standalone','modal']) {
  let finish, count=0;
  const {ctx,network,ga}=context(()=>count++===0?new Promise(r=>{finish=r;}):response(200,true));
  const isModal=mode==='modal';
  const view=isModal?setupModal(ctx):setupStandalone(ctx);
  const done=()=>isModal?view.steps[4].classList.contains('active'):!view.get('spDone').hidden;
  const status=view.get(isModal?'intakeSendStatus':'spStatus');
  view.send.click();view.send.click();
  assert.equal(done(),false,mode);
  assert.equal(network.length,1,mode);
  assert.match(status.textContent,/Sending/);
  finish(response(422,false));await flush();
  assert.equal(done(),false,mode);
  assert.match(status.textContent,/answers are still here/);
  assert.equal(ga.length,0);
  view.send.click();await flush();
  assert.equal(done(),true,mode);
  assert.equal(ga.length,1,mode);
  assert.equal(network.filter(x=>x.url.endsWith('/rest/v1/leads')).length,1,mode);
  const first=JSON.parse(network[0].init.body), retry=JSON.parse(network[1].init.body);
  assert.equal(first.email,retry.email); assert.equal(first.description,retry.description);
}
for (const mode of ['standalone','modal']) {
  const {ctx,network}=context(()=>{throw Error('disconnected');});
  const isModal=mode==='modal', view=isModal?setupModal(ctx):setupStandalone(ctx);
  view.send.click();await flush();
  assert.equal(view.send.disabled,true);
  assert.match(view.get(isModal?'intakeSendStatus':'spStatus').textContent,/couldn’t confirm delivery/);
  assert.equal(view.get(isModal?'intakeSendEmail':'spSendEmail').hidden,false);
  view.send.click();await flush();
  assert.equal(network.length,1);
}
{
  // A legacy script may return true immediately in a mixed-cache session. It
  // is not a receipt, and allowing another click could send the enquiry twice.
  const {ctx}=context(()=>response(200,true));
  let attempts=0;
  ctx.designitSubmitLead=()=>{attempts++;return true;};
  const view=setupStandalone(ctx);
  view.send.click();await flush();
  assert.equal(view.get('spDone').hidden,true);
  assert.equal(view.send.disabled,true);
  assert.match(view.get('spStatus').textContent,/couldn’t confirm delivery/);
  view.send.click();await flush();
  assert.equal(attempts,1);
}
{
  const read=(file)=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
  const main=read('start-a-project/index.html'), contact=read('contact.html');
  const startTags=[...main.matchAll(/<script defer src="\/(intake-form|start-project)\.js\?v=(\d+)"><\/script>/g)];
  assert.deepEqual(startTags.map(m=>m[1]),['intake-form','start-project']);
  assert.equal(contact.match(/<script defer src="\/intake-form\.js\?v=(\d+)"/)?.[1],startTags[0][2]);
  const root=fileURLToPath(new URL('../',import.meta.url));
  function checkIntakeVersions(dir) {
    for (const entry of readdirSync(dir,{withFileTypes:true})) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const path=join(dir,entry.name);
      if (entry.isDirectory()) { checkIntakeVersions(path); continue; }
      if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
      const file=relative(root,path);
      for (const [,url] of read(file).matchAll(/<script\b[^>]*\bsrc=["'](\/intake-form\.js[^"']*)["']/g)) {
        assert.equal(url,'/intake-form.js?v='+startTags[0][2],file+' uses a stale enquiry script');
      }
    }
  }
  checkIntakeVersions(root);
  const config=JSON.parse(read('vercel.json'));
  const policies=config.headers.filter(h=>new RegExp('^'+h.source+'$').test('/intake-form.js'))
    .flatMap(h=>h.headers).filter(h=>h.key.toLowerCase()==='cache-control').map(h=>h.value);
  assert.deepEqual(policies,['public, max-age=0, must-revalidate']);
}
console.log('PASS: both form controls; delayed accept, explicit rejection and retry, unknown receipt and email fallback, offline, malformed body, timeout, double click, backup failure, consent, no analytics PII. All requests mocked.');
