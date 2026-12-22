// Talks to CrazyGames when the game runs there, and quietly does nothing anywhere else.
const KEY='nlh.save.1';
export class Platform{
  constructor(){ this.sdk=null; this.on=false; this.playing=false; }
  async init(){
    const h=location.hostname, cg=/(^|\.)crazygames\.|(^|\.)1001juegos\./.test(h+' '+(document.referrer||''))||/[?&]cg=1/.test(location.search); if(!cg) return;
    try{ await new Promise((ok,no)=>{ const s=document.createElement('script'); s.src='https://sdk.crazygames.com/crazygames-sdk-v3.js'; s.onload=ok; s.onerror=no; document.head.append(s); setTimeout(no,4000); }); await Promise.race([window.CrazyGames.SDK.init(),new Promise((_,n)=>setTimeout(n,5000))]); this.sdk=window.CrazyGames.SDK; this.on=this.sdk.environment!=='disabled'; }catch(e){ this.sdk=null; this.on=false; }
  }
  call(m,f,...a){ if(!this.on) return; try{ return this.sdk[m][f](...a); }catch(e){} }
  loading(b){ this.call('game',b?'loadingStart':'loadingStop'); }
  play(b){ if(b===this.playing) return; this.playing=b; this.call('game',b?'gameplayStart':'gameplayStop'); }
  happy(){ this.call('game','happytime'); }
  muted(cb){ if(!this.on) return false; try{ this.sdk.game.addSettingsChangeListener(s=>cb(!!s.muteAudio)); return !!this.sdk.game.settings.muteAudio; }catch(e){ return false; } }
  // reading: their storage. If it refuses, the browser's. A save left in the browser by a visit where their toolkit did not load in time counts when it is the newer one
  load(){ const rd=t=>{ try{ return t?JSON.parse(t):null; }catch(e){ return null; } }; let a=null,b=null; if(this.on) try{ a=rd(this.sdk.data.getItem(KEY)); }catch(e){ this.own=true; } try{ b=rd(localStorage.getItem(KEY)); }catch(e){} return !this.on||this.own||(b&&(!a||(b.at||0)>(a.at||0)))?b:a; }
  save(o){ const t=JSON.stringify(o); if(this.on&&!this.own) try{ this.sdk.data.setItem(KEY,t); return; }catch(e){ this.own=true; } try{ localStorage.setItem(KEY,t); }catch(e){} }
  clear(){ try{ this.on&&!this.own?this.sdk.data.removeItem(KEY):localStorage.removeItem(KEY); }catch(e){} }
  ad(type,start,done){ if(!this.on){ done(false); return; } try{ this.sdk.ad.requestAd(type,{adStarted:start,adFinished:()=>done(true),adError:()=>done(false)}); }catch(e){ done(false); } }
}
