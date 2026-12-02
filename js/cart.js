/* إدارة السلة والمفضلة باستخدام LocalStorage */
(() => {
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const getCart = () => read("greenleaf_cart", []);
  const getFavorites = () => read("greenleaf_favorites", []);
  const saveCart = cart => { write("greenleaf_cart", cart); updateHeaderCounts(); };
  const saveFavorites = fav => { write("greenleaf_favorites", fav); updateHeaderCounts(); };
  function updateHeaderCounts() {
    const count = getCart().reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll(".cart-count").forEach(el => el.textContent = count);
    document.querySelectorAll(".favorite-count").forEach(el => el.textContent = getFavorites().length);
  }
  function addToCart(id, qty=1) {
    const cart=getCart(), found=cart.find(item=>item.id===Number(id));
    if(found) found.qty += Number(qty); else cart.push({id:Number(id),qty:Number(qty)});
    saveCart(cart);
    if(window.showToast) window.showToast("נضيفت نبتتك إلى السلة بنجاح", "success");
  }
  function removeFromCart(id) { saveCart(getCart().filter(item=>item.id!==Number(id))); }
  function changeQty(id, delta) {
    const cart=getCart(), item=cart.find(x=>x.id===Number(id));
    if(!item) return;
    item.qty += delta;
    saveCart(cart.filter(x=>x.qty>0));
  }
  function toggleFavorite(id) {
    const fav=getFavorites(), num=Number(id), index=fav.indexOf(num);
    if(index>-1) fav.splice(index,1); else fav.push(num);
    saveFavorites(fav);
    if(window.showToast) window.showToast(index>-1 ? "أزلنا النبتة من المفضلة" : "أضيفت النبتة إلى المفضلة", "success");
    return index===-1;
  }
  window.GreenLeafStore={getCart,getFavorites,saveCart,addToCart,removeFromCart,changeQty,toggleFavorite,updateHeaderCounts};
  document.addEventListener("DOMContentLoaded",updateHeaderCounts);
})();