/* وظائف عامة مشتركة بين صفحات المتجر */
(() => {
  const $ = (s, root=document) => root.querySelector(s);
  window.showToast = (message, type="success") => {
    const region=$(".toast-region"); if(!region) return;
    const toast=document.createElement("div"); toast.className=`toast ${type}`;
    toast.innerHTML=`<span>${type==="success"?"✓":"!"}</span><p></p>`;
    toast.querySelector("p").textContent=message; region.append(toast);
    requestAnimationFrame(()=>toast.classList.add("show"));
    setTimeout(()=>{toast.classList.remove("show");setTimeout(()=>toast.remove(),350)},3200);
  };
  function productCard(p) {
    const favorite=GreenLeafStore.getFavorites().includes(p.id);
    return `<article class="product-card">
      <div class="product-image-wrap"><a href="product.html?id=${p.id}" aria-label="تفاصيل ${p.name}"><img src="${p.image}" alt="${p.name}" loading="lazy"></a>
      ${p.tag?`<span class="product-badge ${p.tag==="خصم"?"sale":""}">${p.tag}</span>`:""}
      <button class="favorite-btn ${favorite?"is-favorite":""}" data-favorite="${p.id}" aria-label="إضافة ${p.name} للمفضلة">${favorite?"♥":"♡"}</button>
      <button class="quick-view" data-quick="${p.id}">نظرة سريعة <span>↗</span></button></div>
      <div class="product-info"><div class="product-meta"><span>${p.category}</span><span class="rating">★ ${p.rating}</span></div>
      <a class="product-name" href="product.html?id=${p.id}">${p.name}</a><div class="product-price"><strong>${formatPrice(p.price)}</strong>${p.oldPrice?`<del>${formatPrice(p.oldPrice)}</del>`:""}</div>
      <button class="add-cart-btn" data-add="${p.id}"><span>+</span> أضف إلى السلة</button></div></article>`;
  }
  window.renderProductCard=productCard;
  document.addEventListener("click", e => {
    const add=e.target.closest("[data-add]"), fav=e.target.closest("[data-favorite]"), quick=e.target.closest("[data-quick]");
    if(add) GreenLeafStore.addToCart(Number(add.dataset.add));
    if(fav) { GreenLeafStore.toggleFavorite(Number(fav.dataset.favorite)); fav.classList.toggle("is-favorite"); fav.textContent=fav.classList.contains("is-favorite")?"♥":"♡"; }
    if(quick) openQuickView(Number(quick.dataset.quick));
  });
  function openQuickView(id) {
    const p=PLANTS.find(x=>x.id===id); if(!p)return;
    const modal=document.createElement("div"); modal.className="modal-backdrop";
    modal.innerHTML=`<section class="quick-modal" role="dialog" aria-modal="true" aria-label="نظرة سريعة"><button class="modal-close" aria-label="إغلاق">×</button><img src="${p.image}" alt="${p.name}"><div><span class="eyebrow">${p.category}</span><h2>${p.name}</h2><p class="latin">${p.latin}</p><div class="stars">★★★★★ <small>${p.rating} (${p.reviews} تقييم)</small></div><p>${p.description}</p><strong class="modal-price">${formatPrice(p.price)}</strong><button class="btn btn-primary" data-modal-add="${p.id}">أضف إلى السلة</button><a class="text-link" href="product.html?id=${p.id}">عرض التفاصيل الكاملة ←</a></div></section>`;
    document.body.append(modal); requestAnimationFrame(()=>modal.classList.add("visible"));
    const close=()=>{modal.classList.remove("visible");setTimeout(()=>modal.remove(),220)};
    modal.querySelector(".modal-close").onclick=close; modal.addEventListener("click",e=>{if(e.target===modal)close()});
    modal.querySelector("[data-modal-add]").onclick=()=>{GreenLeafStore.addToCart(id);close()};
    document.addEventListener("keydown", function esc(ev){if(ev.key==="Escape"){close();document.removeEventListener("keydown",esc)}});
  }
  document.addEventListener("DOMContentLoaded",()=>{
    const menu=$(".menu-toggle"), nav=$(".main-nav");
    if(menu&&nav) menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")==="true";menu.setAttribute("aria-expanded",String(!open));nav.classList.toggle("open",!open)});
    const overlay=$("#search-overlay");
    document.querySelectorAll(".search-trigger").forEach(b=>b.addEventListener("click",()=>{overlay?.classList.add("active");overlay?.setAttribute("aria-hidden","false");$("#global-search-input")?.focus()}));
    $(".search-close")?.addEventListener("click",()=>{overlay.classList.remove("active");overlay.setAttribute("aria-hidden","true")});
    overlay?.addEventListener("click",e=>{if(e.target===overlay){overlay.classList.remove("active");overlay.setAttribute("aria-hidden","true")}});
    $("#global-search")?.addEventListener("submit",e=>{e.preventDefault();const q=$("#global-search-input").value.trim();location.href=`shop.html?q=${encodeURIComponent(q)}`});
    $("#newsletter-form")?.addEventListener("submit",e=>{e.preventDefault();const email=$("#newsletter-email").value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showToast("يرجى إدخال بريد إلكتروني صحيح","error");return}showToast("شكراً لاشتراكك! سنبقيك على اطلاع 🌿");e.target.reset()});
    document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener("click",e=>{const target=$(a.getAttribute("href"));if(target){e.preventDefault();target.scrollIntoView({behavior:"smooth"})}}));
    GreenLeafStore.updateHeaderCounts();
    if($("#bestseller-grid")) $("#bestseller-grid").innerHTML=PLANTS.filter(p=>p.bestseller).slice(0,4).map(productCard).join("");
    if($("#new-grid")) $("#new-grid").innerHTML=PLANTS.filter(p=>p.isNew).slice(0,4).map(productCard).join("");
  });
})();
/* تفاصيل المنتج وسلة التسوق */
document.addEventListener("DOMContentLoaded",()=>{
  const detail=document.querySelector("#product-detail");
  if(detail){
    const id=Number(new URLSearchParams(location.search).get("id"))||1, p=PLANTS.find(x=>x.id===id)||PLANTS[0];
    detail.innerHTML=`<div class="detail-grid"><div class="detail-gallery"><div class="detail-main-image"><img src="${p.image}" alt="${p.name}"></div><div class="detail-thumbs"><button class="thumb active"><img src="${p.image}" alt="صورة ${p.name}"></button><button class="thumb" aria-label="صورة إضافية"><img src="${p.image}" alt="${p.name}"></button></div></div><div class="detail-copy"><span class="eyebrow">${p.category}</span><h1>${p.name}</h1><p class="latin">${p.latin}</p><div class="detail-rating"><span>★★★★★</span> ${p.rating} <small>(${p.reviews} تقييم)</small></div><div class="detail-price">${formatPrice(p.price)} ${p.oldPrice?`<del>${formatPrice(p.oldPrice)}</del>`:""}</div><p class="detail-description">${p.description}</p><div class="care-list"><div><span>☀</span><small>الإضاءة</small><strong>${p.light}</strong></div><div><span>♧</span><small>الري</small><strong>${p.water}</strong></div><div><span>✳</span><small>مستوى العناية</small><strong>${p.care}</strong></div></div><div class="detail-actions"><div class="qty-control"><button data-detail-minus aria-label="تقليل الكمية">−</button><output id="detail-qty">1</output><button data-detail-plus aria-label="زيادة الكمية">+</button></div><button class="btn btn-primary" id="detail-add">أضف إلى السلة <span>←</span></button><button class="detail-fav" data-favorite="${p.id}" aria-label="أضف للمفضلة">♡</button></div><p class="shipping-note">✓ تغليف آمن للنباتات &nbsp; ✓ شحن لجميع المناطق</p></div></div>`;
    let qty=1;detail.querySelector("[data-detail-minus]").onclick=()=>{qty=Math.max(1,qty-1);detail.querySelector("#detail-qty").textContent=qty};detail.querySelector("[data-detail-plus]").onclick=()=>{qty=Math.min(20,qty+1);detail.querySelector("#detail-qty").textContent=qty};detail.querySelector("#detail-add").onclick=()=>GreenLeafStore.addToCart(p.id,qty);
    const fav=detail.querySelector("[data-favorite]");if(GreenLeafStore.getFavorites().includes(p.id)){fav.classList.add("is-favorite");fav.textContent="♥"}
  }
  const cartPage=document.querySelector("#cart-page");
  if(cartPage) renderCartPage(cartPage);
});
function renderCartPage(root){
  const cart=GreenLeafStore.getCart(), rows=cart.map(i=>({...i,product:PLANTS.find(p=>p.id===i.id)})).filter(i=>i.product);
  if(!rows.length){root.innerHTML=`<div class="cart-empty"><span>♧</span><h2>سلتك ما زالت تتنفس فراغاً.</h2><p>ابدأ بإضافة نبتتك المفضلة، ودع الأخضر يجد طريقه إلى منزلك.</p><a class="btn btn-primary" href="shop.html">اكتشف النباتات ←</a></div>`;return}
  const subtotal=rows.reduce((s,i)=>s+i.product.price*i.qty,0), shipping=subtotal>=350?0:25;
  root.innerHTML=`<div class="cart-layout"><div class="cart-items"><div class="cart-table-head"><span>المنتج</span><span>السعر</span><span>الكمية</span><span>الإجمالي</span></div>${rows.map(i=>`<article class="cart-row"><div class="cart-product"><a href="product.html?id=${i.id}"><img src="${i.product.image}" alt="${i.product.name}"></a><div><a href="product.html?id=${i.id}"><strong>${i.product.name}</strong></a><small>${i.product.category}</small><button data-remove="${i.id}">حذف</button></div></div><span class="cart-unit">${formatPrice(i.product.price)}</span><div class="qty-control"><button data-minus="${i.id}" aria-label="تقليل">−</button><output>${i.qty}</output><button data-plus="${i.id}" aria-label="زيادة">+</button></div><strong class="cart-line-total">${formatPrice(i.product.price*i.qty)}</strong></article>`).join("")}<a class="continue-shopping" href="shop.html">← متابعة التسوق</a></div><aside class="order-summary"><h3>ملخص الطلب</h3><div><span>المجموع الفرعي</span><strong>${formatPrice(subtotal)}</strong></div><div><span>الشحن</span><strong>${shipping===0?"مجاني":formatPrice(shipping)}</strong></div>${subtotal<350?`<p class="shipping-progress">أضف منتجات بقيمة ${formatPrice(350-subtotal)} لتحصل على شحن مجاني.</p>`:"<p class='shipping-progress'>رائع! حصلت على شحن مجاني.</p>"}<div class="summary-total"><span>الإجمالي</span><strong>${formatPrice(subtotal+shipping)}</strong></div><button class="btn btn-primary checkout-btn" id="checkout-btn">إتمام الطلب <span>←</span></button><small class="checkout-hint">هذه نسخة تجريبية؛ لا تتم معالجة أي مدفوعات فعلية.</small></aside></div>`;
  root.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{GreenLeafStore.removeFromCart(+b.dataset.remove);renderCartPage(root)});
  root.querySelectorAll("[data-minus]").forEach(b=>b.onclick=()=>{GreenLeafStore.changeQty(+b.dataset.minus,-1);renderCartPage(root)});
  root.querySelectorAll("[data-plus]").forEach(b=>b.onclick=()=>{GreenLeafStore.changeQty(+b.dataset.plus,1);renderCartPage(root)});
  root.querySelector("#checkout-btn").onclick=()=>window.showToast("شكراً لطلبك! بوابة الدفع غير مفعّلة في النسخة التجريبية.");
}