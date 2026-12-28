import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

export function buildPartner({pages,articles}) {
  let html=readFileSync('src/partner.html','utf8');
  const host='https://hrpartner.robottte.com';
  const description='採用戦略から制作・運用、効果検証まで。専門家のチームが、採用課題を全体から捉え、自社に蓄積する採用基盤づくりを支援します。';
  const escape=x=>x.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
  const entries=articles.map(x=>({id:x.slug,title:x.title,html:x.sections.join(''),url:host+'/column/'+x.slug+'/'}));
  writeFileSync('dist/partner/articles.js','window.PARTNER_ARTICLES='+JSON.stringify(entries).replaceAll('<','\\u003c')+';');
  html=html.replace('<script defer src="/partner/site.js">','<script defer src="/partner/articles.js"></script><script defer src="/partner/site.js">');
  html=html.replaceAll(/src="(\/partner\/[^"?]+\.js)"/g,(_,file)=>`src="${file}?v=${createHash('sha256').update(readFileSync('dist'+file)).digest('hex').slice(0,12)}"`);
  html=html.replaceAll(/href="(\/partner\/[^"?]+\.css)"/g,(_,file)=>`href="${file}?v=${createHash('sha256').update(readFileSync('dist'+file)).digest('hex').slice(0,12)}"`);
  const tracking=`<script>if(location.hostname==='hrpartner.robottte.com'){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','G-PCHQ5ZM08P',{send_page_view:false});const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-PCHQ5ZM08P';document.head.append(s);document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(a.hostname==='hrchat.robottte.com')gtag('event','product_site_click',{service:'hr-chat'});if(a.pathname==='/request/')gtag('event','material_click',{service:new URL(a.href).searchParams.get('services')})})}</script>`;
  // Retain the pre-existing server-rendered content for users without JavaScript.
  const routes={'':'home','cases':'cases','price':'price','contact':'apply','recruitment-marketing':'topic-service','column':'column','download':'download','company':'company'};
  for(const [path,initial] of Object.entries(routes)) {
    let fallback='';
    if(pages[path]) fallback=readFileSync('dist/'+path+'/index.html','utf8').match(/<body>([\s\S]*)<\/body>/)?.[1]||'';
    else fallback='<main><h1>会社概要</h1><p>HRパートナーは株式会社robottteが提供する採用支援サービスです。</p><a href="https://www.robottte.com/">株式会社robottteの公式サイト</a></main>';
    fallback=fallback.replace(/<\/?noscript\b[^>]*>/gi,'');
    const canonical=host+'/'+(path?path+'/':'');
    const title=path?(path==='price'?'価格と支援の範囲':pages[path]?.[0]||'会社概要')+'｜HRパートナー':'採用戦略から実行・改善まで｜HRパートナー';
    let page=html.replace('<html lang="ja"','<html data-initial-page="'+initial+'" lang="ja"')
      .replace(/<title>.*?<\/title>/,'<title>'+escape(title)+'</title>')
      .replace('<!--PRODUCTION_META-->',`<meta name="description" content="${escape(description)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="website"><meta property="og:locale" content="ja_JP">${tracking}`)
      .replace('<!--NOJS-->',`<noscript><style>body>*:not(noscript){display:none!important}noscript{display:block}noscript main, noscript section{display:block!important}noscript .in{max-width:1100px;margin:auto;padding:24px}</style><link rel="stylesheet" href="/site.css">${fallback}</noscript>`);
    mkdirSync('dist/'+path,{recursive:true});writeFileSync('dist/'+path+'/index.html',page);
  }
  const sitemap=readFileSync('dist/sitemap.xml','utf8');
  writeFileSync('dist/sitemap.xml',sitemap.replace('</urlset>','<url><loc>'+host+'/company/</loc></url>\n</urlset>'));
}
