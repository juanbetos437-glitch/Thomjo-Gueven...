// ================== CONFIG ==================
const WHATSAPP_NUMBER = '573150277254'; // cámbialo a tu número con código de país
const CURRENCY = 'COP';
const STORAGE_KEY = 'tg_cart_v1';

// Catálogo
const PRODUCTS = [
  {
    "id": "gorra-blanca",
    "name": "Gorra Blanca",
    "price": 40000,
    "image": "images/gorra_blanca.jpg",
    "category": "gorra"
  },
  {
    "id": "gorra-roja",
    "name": "Gorra Roja",
    "price": 40000,
    "image": "images/gorra_roja.jpg",
    "category": "gorra"
  },
  {
    "id": "gorra-azul",
    "name": "Gorra Azul",
    "price": 40000,
    "image": "images/gorra_azul.jpg",
    "category": "gorra"
  },
  {
    "id": "gorra-verde",
    "name": "Gorra  Verde",
    "price": 40000,
    "image": "images/gorra_verde.jpg",
    "category": "gorra"
  },
  {
    "id": "gorra-gris",
    "name": "Gorra  Gris",
    "price": 40000,
    "image": "images/gorra_gris.jpg",
    "category": "gorra"
  },
  {
    "id": "gorra-negra",
    "name": "Gorra Negra",
    "price": 40000,
    "image": "images/gorra_negra.jpg",
    "category": "gorra"
  },
  {
    "id": "camisa-blanca",
    "name": "Camisa Blanca",
    "price": 50000,
    "image": "images/camisa_blanca.jpg",
    "category": "camisa"
  },
  {
    "id": "camisa-gris",
    "name": "Camisa Gris",
    "price": 50000,
    "image": "images/camisa_gris.jpg",
    "category": "camisa"
  },
  {
    "id": "camisa-beige",
    "name": "Camisa Beige",
    "price": 50000,
    "image": "images/camisa_beige.jpg",
    "category": "camisa"
  }
];

// ================== CART CORE ==================
const Cart = {
  load(){
    try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {} } catch{ return {} }
  },
  save(state){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); },
  add(id, qty=1){
    const s = this.load();
    s[id] = (s[id]||0) + qty;
    if(s[id] <= 0) delete s[id];
    this.save(s);
    UI.updateCartBadge();
  },
  set(id, qty){
    const s = this.load();
    if(qty <= 0) delete s[id];
    else s[id] = qty;
    this.save(s);
    UI.updateCartBadge();
  },
  remove(id){
    const s = this.load();
    delete s[id];
    this.save(s);
    UI.updateCartBadge();
  },
  clear(){ this.save({}); UI.updateCartBadge(); },
  items(){
    const s = this.load();
    return Object.entries(s).map(([id, qty])=>{
      const p = PRODUCTS.find(x=>x.id===id);
      return {...p, qty, subtotal: p.price * qty};
    });
  },
  totals(){
    const its = this.items();
    const total = its.reduce((a,b)=>a + b.subtotal, 0);
    const count = its.reduce((a,b)=>a + b.qty, 0);
    return {total, count};
  }
};

