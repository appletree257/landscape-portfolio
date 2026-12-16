{
  // 모바일 메뉴
  const toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
  }

  // 메인 히어로 슬라이드 (6초 간격 크로스페이드)
  const slides = [...document.querySelectorAll('.hero-slide')];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (slides.length > 1 && !still) {
    let i = 0;
    setInterval(() => {
      slides[i].classList.remove('is-active');
      i = (i + 1) % slides.length;
      slides[i].classList.add('is-active');
    }, 6000);
  }

  // 프로젝트 이미지 슬라이더
  for (const box of document.querySelectorAll('[data-slider]')) {
    const track = box.querySelector('.slides');
    const items = [...track.children];
    const cur = box.querySelector('.sl-cur');
    const idx = () => Math.round(track.scrollLeft / track.clientWidth);
    const go = (n) => {
      const t = (n + items.length) % items.length;
      track.scrollTo({ left: t * track.clientWidth, behavior: still ? 'auto' : 'smooth' });
    };
    box.querySelector('.sl-prev')?.addEventListener('click', () => go(idx() - 1));
    box.querySelector('.sl-next')?.addEventListener('click', () => go(idx() + 1));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
    });
    if (cur) track.addEventListener('scroll', () => { cur.textContent = idx() + 1; }, { passive: true });
  }

  // 이미지 확대 보기 (라이트박스): 페이지 안의 .zoom 링크를 모두 묶어서 넘겨 보기
  const links = [...document.querySelectorAll('a.zoom')];
  if (links.length) {
    const lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', '이미지 크게 보기');
    lb.innerHTML =
      '<div class="lb-top"><span class="lb-count"></span><button class="lb-close" aria-label="닫기">×</button></div>' +
      '<div class="lb-stage"><img alt=""><button class="lb-prev" aria-label="이전 이미지">‹</button><button class="lb-next" aria-label="다음 이미지">›</button></div>' +
      '<p class="lb-cap"></p>';
    document.body.appendChild(lb);
    const stage = lb.querySelector('.lb-stage');
    const img = stage.querySelector('img');
    const count = lb.querySelector('.lb-count');
    const cap = lb.querySelector('.lb-cap');
    const closeBtn = lb.querySelector('.lb-close');
    let at = 0, zoomed = false, opener = null;

    const unzoom = () => { zoomed = false; stage.classList.remove('is-zoomed'); img.style.transform = ''; img.style.transformOrigin = ''; };
    const show = (n) => {
      at = (n + links.length) % links.length;
      const a = links[at];
      unzoom();
      img.src = a.getAttribute('href');
      img.alt = a.dataset.caption || '';
      cap.textContent = a.dataset.caption || '';
      count.textContent = (at + 1) + ' / ' + links.length;
      // 앞뒤 이미지 미리 불러오기
      for (const d of [1, -1]) { const p = new Image(); p.src = links[(at + d + links.length) % links.length].getAttribute('href'); }
    };
    const open = (n) => {
      opener = document.activeElement;
      show(n);
      lb.classList.add('is-open');
      document.body.classList.add('lb-lock');
      closeBtn.focus();
    };
    const close = () => {
      lb.classList.remove('is-open');
      document.body.classList.remove('lb-lock');
      unzoom();
      if (opener) opener.focus();
    };

    links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); open(i); }));
    closeBtn.addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(at - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(at + 1));

    // 빈 곳 클릭하면 닫기, 이미지 클릭하면 2배 확대 / 원래대로
    stage.addEventListener('click', (e) => {
      if (e.target === stage) return close();
      if (e.target !== img) return;
      if (zoomed) return unzoom();
      const r = img.getBoundingClientRect();
      img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
      img.style.transform = 'scale(2.2)';
      zoomed = true;
      stage.classList.add('is-zoomed');
    });
    // 확대된 상태에서는 마우스를 따라 이미지 이동
    stage.addEventListener('mousemove', (e) => {
      if (!zoomed) return;
      const r = stage.getBoundingClientRect();
      img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
    });

    // 키보드: ← → 넘기기, Esc 닫기
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(at - 1);
      else if (e.key === 'ArrowRight') show(at + 1);
      else if (e.key === 'Tab') { // 포커스를 라이트박스 안에 가두기
        const f = [...lb.querySelectorAll('button')].filter((b) => b.offsetParent);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });

    // 휴대폰: 좌우로 밀어서 넘기기
    let x0 = null;
    stage.addEventListener('touchstart', (e) => { x0 = zoomed ? null : e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }
}
