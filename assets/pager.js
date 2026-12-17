// Pagination for the Insights and Experience listings. Any list with data-per="N" shows N items a page and gets a row
// of numbered boxes under it (prev, 1 2 3 …, next). The page is kept in the address as ?page=N so it can be linked and
// the back button works. With fewer items than one page, nothing changes and no pager is drawn.
// The featured insight is twice as wide, so it counts as two places on its page.
(()=>{
const ja=(document.documentElement.lang||'').startsWith('ja');
const T=ja?{nav:'ページ',prev:'前のページ',next:'次のページ',page:n=>n+'ページ目'}:{nav:'Pages',prev:'Previous page',next:'Next page',page:n=>'Page '+n};
const arrow=document.querySelector('script[src*="pager.js"]').src.replace(/pager\.js.*$/,'icon-arrow-right-dark.svg');

function setup(list){
  const per=+list.dataset.per||12;
  const items=[...list.children];
  // split the items into pages by the room each takes
  const pages=[[]];let used=0;
  items.forEach(li=>{
    const w=li.classList.contains('ifeat')?2:1;
    if(used+w>per&&pages.at(-1).length){pages.push([]);used=0}
    pages.at(-1).push(li);used+=w;
  });
  list.parentNode.querySelector(':scope > .pager')?.remove();
  if(pages.length<2){items.forEach(li=>li.hidden=false);return}

  const nav=document.createElement('nav');
  nav.className='pager';nav.setAttribute('aria-label',T.nav);
  list.after(nav);

  const read=()=>Math.min(pages.length,Math.max(1,parseInt(new URLSearchParams(location.search).get('page'))||1));
  const href=n=>{const u=new URL(location.href);n>1?u.searchParams.set('page',n):u.searchParams.delete('page');u.hash='';return u.pathname+u.search};
  // which numbers to show: always the first and last, and the two either side of the current page
  const nums=(cur,last)=>{
    const s=new Set([1,last,cur-1,cur,cur+1].filter(n=>n>=1&&n<=last));
    const out=[];let prev=0;
    [...s].sort((a,b)=>a-b).forEach(n=>{if(n-prev>1)out.push(n-prev===2?n-1:0);out.push(n);prev=n});
    return out;
  };

  function draw(cur){
    pages.forEach((pg,i)=>pg.forEach(li=>li.hidden=i!==cur-1));
    const last=pages.length;
    const step=(n,cls,label)=>n<1||n>last
      ?`<span class="pg ${cls}" aria-disabled="true"><img src="${arrow}" alt=""></span>`
      :`<a class="pg ${cls}" href="${href(n)}" data-page="${n}" aria-label="${label}"><img src="${arrow}" alt=""></a>`;
    nav.innerHTML=step(cur-1,'pv',T.prev)
      +'<ol>'+nums(cur,last).map(n=>n===0
        ?'<li><span class="pg gap" aria-hidden="true">…</span></li>'
        :n===cur
          ?`<li><a class="pg on" href="${href(n)}" aria-current="page" aria-label="${T.page(n)}">${n}</a></li>`
          :`<li><a class="pg" href="${href(n)}" data-page="${n}" aria-label="${T.page(n)}">${n}</a></li>`).join('')+'</ol>'
      +step(cur+1,'nx',T.next);
  }

  nav.addEventListener('click',e=>{
    const a=e.target.closest('a[data-page]');
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
    e.preventDefault();
    const n=+a.dataset.page;
    history.pushState({page:n},'',href(n));
    draw(n);
    // back to the top of the list, under the fixed header
    const sec=list.closest('section')||list;
    const top=sec.getBoundingClientRect().top+scrollY-(document.querySelector('header')?.offsetHeight||0);
    scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    nav.querySelector('[aria-current]')?.focus({preventScroll:true});
  });
  addEventListener('popstate',()=>draw(read()));
  draw(read());
}

document.querySelectorAll('[data-per]').forEach(setup);
window.kbaPager=setup;
})();
