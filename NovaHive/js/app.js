// Main site JS — simple client-only marketplace demo
(function(){
  async function loadProducts(){
    try{
      const res = await fetch('data/products.json');
      const base = await res.json();
      const stored = readLS('products',[]);
      // merge by id (stored overwrite base)
      const map = new Map(); base.forEach(p=>map.set(p.id,p)); stored.forEach(p=>map.set(p.id,p));
      return Array.from(map.values());
    }catch(e){
      console.error('Failed to load products', e);
      return readLS('products',[]);
    }
  }

  function $(sel){return document.querySelector(sel)}
  function $all(sel){return Array.from(document.querySelectorAll(sel))}

  function saveLS(key,val){localStorage.setItem(key,JSON.stringify(val))}
  function readLS(key,def){try{return JSON.parse(localStorage.getItem(key))||def}catch(e){return def}}

  function updateCartCount(){
    const cart = readLS('cart',[]);
    const el = document.getElementById('cart-count'); if(el) el.textContent = String(cart.length);
  }

  function renderProducts(products){
    const grid = document.getElementById('product-grid'); if(!grid) return;
    grid.innerHTML='';
    const tpl = document.getElementById('product-card-template');
    // skeleton if empty
    if(!products.length){
      for(let i=0;i<6;i++){const s=document.createElement('div');s.className='product-card skeleton';s.innerHTML='<div class="skeleton img"></div><div class="skeleton text"></div>';grid.appendChild(s)}
      return;
    }
    products.forEach(p=>{
      const node = tpl.content.cloneNode(true);
      const card = node.querySelector('.product-card');
      card.dataset.id = p.id;
      node.querySelector('.product-image').src = p.image;
      node.querySelector('.product-image').alt = p.title;
      node.querySelector('.product-title').textContent = p.title;
      node.querySelector('.price').textContent = '$'+(p.price||0).toFixed(2);
      const btn = node.querySelector('.add-to-cart');
      btn.addEventListener('click', (ev)=>{
        ev.stopPropagation(); const cart = readLS('cart',[]);
        cart.push(p);
        saveLS('cart',cart);
        updateCartCount();
        // lightweight toast
        const t=document.createElement('div');t.textContent='Added to cart';t.style.position='fixed';t.style.right='16px';t.style.bottom='16px';t.style.background='#111';t.style.color='#fff';t.style.padding='8px 12px';t.style.borderRadius='8px';document.body.appendChild(t);setTimeout(()=>t.remove(),1500);
      });
      // click product to register a view by current user (for seller dashboard)
      card.addEventListener('click', (ev)=>{
        if(ev.target && ev.target.classList && ev.target.classList.contains('add-to-cart')) return;
        const viewer = {
          id: Date.now(),
          productId: p.id,
          when: new Date().toISOString(),
          user: readLS('currentUser','Guest'),
          image: readLS('userImage', null)
        };
        const views = readLS('productViews',[]);
        views.push(viewer); saveLS('productViews',views);
      });
      grid.appendChild(node);
    })
  }

  function renderCategories(products){
    const hide = readLS('hideCategories', false);
    const ul = document.getElementById('categories'); if(!ul) return; ul.innerHTML='';
    if(hide) { ul.parentElement.style.display='none'; return }
    const cats = [...new Set(products.map(p=>p.category))];
    cats.forEach(c=>{const li=document.createElement('li');const a=document.createElement('a');a.href='#';a.textContent=c;a.addEventListener('click',(e)=>{e.preventDefault(); filterByCategory(c)});li.appendChild(a);ul.appendChild(li)})
  }

  let allProducts = []
  function filterByCategory(cat){ renderProducts(allProducts.filter(p=>p.category===cat)); }

  function attachSearch(){ const input = document.getElementById('search'); if(!input) return; input.addEventListener('input',(e)=>{ const q=e.target.value.toLowerCase(); const filtered = allProducts.filter(p=>p.title.toLowerCase().includes(q)||p.category.toLowerCase().includes(q)); const rc = document.getElementById('results-count'); if(rc) rc.textContent = filtered.length + ' results'; renderProducts(filtered); }) }

  function attachSort(){ const s = document.getElementById('sort'); if(!s) return; s.addEventListener('change',(e)=>{ const v=e.target.value; let out = allProducts.slice(); if(v==='price-asc') out.sort((a,b)=>a.price-b.price); if(v==='price-desc') out.sort((a,b)=>b.price-a.price); renderProducts(out); }) }

  function initSlideshow(){
    const slides = document.querySelector('.slides'); if(!slides) return;
    const total = slides.children.length; let ix=0;
    function show(i){slides.style.transform = `translateX(-${i*100}%)`}
    $('#next')?.addEventListener('click',()=>{ix=(ix+1)%total;show(ix)})
    $('#prev')?.addEventListener('click',()=>{ix=(ix-1+total)%total;show(ix)})
    setInterval(()=>{ix=(ix+1)%total;show(ix)},6000)
  }

  function renderSidebar(){
    const root = document.querySelector('main'); if(!root) return;
    const layout = document.createElement('div'); layout.className='layout';
    const sidebar = document.createElement('aside'); sidebar.className='sidebar';
    const content = document.createElement('div'); content.className='content';
    // move existing children under content
    while(root.firstChild) content.appendChild(root.firstChild);
    layout.appendChild(sidebar); layout.appendChild(content); root.appendChild(layout);
    // populate sidebar
    const user = readLS('currentUser','Guest');
    sidebar.innerHTML = `<div><img class='user-avatar' src='${readLS('userImage','https://picsum.photos/80')}' alt=''/><h4>${user}</h4></div><div class='settings-row'><label>Accent</label><input id='accentColor' type='color' value='#ff7a00'/></div><div class='settings-row'><label>Theme</label><select id='themeSwitcher'><option value='light'>Light</option><option value='dark'>Dark</option></select></div><hr/><div><h4>Your Products</h4><div id='userProducts'></div></div>`;
    document.getElementById('accentColor').addEventListener('input', (e)=>{document.documentElement.style.setProperty('--accent', e.target.value); saveLS('accent', e.target.value)});
    document.getElementById('themeSwitcher').addEventListener('change',(e)=>{document.body.classList.toggle('theme-dark', e.target.value==='dark'); saveLS('theme', e.target.value)});
    // load saved
    const savedAccent = readLS('accent','#ff7a00'); document.documentElement.style.setProperty('--accent', savedAccent); document.getElementById('accentColor').value = savedAccent;
    const savedTheme = readLS('theme','light'); document.body.classList.toggle('theme-dark', savedTheme==='dark'); document.getElementById('themeSwitcher').value = savedTheme;
    // user products
    const ups = readLS('products',[]).filter(p=>p.owner===user);
    const upEl = document.getElementById('userProducts'); if(ups.length===0) upEl.textContent='No products yet.'; else ups.forEach(p=>{const d=document.createElement('div');d.style.margin='6px 0';d.innerHTML=`<img src='${p.image}' style='width:48px;height:48px;object-fit:cover;border-radius:6px;margin-right:8px;vertical-align:middle'/> <strong>${p.title}</strong> <div>$${(p.price||0).toFixed(2)}</div>`; upEl.appendChild(d)});
  }

  // cross-page small helpers
  window.NovaHive = window.NovaHive || {};
  window.NovaHive.loadProducts = loadProducts;
  window.NovaHive.updateCartCount = updateCartCount;

  // initialize home page
  document.addEventListener('DOMContentLoaded', async ()=>{
    try{ allProducts = await loadProducts(); renderProducts(allProducts); renderCategories(allProducts); attachSearch(); attachSort(); initSlideshow(); updateCartCount(); renderSidebar(); }catch(e){console.error(e)}
    // navigation helpers
    document.getElementById('loginBtn')?.addEventListener('click', ()=> location.href='login.html');
    document.getElementById('signupBtn')?.addEventListener('click', ()=> location.href='signup.html');
  });
})();
