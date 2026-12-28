(() => {
  const sync = () => {
    document.querySelectorAll('.preview-toolbar,.lab-strip,[data-open-before],[data-before]').forEach(x=>x.hidden=true);
    const heading = document.querySelector('#map .kick');
    if(heading) heading.textContent='HRパートナー / サイトマップ';
    document.documentElement.dataset.appReady='true';
    // Only route names and titles are measured; never form fields or calculation inputs.
    if(location.hostname==='hrpartner.robottte.com') window.gtag?.('event','page_view',{
      page_title:document.title,page_location:location.origin+location.pathname+location.hash
    });
  };
  document.addEventListener('partner:route',sync); sync();
})();
