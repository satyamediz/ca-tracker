(async function(){
 let cfg;try{cfg=(await import('./firebase-config.js')).firebaseConfig}catch(e){return done()}
 if(!cfg||!cfg.apiKey||/PASTE/i.test(cfg.apiKey))return done();
 window.CACFG=true;
 const B='https://www.gstatic.com/firebasejs/10.14.1/';let A,Au,F;
 try{[A,Au,F]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')])}catch(e){return done()}
 const app=A.initializeApp(cfg),auth=Au.getAuth(app),db=F.getFirestore(app);
 const $=s=>document.querySelector(s),L=$('#login'),KT='ca-sync-t';
 let unsub=null,dirty=false,tm=null,first=true;
 function done(){document.documentElement.classList.remove('auth-wait')}
 setTimeout(done,5000);
 const stat=t=>{window.CASTAT=t;const e=$('#syncst');if(e)e.textContent=t};
 const err=t=>{const e=$('#lgerr');if(e)e.textContent=t||''};
 const msg=e=>({'auth/unauthorized-domain':'Ye website Firebase me authorized nahi hai. Guide ka Step 4 dekho.','auth/network-request-failed':'Internet check karo aur dobara try karo.','auth/popup-closed-by-user':'','auth/cancelled-popup-request':''}[e.code]??('Login nahi hua ('+(e.code||'error')+'). Dobara try karo.'));
 const show=()=>{L.hidden=false;done()},hide=()=>{L.hidden=true};
 const guest=()=>{try{return localStorage.getItem('ca-guest')==='1'}catch(e){return false}};
 window.caShowLogin=()=>{try{localStorage.removeItem('ca-guest')}catch(e){}show()};
 window.caLogin=async()=>{err('');const p=new Au.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  try{await Au.signInWithPopup(auth,p)}catch(e){if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment'].includes(e.code)){try{await Au.signInWithRedirect(auth,p)}catch(x){err(msg(x))}}else err(msg(e))}};
 window.caLogout=async()=>{try{await Au.signOut(auth)}catch(e){}try{localStorage.removeItem('ca-auth-hint')}catch(e){}};
 $('#gbtn').onclick=window.caLogin;
 $('#guest').onclick=()=>{try{localStorage.setItem('ca-guest','1')}catch(e){}hide()};
 Au.getRedirectResult(auth).catch(e=>{show();err(msg(e))});
 const lt=()=>+localStorage.getItem(KT)||0;
 function apply(o,t){window.CAAPP.put(o);try{localStorage.setItem(KT,t)}catch(e){}}
 async function push(){const u=auth.currentUser;if(!u)return;const t=Date.now();
  try{await F.setDoc(F.doc(db,'users',u.uid),{data:JSON.stringify(window.CAAPP.get()),updated:t,name:u.displayName||'',email:u.email||''});localStorage.setItem(KT,t);dirty=false;stat('Synced')}catch(e){stat('Offline · internet aate hi sync hoga')}}
 window.caPush=()=>{dirty=true;stat('Sync ho raha hai…');clearTimeout(tm);tm=setTimeout(push,1200)};
 addEventListener('online',()=>{if(auth.currentUser&&dirty)push()});
 Au.onAuthStateChanged(auth,async u=>{
  if(unsub){unsub();unsub=null}
  if(u){
   window.CAUSER={name:u.displayName,email:u.email,photo:u.photoURL,uid:u.uid};try{localStorage.setItem('ca-auth-hint','1');localStorage.removeItem('ca-guest')}catch(e){}
   hide();done();stat('Sync ho raha hai…');
   const ref=F.doc(db,'users',u.uid);
   try{const s=await F.getDoc(ref),S=window.CAAPP.get(),has=Object.keys(S).length>0;
    if(s.exists()){const c=s.data(),cd=JSON.parse(c.data||'{}');
     if(!has)apply(cd,c.updated);
     else if(lt()===0){apply({...S,...cd},c.updated);dirty=true;push()}
     else if(c.updated>lt())apply(cd,c.updated);
     else if(JSON.stringify(cd)!==JSON.stringify(S))push();
    }else push();
    stat('Synced');
   }catch(e){stat('Offline · internet aate hi sync hoga')}
   unsub=F.onSnapshot(ref,s=>{if(s.metadata.hasPendingWrites||!s.exists()||dirty)return;const c=s.data();if(c.updated>lt()){try{apply(JSON.parse(c.data||'{}'),c.updated);stat('Synced')}catch(e){}}},()=>{});
  }else{
   window.CAUSER=null;if(!guest())show();else{hide();done()}
  }
  if((location.hash||'').slice(1)==='more')window.CAAPP.re();
  first=false;
 });
})();
