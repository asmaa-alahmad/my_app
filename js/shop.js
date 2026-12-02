/* البحث والفلترة والترتيب في صفحة المتجر */
document.addEventListener("DOMContentLoaded",()=>{
  const grid=document.querySelector("#shop-grid"); if(!grid)return;
  const filterBox=document.querySelector("#category-filters"), search=document.querySelector("#shop-search"), sort=document.querySelector("#sort-select");
  const count=document.querySelector("#result-count"), empty=document.querySelector("#shop-empty"), active=document.querySelector("#active-filter");
  const params=new URLSearchParams(location.search);
  let category=params.get("category")||"الكل", query=params.get("q")||"", favoritesOnly=params.get("view")==="favorites";
  search.value=query;
  const categories=["الكل",...new Set(PLANTS.map(p=>p.category))];
  function drawFilters(){
    filterBox.innerHTML=categories.map(c=>`<label class="filter-option"><input type="radio" name="category" value="${c}" ${category===c?"checked":""}><span>${c}</span><small>${c==="الكل"?PLANTS.length:PLANTS.filter(p=>p.category===c).length}</small></label>`).join("");
  }
  function render(){
    let list=PLANTS.filter(p=>(category==="الكل"||p.category===category)&&(`${p.name} ${p.latin} ${p.category}`.toLowerCase().includes(query.toLowerCase())));
    if(favoritesOnly) list=list.filter(p=>GreenLeafStore.getFavorites().includes(p.id));
    switch(sort.value){case"price-low":list.sort((a,b)=>a.price-b.price);break;case"price-high":list.sort((a,b)=>b.price-a.price);break;case"rating":list.sort((a,b)=>b.rating-a.rating);break;case"newest":list.sort((a,b)=>Number(b.isNew)-Number(a.isNew));break;}
    grid.innerHTML=list.map(renderProductCard).join(""); count.textContent=`(${list.length} منتج)`;
    empty.hidden=list.length>0; grid.hidden=list.length===0;
    active.innerHTML=`${favoritesOnly?'<span class="filter-chip">المفضلة فقط <button data-clear-fav>×</button></span>':""}${category!=="الكل"?`<span class="filter-chip">${category} <button data-clear-cat>×</button></span>`:""}${query?`<span class="filter-chip">بحث: ${query} <button data-clear-query>×</button></span>`:""}`;
  }
  drawFilters(); render();
  filterBox.addEventListener("change",e=>{if(e.target.name==="category"){category=e.target.value;render()}});
  search.addEventListener("input",()=>{query=search.value.trim();render()});
  sort.addEventListener("change",render);
  document.querySelector("#clear-filters").onclick=()=>{category="الكل";query="";favoritesOnly=false;search.value="";sort.value="featured";drawFilters();render()};
  document.querySelector("#empty-reset").onclick=()=>document.querySelector("#clear-filters").click();
  active.addEventListener("click",e=>{if(e.target.closest("[data-clear-cat]"))category="الكل";if(e.target.closest("[data-clear-query]")){query="";search.value=""}if(e.target.closest("[data-clear-fav]"))favoritesOnly=false;drawFilters();render()});
  document.addEventListener("click",e=>{if(e.target.closest("[data-favorite]")||e.target.closest("[data-add]"))setTimeout(render,30)});
});