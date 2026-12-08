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
 const err=t=>{const e=$('#lgerr');if(e){e.textContent=t||'';e.classList.remove('ok')}};
 const EM={'auth/invalid-credential':'Email ya password galat hai.','auth/wrong-password':'Password galat hai.','auth/user-not-found':'Is email se account nahi mila. Naya account banao.','auth/invalid-email':'Email sahi likho.','auth/email-already-in-use':'Is email se account pehle se hai. Login karo.','auth/weak-password':'Password kam se kam 6 akshar ka rakho.','auth/missing-password':'Password likho.','auth/too-many-requests':'Bahut zyada try ho gaye. Thodi der baad try karo.','auth/operation-not-allowed':'Ye login tareeka Firebase me ON nahi hai. Authentication > Sign-in method me enable karo.','auth/network-request-failed':'Internet check karo aur dobara try karo.','auth/unauthorized-domain':'Ye website Firebase me authorized nahi hai. Authorized domains me add karo.','auth/popup-closed-by-user':'','auth/cancelled-popup-request':''};
 const msg=e=>EM[e.code]??('Kuch gadbad hui ('+(e.code||'error')+'). Dobara try karo.');
 const show=()=>{L.hidden=false;done()},hide=()=>{L.hidden=true};
 const guest=()=>{try{return localStorage.getItem('ca-guest')==='1'}catch(e){return false}};
 window.caShowLogin=()=>{try{localStorage.removeItem('ca-guest')}catch(e){}show()};
 window.caLogin=async()=>{err('');const p=new Au.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  try{await Au.signInWithPopup(auth,p)}catch(e){if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment'].includes(e.code)){try{await Au.signInWithRedirect(auth,p)}catch(x){err(msg(x))}}else err(msg(e))}};
 window.caLogout=async()=>{try{await Au.signOut(auth)}catch(e){}try{localStorage.removeItem('ca-auth-hint')}catch(e){}};
 $('#gbtn').onclick=window.caLogin;
 $('#guest').onclick=()=>{try{localStorage.setItem('ca-guest','1')}catch(e){}hide()};
 const form=$('#lform'),mail=$('#lmail'),pass=$('#lpass'),nm=$('#lname'),go=$('#lgo'),eye=$('#leye');let mode='in';
 const TX={in:['Login karo','Apne account se judo.','Login'],up:['Naya account banao','Ek minute me ho jayega.','Account banao'],reset:['Password reset','Email daalo, reset link bhej denge.','Reset link bhejo']};
 function setMode(m){mode=m;L.dataset.mode=m;$('#lt1').textContent=TX[m][0];$('#lt2').textContent=TX[m][1];go.firstElementChild.textContent=TX[m][2];$('#lswap').textContent=m==='in'?'Naya account banao':m==='up'?'Pehle se account hai? Login':'Wapas login pe jao';pass.autocomplete=m==='up'?'new-password':'current-password';err('')}
 $('#lswap').onclick=()=>setMode(mode==='in'?'up':'in');$('#lforgot').onclick=()=>setMode('reset');
 eye.onclick=()=>{const s=pass.type==='password';pass.type=s?'text':'password';eye.firstElementChild.classList.toggle('off',s);eye.setAttribute('aria-label',s?'Password chhupao':'Password dikhao')};
 const bad=t=>{err(t);const g=$('.fg');g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake')};
 form.onsubmit=async ev=>{ev.preventDefault();err('');const em=mail.value.trim(),pw=pass.value;
  if(!em)return bad('Email likho.');if(mode!=='reset'&&!pw)return bad('Password likho.');if(mode==='up'&&pw.length<6)return bad('Password kam se kam 6 akshar ka rakho.');
  go.classList.add('ld');go.disabled=true;
  try{if(mode==='in')await Au.signInWithEmailAndPassword(auth,em,pw);
   else if(mode==='up'){const c=await Au.createUserWithEmailAndPassword(auth,em,pw),n=nm.value.trim();if(n){try{await Au.updateProfile(c.user,{displayName:n});if(window.CAUSER)window.CAUSER.name=n}catch(x){}}}
   else{await Au.sendPasswordResetEmail(auth,em);const e=$('#lgerr');e.textContent='Reset link bhej diya. Email (aur spam folder) check karo.';e.classList.add('ok')}
  }catch(e){bad(msg(e))}
  go.classList.remove('ld');go.disabled=false};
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
   pass.value='';window.CAUSER={name:u.displayName,email:u.email,photo:u.photoURL,uid:u.uid};try{localStorage.setItem('ca-auth-hint','1');localStorage.removeItem('ca-guest')}catch(e){}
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
