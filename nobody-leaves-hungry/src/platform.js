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
  load(){ let t=null; try{ t=this.on?this.sdk.data.getItem(KEY):localStorage.getItem(KEY); }catch(e){} try{ return t?JSON.parse(t):null; }catch(e){ return null; } }
  save(o){ const t=JSON.stringify(o); try{ this.on?this.sdk.data.setItem(KEY,t):localStorage.setItem(KEY,t); }catch(e){} }
  clear(){ try{ this.on?this.sdk.data.removeItem(KEY):localStorage.removeItem(KEY); }catch(e){} }
  ad(type,start,done){ if(!this.on){ done(false); return; } try{ this.sdk.ad.requestAd(type,{adStarted:start,adFinished:()=>done(true),adError:()=>done(false)}); }catch(e){ done(false); } }
}