// ================== UI HELPERS ==================
const UI = {
  money(n){ return n.toLocaleString('es-CO', {style:'currency', currency:CURRENCY}); },
  updateCartBadge(){
    const badge = document.querySelector('[data-cart-badge]');
    if(!badge) return;
    const {count} = Cart.totals();
    badge.textContent = count>99? '99+' : String(count);
    badge.style.display = count>0? 'flex':'none';
  },
  renderCatalog(container){
    if(!container) return;
    container.innerHTML = PRODUCTS.map(p=>`
      <article class="card product">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <div>
          <h3>${p.name}</h3>
          <div class="price">${UI.money(p.price)}</div>
        </div>
        <div class="qty">
          <input type="number" min="1" value="1" data-qty="${p.id}">
          <button class="btn" data-add="${p.id}">Añadir al carrito</button>
        </div>
      </article>
    `).join('');

    container.addEventListener('click', (e)=>{
      const id = e.target.getAttribute('data-add');
      if(id){
        const qtyInput = container.querySelector(`[data-qty="${id}"]`);
        const qty = Math.max(1, parseInt(qtyInput?.value || '1', 10));
        Cart.add(id, qty);
      }
    });
  },
  renderCart(tableBody, totalBox){
    if(!tableBody || !totalBox) return;
    const items = Cart.items();
    tableBody.innerHTML = items.length ? items.map(it=>`
      <tr>
        <td><img src="${it.image}" alt="${it.name}" style="width:64px; height:64px; border-radius:10px; object-fit:cover"></td>
        <td><strong>${it.name}</strong><br><small>${UI.money(it.price)}</small></td>
        <td>
          <div class="qty">
            <input type="number" min="1" value="${it.qty}" data-setqty="${it.id}">
          </div>
        </td>
        <td><strong>${UI.money(it.subtotal)}</strong></td>
        <td class="item-actions">
          <button class="btn secondary" data-remove="${it.id}">Eliminar</button>
        </td>
      </tr>
    `).join('') : `<tr><td colspan="5" style="text-align:center; padding:24px">Tu carrito está vacío.</td></tr>`;

    const {total} = Cart.totals();
    totalBox.innerHTML = `<div>Total</div><div>${UI.money(total)}</div>`;

    tableBody.addEventListener('change', (e)=>{
      const id = e.target.getAttribute('data-setqty');
      if(id){
        const qty = Math.max(1, parseInt(e.target.value||'1',10));
        Cart.set(id, qty);
        UI.renderCart(tableBody, totalBox);
      }
    }, {once:true});

    tableBody.addEventListener('click', (e)=>{
      const id = e.target.getAttribute('data-remove');
      if(id){
        Cart.remove(id);
        UI.renderCart(tableBody, totalBox);
      }
    }, {once:true});
  },
  buildWhatsAppMessage(formData){
    const items = Cart.items();
    const {total} = Cart.totals();
    const lines = [
      `Hola, soy ${formData.nombre}.`,
      `Teléfono: ${formData.telefono}`,
      `Dirección: ${formData.direccion}`,
      ``,
      `Pedido:`,
      ...items.map(it=>`- ${it.name} x${it.qty} = ${UI.money(it.subtotal)}`),
      `Total: ${UI.money(total)}`
    ];
    return encodeURIComponent(lines.join('\n'));
  },
  sendWhatsApp(formData){
    const msg = UI.buildWhatsAppMessage(formData);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
    window.location.href = url;
  }
};

// Expose for debug
window.TG = {Cart, UI, PRODUCTS};

document.addEventListener('DOMContentLoaded', ()=>{
  UI.updateCartBadge();
});


// ============ UI ENHANCEMENTS ============
(function(){
  // Mark active menu
  const path = location.pathname.split('/').pop().toLowerCase();
  const links = document.querySelectorAll('.nav a[data-nav]');
  links.forEach(a=>{
    const key = a.getAttribute('data-nav');
    const isIndex = (path==='' || path==='index.html') && (key==='index');
    const isProductos = (path==='productos.html' && key==='productos');
    const isCarrito = (path==='carrito.html' && key==='carrito');
    const isQuienesHash = (location.hash==='#quienes' && key==='quienes' && (path===''||path==='index.html'));
    if(isIndex || isProductos || isCarrito || isQuienesHash){
      a.classList.add('active');
    }
  });

  // Header scroll effect
  const header = document.querySelector('[data-site-header]');
  const onScroll = ()=>{
    if(!header) return;
    if(window.scrollY > 10) header.classList.add('scrolled'); else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, {passive:true});

  // WhatsApp floating button
  const waBtn = document.getElementById('waFloat');
  if(waBtn){
    waBtn.addEventListener('click', ()=>{
      window.open(`https://wa.me/${WHATSAPP_NUMBER}`, '_blank');
    });
  }

  // Hero slider (fade)
  const slidesWrap = document.querySelector('[data-hero-slides]');
  if(slidesWrap){
    const slides = Array.from(slidesWrap.querySelectorAll('.hero-slide'));
    let i = 0;
    const show = (idx)=>{
      slides.forEach((s,j)=> s.classList.toggle('is-active', j===idx));
    };
    const next = ()=>{ i = (i+1)%slides.length; show(i); };
    const prev = ()=>{ i = (i-1+slides.length)%slides.length; show(i); };
    show(i);
    let timer = setInterval(next, 4500);
    const resetTimer = ()=>{ clearInterval(timer); timer = setInterval(next, 4500); };
    const btnNext = document.querySelector('[data-hero-next]');
    const btnPrev = document.querySelector('[data-hero-prev]');
    if(btnNext){ btnNext.addEventListener('click', ()=>{ next(); resetTimer(); }); }
    if(btnPrev){ btnPrev.addEventListener('click', ()=>{ prev(); resetTimer(); }); }
  }
})();


