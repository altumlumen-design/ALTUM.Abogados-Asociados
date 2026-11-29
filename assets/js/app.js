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
    $$('[data-firm]').forEach(el=>el.textContent=cfg.firmName || 'ALTUM Abogados & Asociados');
    $$('[data-short]').forEach(el=>el.textContent=cfg.shortName || 'ALTUM Abogados & Asociados');
    $$('[data-phone]').forEach(el=>el.textContent=cfg.phone || '');
    $$('[data-email]').forEach(el=>el.textContent=cfg.email || '');
    $$('[data-address]').forEach(el=>el.textContent=cfg.address || 'Lima, Perú');
    $$('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
    $$('[data-wa]').forEach(el=>{
      const text = encodeURIComponent(el.dataset.waText || 'Hola, quisiera realizar una consulta con ALTUM Abogados & Asociados.');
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
        <div class="practice-copy"><small>${escapeHtml(p.group)}</small><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.excerpt)}</p><span class="text-link">Ver experiencia ${arrow}</span></div>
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
    box.innerHTML=practices.map(p=>`<a class="practice-index-row" href="area/?id=${encodeURIComponent(p.id)}" data-group="${escapeHtml(p.group)}" data-search="${escapeHtml((p.title+' '+p.group+' '+p.focus.join(' ')).toLowerCase())}">
      <span>${escapeHtml(p.number)}</span><strong>${escapeHtml(p.title)}</strong><small>${escapeHtml(p.group)}</small>${arrow}</a>`).join('');
    const search=$('#practiceSearch');
    const filters=$$('[data-practice-filter]');
    const rows=$$('.practice-index-row',box);
    const empty=$('[data-practice-empty]');
    let active=filters.find(btn=>btn.dataset.practiceFilter===param('grupo'))?.dataset.practiceFilter || 'all';
    const apply=()=>{
      const q=normalize(search?.value.trim() || '');
      filters.forEach(btn=>{
        const selected=btn.dataset.practiceFilter===active;
        btn.classList.toggle('active',selected);
        btn.setAttribute('aria-pressed',String(selected));
      });
      rows.forEach(row=>{
        const matchesGroup=active==='all'||row.dataset.group===active;
        row.hidden=!(matchesGroup&&normalize(row.dataset.search).includes(q));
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

  function insightCard(p){return `<article class="insight-card" data-reveal><a href="${escapeHtml(p.url||'publicacion/?id='+encodeURIComponent(p.id))}"><small>${escapeHtml(p.category)}</small><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.excerpt)}</p><span class="text-link">Leer publicación ${arrow}</span></a></article>`}
  function renderInsights(){
    $$('[data-render="insights"]').forEach(box=>{let data=[...(window.INSIGHTS||[])];const limit=Number(box.dataset.limit||0);if(limit)data=data.slice(0,limit);box.innerHTML=data.map(insightCard).join('')});
  }
  function renderUpdates(){
    $$('[data-render="updates"]').forEach(box=>{box.innerHTML=(window.LEGAL_UPDATES||[]).map(n=>`<article class="update-row" data-reveal><small>${escapeHtml(n.category)}</small><h3>${escapeHtml(n.title)}</h3><p>${escapeHtml(n.excerpt)}</p></article>`).join('')});
  }
  function renderEvents(){
    $$('[data-render="events"]').forEach(box=>{box.innerHTML=(window.EVENTS||[]).map(e=>`<article class="event-card" data-reveal><div class="event-image"><img src="${escapeHtml(e.image)}" alt="" loading="lazy" decoding="async"></div><div><small>${escapeHtml(e.status)} · ${escapeHtml(e.date)}</small><h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.excerpt)}</p><a class="text-link" href="evento/?id=${encodeURIComponent(e.id)}">Ver actividad ${arrow}</a></div></article>`).join('')});
  }

  function detailPractice(){
    const root=$('[data-area-detail]'); if(!root)return;
    const p=(window.PRACTICES||[]).find(x=>x.id===param('id')) || (window.PRACTICES||[])[0]; if(!p)return;
    document.title=`${p.title} | ALTUM Abogados & Asociados`;
    $('[data-detail-number]',root).textContent=p.number; $('[data-detail-group]',root).textContent=p.group; $('[data-detail-title]',root).textContent=p.title; $('[data-detail-excerpt]',root).textContent=p.excerpt;
    const img=$('[data-detail-image]',root); img.src=p.image; img.alt=p.title; img.decoding='async';
    $('[data-detail-focus]',root).innerHTML=p.focus.map(x=>`<li>${escapeHtml(x)}</li>`).join('');
    $('[data-detail-services]',root).innerHTML=p.details.map((x,i)=>`<article class="service-detail" data-reveal><span>0${i+1}</span><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.text)}</p></article>`).join('');
    const consult=$('[data-practice-contact]');
    if(consult)consult.href='contacto.html?practica='+encodeURIComponent(p.id);
  }

  function detailInsight(){
    const root=$('[data-insight-detail]');if(!root)return;
    const notes=(window.INSIGHTS||[]).filter(item=>item.body);
    const p=notes.find(x=>x.id===param('id')) || notes[0];if(!p)return;
    document.title=`${p.title} | ALTUM Abogados & Asociados`;
    $$('[data-insight-category]',root).forEach(el=>el.textContent=p.category); $('[data-insight-title]',root).textContent=p.title; $('[data-insight-excerpt]',root).textContent=p.excerpt; $('[data-insight-body]',root).textContent=p.body; $('[data-insight-author]',root).textContent=p.author;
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
    $$(`[data-nav="${page}"]`).forEach(a=>a.classList.add('active'));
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
        name:'ALTUM Abogados & Asociados',
        url:base,
        logo:{'@type':'ImageObject',url:`${base}assets/img/logo-principal.png`},
        image:`${base}assets/img/portada-despacho.webp`,
        description:'Estudio jurídico en Lima especializado en defensa, derecho público, empresa, patrimonio, contratación pública y cumplimiento.',
        areaServed:{'@type':'Country',name:'Perú'},
        parentOrganization:{'@type':'Organization',name:'ALTUM LUMEN S.A.C.',url:'https://altumlumen-design.github.io/Altum-Lumen-S.A.C./'}
      },
      {
        '@type':'WebSite',
        '@id':`${base}#website`,
        name:'ALTUM Abogados & Asociados',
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

  brandMeta(); structuredData(); hydrateConfig(); cleanLinks(); nav(); activeNav(); renderPractices(); renderPracticeIndex(); cleanLinks(); renderSectors(); renderTeam(); renderInsights(); renderUpdates(); renderEvents(); detailPractice(); detailInsight(); detailUpdate(); detailEvent(); cleanLinks(); contactForm(); reveal();
})();
