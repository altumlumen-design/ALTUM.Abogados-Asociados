(() => {
  const cfg = window.SITE_CONFIG || {};
  const $ = (s, c=document) => c.querySelector(s);
  const $$ = (s, c=document) => [...c.querySelectorAll(s)];
  const escapeHtml = (v='') => String(v).replace(/[&<>'"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#039;','"':'&quot;'}[m]));
  const param = name => new URLSearchParams(location.search).get(name);

  function brandMeta(){
    const head=document.head;
    const addLink=(rel,href,attrs={})=>{
      if([...head.querySelectorAll(`link[rel="${rel}"]`)].some(x=>x.getAttribute('href')===href)) return;
      const link=document.createElement('link');
      link.rel=rel; link.href=href;
      Object.entries(attrs).forEach(([k,v])=>link.setAttribute(k,v));
      head.appendChild(link);
    };
    addLink('icon','assets/icons/favicon-32.png',{type:'image/png',sizes:'32x32'});
    addLink('apple-touch-icon','assets/icons/apple-touch-icon.png',{sizes:'180x180'});
    addLink('manifest','site.webmanifest');
    let theme=head.querySelector('meta[name="theme-color"]');
    if(!theme){theme=document.createElement('meta');theme.name='theme-color';head.appendChild(theme)}
    theme.content='#050b12';
    document.documentElement.dataset.altumBrand='2026-final';
  }


  function cleanLinks(){
    const map={
      'index.html':'./',
      'firma.html':'firma/',
      'areas.html':'areas/',
      'equipo.html':'equipo/',
      'publicaciones.html':'publicaciones/',
      'noticias.html':'noticias/',
      'eventos.html':'eventos/',
      'contacto.html':'contacto/',
      'area-detalle.html':'area/',
      'publicacion-detalle.html':'publicacion/',
      'noticia-detalle.html':'noticia/',
      'evento-detalle.html':'evento/'
    };
    $$('a[href]').forEach(a=>{
      const raw=a.getAttribute('href');
      if(!raw || raw.startsWith('http') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('#')) return;
      const m=raw.match(/^([^?#]+)(.*)$/);
      if(!m) return;
      const file=m[1], tail=m[2]||'';
      if(map[file]) a.setAttribute('href', map[file]+tail);
    });
  }

  function hydrateConfig(){
    $$('[data-firm]').forEach(el=>el.textContent=cfg.firmName || 'ALTUM Abogados y Asociados');
    $$('[data-short]').forEach(el=>el.textContent=cfg.shortName || 'ALTUM Abogados y Asociados');
    $$('[data-phone]').forEach(el=>el.textContent=cfg.phone || '');
    $$('[data-email]').forEach(el=>el.textContent=cfg.email || '');
    $$('[data-address]').forEach(el=>el.textContent=cfg.address || 'Lima, Perú');
    $$('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
    $$('[data-wa]').forEach(el=>{
      const text = encodeURIComponent(el.dataset.waText || 'Hola, quisiera realizar una consulta con ALTUM Abogados y Asociados.');
      el.href = `https://wa.me/${cfg.whatsapp}?text=${text}`;
      el.target='_blank'; el.rel='noopener noreferrer';
    });
    $$('[data-mail]').forEach(el=>el.href=`mailto:${cfg.email}`);
    $$('[data-corporate]').forEach(el=>el.href=cfg.corporateUrl);
    $$('[data-training]').forEach(el=>el.href=cfg.trainingUrl);
  }

  function nav(){
    const header=$('.site-header');
    const toggle=$('.menu-toggle');
    const drawer=$('.mobile-drawer');
    const close=$('.drawer-close');
    const overlay=$('.drawer-overlay');
    const open=()=>{drawer?.classList.add('open'); overlay?.classList.add('open'); document.body.classList.add('menu-open'); toggle?.setAttribute('aria-expanded','true'); close?.focus({preventScroll:true})};
    const shut=()=>{drawer?.classList.remove('open'); overlay?.classList.remove('open'); document.body.classList.remove('menu-open'); toggle?.setAttribute('aria-expanded','false')};
    toggle?.addEventListener('click',open); close?.addEventListener('click',shut); overlay?.addEventListener('click',shut);
    $$('.mobile-drawer a').forEach(a=>a.addEventListener('click',shut));
    addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
    const onScroll=()=>header?.classList.toggle('scrolled',scrollY>18);
    addEventListener('scroll',onScroll,{passive:true}); onScroll();
  }

  function reveal(){
    const els=$$('[data-reveal]');
    if(matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('is-visible'));return;}
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}}),{threshold:.1,rootMargin:'0px 0px -24px'});
    els.forEach(el=>io.observe(el));
  }

  const arrow=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M14 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function practiceCard(p, compact=false){
    return `<article class="practice-card ${compact?'compact':''}" data-reveal>
      <a href="area/?id=${encodeURIComponent(p.id)}" aria-label="Ver ${escapeHtml(p.title)}">
        <div class="practice-media"><img src="${escapeHtml(p.image)}" alt="" loading="lazy" decoding="async"><span class="practice-number">${escapeHtml(p.number)}</span></div>
        <div class="practice-copy"><small>${escapeHtml(p.group)}</small><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.excerpt)}</p><span class="text-link">Ver servicio ${arrow}</span></div>
      </a></article>`;
  }

  function renderPractices(){
    $$('[data-render="practices"]').forEach(box=>{
      let data=[...(window.PRACTICES||[])];
      const group=box.dataset.group;
      if(group) data=data.filter(p=>p.group===group);
      const limit=Number(box.dataset.limit||0); if(limit) data=data.slice(0,limit);
      box.innerHTML=data.map(p=>practiceCard(p, box.dataset.compact==='true')).join('');
    });
  }

  function renderPracticeIndex(){
    const box=$('[data-practice-index]'); if(!box) return;
    const practices=window.PRACTICES||[];
    const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    box.innerHTML=practices.map(p=>{
      const terms=[p.title,p.group,p.excerpt,...p.focus,...p.details.flatMap(detail=>[detail.title,detail.text])];
      return `<a class="practice-index-row" href="area/?id=${encodeURIComponent(p.id)}" data-group="${escapeHtml(p.group)}" data-search="${escapeHtml(normalize(terms.join(' ')))}">
        <div><strong>${escapeHtml(p.title)}</strong><p>${escapeHtml(p.excerpt)}</p></div>${arrow}</a>`;
    }).join('');
    const search=$('#practiceSearch');
    const filters=$$('[data-practice-filter]');
    const rows=$$('.practice-index-row',box);
    const empty=$('[data-practice-empty]');
    let active=filters.find(btn=>btn.dataset.practiceFilter===param('grupo'))?.dataset.practiceFilter || 'all';
    const apply=()=>{
      const words=normalize(search?.value.trim() || '').split(/\s+/).filter(Boolean);
      filters.forEach(btn=>{
        const selected=btn.dataset.practiceFilter===active;
        btn.classList.toggle('active',selected);
        btn.setAttribute('aria-pressed',String(selected));
      });
      rows.forEach(row=>{
        const matchesGroup=active==='all'||row.dataset.group===active;
        row.hidden=!(matchesGroup&&words.every(word=>row.dataset.search.includes(word)));
      });
      if(empty) empty.hidden=rows.some(row=>!row.hidden);
    };
    search?.addEventListener('input',apply);
    filters.forEach(btn=>btn.addEventListener('click',()=>{active=btn.dataset.practiceFilter;apply()}));
    apply();
  }

  function renderSectors(){
    const box=$('[data-render="sectors"]'); if(!box) return;
    box.innerHTML=(window.SECTORS||[]).map((s,i)=>`<article class="sector-item" data-reveal><span>0${i+1}</span><h3>${escapeHtml(s.title)}</h3><p>${escapeHtml(s.text)}</p></article>`).join('');
  }

  function teamCard(member){
    return `<article class="team-card" id="${escapeHtml(member.id)}">
      <img class="team-portrait" src="${escapeHtml(member.photo)}" alt="" width="112" height="112" loading="lazy" decoding="async">
      <div class="team-copy">
        <p class="team-role">${escapeHtml(member.role)}</p>
        <p class="team-name">${escapeHtml(member.name)}</p>
        <p class="team-area">${escapeHtml(member.area)}</p>
        <a class="team-appointment" href="${escapeHtml(member.appointmentUrl)}" target="_top">${escapeHtml(member.appointment)} <span aria-hidden="true">↗</span></a>
        <details class="team-profile">
          <summary>Ver perfil profesional</summary>
          <p>${escapeHtml(member.bio)}</p>
        </details>
      </div>
    </article>`;
  }

  function renderTeam(){
    $$('[data-render="team"]').forEach(box=>{
      box.innerHTML=(window.STAFF||[]).map(teamCard).join('');
    });
  }

  function insightCard(p){return `<article class="insight-card" data-reveal><a href="${escapeHtml(p.url||'publicacion/?id='+encodeURIComponent(p.id))}"><small>${escapeHtml(p.category)}</small><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.excerpt)}</p><span class="text-link">Leer guía ${arrow}</span></a></article>`}
  function renderInsights(){
    $$('[data-render="insights"]').forEach(box=>{let data=[...(window.INSIGHTS||[])];const limit=Number(box.dataset.limit||0);if(limit)data=data.slice(0,limit);box.innerHTML=data.map(insightCard).join('')});
  }
  function filterGuides(){
    const tools=$('[data-guide-tools]');
    if(!tools)return;
    const search=$('#guideSearch',tools);
    const select=$('#guideTopic',tools);
    const empty=$('[data-guide-empty]');
    const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const entries=$$('.publication-grid .insight-card').map(card=>({
      card,topic:$('small',card).textContent.trim(),text:normalize(card.textContent)
    }));
    const topics=[...new Set(entries.map(entry=>entry.topic))].sort((a,b)=>a.localeCompare(b,'es'));
    topics.forEach(topic=>select.add(new Option(topic,topic)));
    const apply=()=>{
      const words=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
      let matches=0;
      entries.forEach(({card,topic,text})=>{
        const visible=(!select.value||select.value===topic)&&words.every(word=>text.includes(word));
        card.hidden=!visible;
        if(visible)matches++;
      });
      empty.hidden=matches>0;
    };
    search.addEventListener('input',apply);
    select.addEventListener('change',apply);
    tools.hidden=false;
    apply();
  }

  function comparePlans(){
    const options=$('[data-plan-options]');
    if(!options)return;
    const select=$('#iuris-period',options);
    const status=$('[data-plan-status]',options);
    const cards=$$('[data-plan-prices]');
    const money=new Intl.NumberFormat('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2});
    const apply=()=>{
      const months=Number(select.value);
      const period=months===1?'1 mes':months+' meses';
      cards.forEach(card=>{
        const amounts=card.dataset.planPrices.split(',').map(Number);
        const total=amounts[select.selectedIndex];
        const savings=Math.round((amounts[0]*months-total)*100)/100;
        const savingLabel=$('[data-plan-saving]',card);
        $('[data-plan-total]',card).textContent='S/ '+money.format(total);
        $('[data-plan-duration]',card).textContent='por '+period;
        if(savingLabel){
          savingLabel.hidden=savings<=0;
          savingLabel.textContent=savings>0?'Ahorras S/ '+money.format(savings)+' frente al pago mensual':'';
        }
      });
      status.textContent='Se muestran los precios totales para '+period+'.';
    };
    select.addEventListener('change',apply);
    apply();
    options.hidden=false;
  }

  function renderEvents(){
    $$('[data-render="events"]').forEach(box=>{box.innerHTML=(window.EVENTS||[]).map(e=>`<article class="event-card" data-reveal><div class="event-image"><img src="${escapeHtml(e.image)}" alt="" loading="lazy" decoding="async"></div><div><small>${escapeHtml(e.status)} · ${escapeHtml(e.date)}</small><h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.excerpt)}</p><a class="text-link" href="evento/?id=${encodeURIComponent(e.id)}">Ver actividad ${arrow}</a></div></article>`).join('')});
  }

  function detailPractice(){
    const root=$('[data-area-detail]'); if(!root)return;
    const p=(window.PRACTICES||[]).find(x=>x.id===param('id')) || (window.PRACTICES||[])[0]; if(!p)return;
    document.title=`${p.title} | ALTUM Abogados y Asociados`;
    $('[data-detail-number]',root).textContent=p.number; $('[data-detail-group]',root).textContent=p.group; $('[data-detail-title]',root).textContent=p.title; $('[data-detail-excerpt]',root).textContent=p.excerpt;
    const img=$('[data-detail-image]',root); img.src=p.image; img.alt=p.title; img.decoding='async';
    $('[data-detail-focus]',root).innerHTML=p.focus.map(x=>`<li>${escapeHtml(x)}</li>`).join('');
    $('[data-detail-services]',root).innerHTML=p.details.map((x,i)=>`<article class="service-detail" data-reveal><span>0${i+1}</span><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.text)}</p></article>`).join('');
    const consult=$('[data-practice-contact]');
    if(consult)consult.href='contacto.html?solicitud=virtual&practica='+encodeURIComponent(p.id);
  }

  function detailInsight(){
    const root=$('[data-insight-detail]');if(!root)return;
    const note=(window.INSIGHTS||[]).find(item=>item.id===param('id'));
    const target=new URL(note?.url || 'publicaciones/', location.href);
    window.top.location.replace(target.href);
  }
  function detailUpdate(){
    const root=$('[data-update-detail]');if(!root)return;
    const n=(window.LEGAL_UPDATES||[]).find(x=>x.id===param('id')) || (window.LEGAL_UPDATES||[])[0];if(!n)return;
    $$('[data-update-category]',root).forEach(el=>el.textContent=n.category); $('[data-update-title]',root).textContent=n.title; $('[data-update-excerpt]',root).textContent=n.excerpt;
  }
  function detailEvent(){
    const root=$('[data-event-detail]');if(!root)return;
    const e=(window.EVENTS||[]).find(x=>x.id===param('id')) || (window.EVENTS||[])[0];if(!e)return;
    $$('[data-event-status]',root).forEach(el=>el.textContent=e.status); $('[data-event-date]',root).textContent=e.date; $('[data-event-title]',root).textContent=e.title; $('[data-event-excerpt]',root).textContent=e.excerpt;
    const img=$('[data-event-image]',root);img.src=e.image;img.alt=e.title;img.decoding='async';
  }

  function contactForm(){
    const frame=$('#legalIntake');
    if(!frame)return;
    const destination=new URL(frame.src);
    window.addEventListener('message',event=>{
      const height=event.data?.height;
      if(event.origin!==destination.origin||event.source!==frame.contentWindow||
          event.data?.type!=='altum:legal-intake-height'||!Number.isInteger(height)||height<240||height>12000)return;
      frame.style.height=height+'px';
    });
    const practice=(window.PRACTICES||[]).find(item=>item.id===param('practica'));
    if(practice)destination.searchParams.set('tema',practice.title);
    if(param('solicitud')==='virtual')destination.searchParams.set('solicitud','virtual');
    if(practice||param('solicitud')==='virtual'){
      frame.src=destination.href;
      destination.searchParams.delete('vista');
      $('#legalIntakeDirect').href=destination.href;
    }
  }

  function activeNav(){
    const page=document.body.dataset.page;
    $$(`[data-nav="${page}"]`).forEach(a=>{
      a.classList.add('active');
      a.setAttribute('aria-current','page');
    });
  }

  function structuredData(){
    const base='https://altumlumen-design.github.io/ALTUM.Abogados-Asociados/';
    const page=document.body.dataset.page;
    if(page==='inicio'){
      const canonical=document.querySelector('link[rel="canonical"]');
      const ogUrl=document.querySelector('meta[property="og:url"]');
      if(canonical)canonical.href=base;
      if(ogUrl)ogUrl.content=base;
    }
    if(!['inicio','firma'].includes(page))return;
    const graph=[
      {
        '@type':'LegalService',
        '@id':`${base}#organization`,
        name:'ALTUM Abogados y Asociados',
        url:base,
        logo:{'@type':'ImageObject',url:`${base}assets/img/logo-principal.png`},
        image:`${base}assets/img/hero-principal.webp`,
        description:'Estudio jurídico en Lima especializado en defensa, derecho público, empresa, patrimonio, contratación pública y cumplimiento.',
        areaServed:{'@type':'City',name:'Lima'},
        parentOrganization:{'@type':'Organization',name:'ALTUM LUMEN S.A.C.',url:'https://altumlumen-design.github.io/Altum-Lumen-S.A.C./'}
      },
      {
        '@type':'WebSite',
        '@id':`${base}#website`,
        name:'ALTUM Abogados y Asociados',
        url:base,
        inLanguage:'es-PE',
        publisher:{'@id':`${base}#organization`}
      },
      ...(window.STAFF||[]).map(member=>({
        '@type':'Person',
        '@id':`${base}firma.html#${member.id}`,
        name:member.name,
        image:`${base}${member.photo}`,
        jobTitle:member.role,
        description:member.bio,
        url:`${base}firma.html#${member.id}`,
        worksFor:{'@id':`${base}#organization`}
      }))
    ];
    const script=document.createElement('script');
    script.type='application/ld+json';
    script.textContent=JSON.stringify({'@context':'https://schema.org','@graph':graph});
    document.head.appendChild(script);
  }

  brandMeta(); structuredData(); hydrateConfig(); cleanLinks(); nav(); activeNav(); renderPractices(); renderPracticeIndex(); cleanLinks(); renderSectors(); renderTeam(); renderInsights(); filterGuides(); comparePlans(); renderEvents(); detailPractice(); detailInsight(); detailUpdate(); detailEvent(); cleanLinks(); contactForm(); reveal();
})();