// ============ QUICK BUY MODAL & PWA ============
(function(){
  // Helper maps for descriptions and related
  const DESCRIPTIONS = {
    'gorra-negra':'Clásica, combinable y hecha para durar. Ajuste cómodo.',
    'gorra-blanca':'Limpia y fresca. Ideal para looks minimalistas.',
    'gorra-roja':'Actitud y presencia. Destaca en cualquier outfit.'
  };
  const RELATED = {
    'gorra-negra': ['gorra-blanca','gorra-roja'],
    'gorra-blanca': ['gorra-negra','gorra-roja'],
    'gorra-roja': ['gorra-negra','gorra-blanca']
  };

  // Current slide id resolver
  function getCurrentSlideId(){
    const active = document.querySelector('.hero-slide.is-active');
    return active ? active.getAttribute('data-id') : null;
  }
  function productById(id){ return PRODUCTS.find(p=>p.id===id); }

  // Modal elements
  const modal = document.getElementById('quickModal');
  const backdrop = document.querySelector('[data-modal-backdrop]');
  const img = document.getElementById('qmImg');
  const title = document.getElementById('qmTitle');
  const desc = document.getElementById('qmDesc');
  const price = document.getElementById('qmPrice');
  const qty = document.getElementById('qmQty');
  const addBtn = document.getElementById('qmAdd');
  const buyBtn = document.getElementById('qmBuy');
  const relWrap = document.getElementById('qmRelated');

  function openModalFor(id){
    const p = productById(id);
    if(!p) return;
    img.src = p.image; img.alt = p.name;
    title.textContent = p.name;
    desc.textContent = DESCRIPTIONS[id] || '';
    price.textContent = UI.money(p.price);
    qty.value = 1;

    // Related fixed
    relWrap.innerHTML = '';
    (RELATED[id] || []).forEach(rid=>{
      const rp = productById(rid); if(!rp) return;
      const card = document.createElement('div');
      card.className = 'related-card';
      card.innerHTML = `
        <img src="${rp.image}" alt="${rp.name}">
        <div class="meta"><strong>${rp.name}</strong><br><small>${UI.money(rp.price)}</small></div>
        <button class="btn small" data-reladd="${rp.id}">Añadir</button>
      `;
      relWrap.appendChild(card);
    });

    showModal();
  }

  function showModal(){
    if(backdrop) backdrop.hidden = false;
    if(modal) modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function hideModal(){
    if(backdrop) backdrop.hidden = true;
    if(modal) modal.hidden = true;
    document.body.style.overflow = '';
  }

  // Open from hero button
  const heroBtn = document.querySelector('[data-quickbuy]');
  if(heroBtn){
    heroBtn.addEventListener('click', ()=>{
      const id = getCurrentSlideId();
      if(id) openModalFor(id);
    });
  }

  // Close handlers
  document.addEventListener('click', (e)=>{
    if(e.target && (e.target.matches('[data-modal-close]') || e.target === backdrop)){
      hideModal();
    }
  });
  document.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape') hideModal();
  });

  // Actions
  if(addBtn){
    addBtn.addEventListener('click', ()=>{
      const id = getCurrentSlideId();
      const q = Math.max(1, parseInt(qty.value||'1',10));
      if(id){ Cart.add(id, q); UI.updateCartBadge(); }
      hideModal();
    });
  }
  if(buyBtn){
    buyBtn.addEventListener('click', ()=>{
      const id = getCurrentSlideId();
      const q = Math.max(1, parseInt(qty.value||'1',10));
      if(!id) return;
      // Build one-line WA order for quick buy
      const p = productById(id);
      const lines = [
        '*Pedido rápido (slider)*',
        `${p.name} x ${q} — ${UI.money(p.price*q)}`,
        '(Por favor indícame tu nombre, teléfono y dirección)'
      ];
      const msg = encodeURIComponent(lines.join('\n'));
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
      hideModal();
    });
  }
  // Related add
  document.addEventListener('click', (e)=>{
    const id = e.target && e.target.getAttribute('data-reladd');
    if(id){ Cart.add(id,1); UI.updateCartBadge(); }
  });

  // PWA register
  if('serviceWorker' in navigator){
    window.addEventListener('load', ()=>{
      navigator.serviceWorker.register('service-worker.js').catch(()=>{});
    });
  }
})();
