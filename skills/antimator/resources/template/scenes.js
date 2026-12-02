/* Scenes for this video. One A.scene per script.json scene id. All times are GLOBAL: use S.p(i) = start of spoken phrase i. */

A.scene('hook',{world:'light'},S=>{
  const h=S.head('AI',{small:['aaj','har jagah'],box:true,size:220});
  const s=S.sub('Kya aap jaante hain?');
  S.rise(s,S.p(0));
  S.type(h,S.p(1));
  const p=S.pill('har kaam mein'); S.pop(p,S.p(1)+0.9);
  S.click(p,S.p(1)+1.4);
});

A.scene('card',{world:'dark',enter:'zoom'},S=>{
  const c=S.card({user:'@yourhandle',likes:'12,400',caption:'AI seekhna asaan hai #AI'}); S.fly3d(c,S.p(0));
  const l=S.dlabel('bohat aasaan'); S.pop(l,S.p(1)+0.3);
});

A.scene('list',{world:'light',enter:'slide'},S=>{
  const t=S.sub('Teen cheezein',{caps:true}); S.rise(t,S.p(0));
  const g=S.glass([{name:'01',text:'Sawal poochna'},{name:'02',text:'Kaam dena'},{name:'03',text:'Check karna'}]);
  S.stack(g,S.p(1));
});

A.scene('punch',{world:'dark'},S=>{
  const a=S.sub('Aur phir... aap khud'); S.rise(a,S.p(0));
  const k=S.punch('KAMAAL',{g:true}); S.slam(k,S.p(1));
});

A.endCard('end','AI','Seekhein',['@yourhandle','EP 01','Made with Antimator','2026']);
