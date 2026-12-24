// 헤더: 스크롤하면 반투명 배경
const header = document.querySelector('.site-header');
// 배경 코드가 스크롤을 따라 움직이도록 진행도를 넘김
const root = document.documentElement;
const buddy = document.querySelector('.buddy');
let stopTimer;
const onScroll = () => {
  header.classList.toggle('scrolled', scrollY > 8);
  root.style.setProperty('--p', Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight)));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// 테마 버튼: 시스템 → 라이트 → 다크 순서로 바뀜. 고른 값은 이 브라우저에만 저장
const themeBtn = document.querySelector('.theme-toggle');
const themes = ['', 'light', 'dark'];
const themeNames = root.lang === 'en' ? ['System', 'Light', 'Dark'] : ['시스템', '라이트', '다크'];
const showTheme = () => {
  const name = themeNames[themes.indexOf(root.dataset.theme || '')];
  themeBtn.textContent = '◐ ' + name;
  themeBtn.setAttribute('aria-label', (root.lang === 'en' ? 'Theme: ' : '테마: ') + name);
};
themeBtn.addEventListener('click', () => {
  const next = themes[(themes.indexOf(root.dataset.theme || '') + 1) % themes.length];
  if (next) root.dataset.theme = next; else delete root.dataset.theme;
  try { next ? localStorage.setItem('theme', next) : localStorage.removeItem('theme'); } catch {}
  showTheme();
});
showTheme();

// 인쇄·PDF: 잉크를 아끼고 읽기 쉽게 라이트로, 접힌 목록은 펼쳐서 찍고 끝나면 되돌림
let printRestore;
addEventListener('beforeprint', () => {
  const theme = root.dataset.theme;
  const closed = [...document.querySelectorAll('details:not([open])')];
  closed.forEach(d => { d.open = true; });
  root.dataset.theme = 'light';
  printRestore = () => {
    closed.forEach(d => { d.open = false; });
    if (theme) root.dataset.theme = theme; else delete root.dataset.theme;
  };
});
addEventListener('afterprint', () => printRestore?.());

// 든 손의 검지 끝(SVG 기준 7.5%, 40.2%)을 실제 클릭 지점에 맞춤
const cursorPointer = matchMedia('(hover: hover) and (pointer: fine)');
addEventListener('pointermove', e => {
  if (!cursorPointer.matches || e.pointerType === 'touch') return;
  buddy.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-7.5%, -40.2%)`;
  buddy.style.visibility = 'visible';
  buddy.classList.add('moving');
  clearTimeout(stopTimer);
  stopTimer = setTimeout(() => buddy.classList.remove('moving'), 160);
});
// 마우스를 빠르게 움직이면 커서 자리에서 코드 조각이 쏟아짐. 천천히 읽을 땐 안 나오고, 동작 줄이기면 끔
// 한 줄 = "종류|글자|종류|글자…". 종류별 색은 style.css의 .spill (k 선언, m 흐름, f 함수, t 타입, s 문자열, n 숫자, c 주석, p 기본)
const bits = [
  'k|def |f|main|p|():', 'k|class |t|Engineer|p|:', 'k|SELECT |p|* |k|FROM |p|logs;', 'k|import |p|pandas |k|as |p|pd',
  'k|async def |f|ingest|p|(batch):', 'p|@app.|f|get|p|(|s|"/health"|p|)', 'm|return |p|{|s|"ok"|p|: |k|True|p|}',
  'k|const |p|x = |n|42|p|;', 'k|interface |t|Props |p|{ }', 'k|const |p|[n, set] = |f|useState|p|(|n|0|p|)',
  'c|// TODO: refactor', 'c|# 2015 금메달', 't|Console|p|.|f|WriteLine|p|(|s|"hi"|p|);', 't|std|p|::|f|cout |p|<< |s|"ok"|p|;',
  'p|kubectl |f|apply |p|-f deploy.yaml', 'k|FROM |s|python:3.12-slim', 'p|spark.read.|f|parquet|p|(path)',
  'p|producer.|f|send|p|(|s|"events"|p|)', 'p|redis.|f|set|p|(|s|"k"|p|, |n|1|p|)', 'p|db.users.|f|find|p|({})',
  'k|CREATE TABLE |t|iceberg|p|.orders', 'p|@workflow.|f|defn', 'm|for |p|i |m|in |f|range|p|(|n|10|p|):',
  'm|if |k|not |p|ok:', 'm|except |t|Exception|p|:', 'k|WITH |p|cte |k|AS |p|(', 'p|helm |f|install |p|app',
  'p|git |f|commit |p|-m |s|"ship it"', 'n|200 |t|OK', 'k|let |p|done = |k|true|p|;', 'n|0x1F', 'm|await |f|fetch|p|(url)',
  'p|{ }', 'p|</>', 'p|=>', 'p|&&', 'n|3.14',
];
const quietMotion = matchMedia('(prefers-reduced-motion: reduce)');
let last = null, spills = 0;
addEventListener('pointermove', e => {
  if (!cursorPointer.matches || quietMotion.matches || e.pointerType === 'touch') return;
  const now = performance.now();
  if (!last) { last = { x: e.clientX, y: e.clientY, t: now }; return; }
  const dist = Math.hypot(e.clientX - last.x, e.clientY - last.y);
  if (dist < 60) return; // 60px 움직일 때마다 한 번만 판단
  const fast = dist / Math.max(1, now - last.t) > 2.2; // px/ms. 낮추면 더 자주, 높이면 더 세게 휘둘러야 나옴
  last = { x: e.clientX, y: e.clientY, t: now };
  if (!fast || spills >= 8) return; // 화면에 너무 많이 쌓이지 않게 제한
  // 한 줄로 같이 나타났다가, 잠깐 멈춘 뒤 단어(·기호)마다 제각각 떨어짐
  const el = document.createElement('span');
  el.className = 'spill';
  el.setAttribute('aria-hidden', 'true');
  el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  const words = [];
  const parts = bits[Math.floor(Math.random() * bits.length)].split('|');
  for (let i = 0; i < parts.length; i += 2) {
    for (const w of parts[i + 1].split(/( +)/)) {
      if (!w) continue;
      if (w.trim() === '') { el.append(w); continue; } // 띄어쓰기는 그대로 둠
      const word = document.createElement('span');
      word.className = parts[i];
      word.textContent = w;
      el.append(word);
      words.push(word);
    }
  }
  document.body.append(el);
  spills++;
  Promise.all(words.map(word => {
    const dx = (Math.random() - 0.5) * 120, dy = 70 + Math.random() * 110, r = (Math.random() - 0.5) * 140;
    return word.animate([
      { transform: 'scale(0.6)', opacity: 0 },
      { transform: 'none', opacity: 1, offset: 0.12 },
      { transform: 'none', opacity: 1, offset: 0.3, easing: 'cubic-bezier(0.4, 0, 1, 1)' }, // 여기까지 같이 멈춰 있음
      { transform: `translate(${dx}px, ${dy}px) rotate(${r}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 500, fill: 'forwards' }).finished; // 끝나도 원래 자리로 돌아오지 않게
  })).finally(() => { el.remove(); spills--; });
});
const hideBuddy = () => { buddy.style.visibility = 'hidden'; };
document.addEventListener('pointerleave', hideBuddy);
addEventListener('blur', hideBuddy);

// 지금 읽는 섹션을 메뉴에 표시 (#top에 오면 표시를 지움)
const navLinks = new Map([...document.querySelectorAll('nav a[href^="#"]')].map(a => [a.hash.slice(1), a]));
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  navLinks.forEach(a => a.removeAttribute('aria-current'));
  navLinks.get(e.target.id)?.setAttribute('aria-current', 'location');
}), { rootMargin: '-40% 0px -55% 0px' });
['top', ...navLinks.keys()].forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });

// 화면에 들어오는 요소를 차례로 띄움. 동작 줄이기 설정이면 건너뜀
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(entries => {
    let i = 0;
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.style.transitionDelay = `${i++ * 80}ms`;
      el.classList.add('in');
      io.unobserve(el);
      // 끝나면 클래스를 떼서 hover 같은 원래 transition을 돌려줌
      const done = ev => {
        if (ev.target !== el) return;
        el.classList.remove('reveal', 'in');
        el.style.transitionDelay = '';
        el.removeEventListener('transitionend', done);
      };
      el.addEventListener('transitionend', done);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  // 첫 화면(.intro)은 style.css의 hero 애니메이션이 맡음
  document.querySelectorAll('.story h2, .chapter, .chapter-end, .year-row, .spread-text > *, .block > h2, .block > p, .about-list > div, .now-card, #now .stack, .credential-group, .role-card, .works li, .press li, .block > details')
    .forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

// 얼굴 사진: 우클릭 메뉴와 끌어서 저장을 막음 (스크린샷·개발자 도구까지 막지는 못함)
document.querySelectorAll('.intro img, .spread img').forEach(img => {
  img.draggable = false;
  img.addEventListener('contextmenu', e => e.preventDefault());
});

// 영상 재생 위치에 맞춰 이야기 글의 그 문장을 강조 (영어 페이지엔 영상이 없음)
const film = document.querySelector('.film-player');
const script = document.querySelector('.film-script');
if (film && script) {
  document.querySelector('.film-shortcut')?.addEventListener('click', () => film.play());
  const lines = [...script.querySelectorAll('[data-t]')];
  const sync = () => {
    const now = lines.findLast(l => film.currentTime >= +l.dataset.t);
    lines.forEach(l => l.classList.toggle('on', l === now));
  };
  film.addEventListener('timeupdate', sync);
  film.addEventListener('seeked', sync);
  film.addEventListener('play', () => script.classList.add('live'));
  film.addEventListener('ended', () => script.classList.remove('live')); // 다 보면 글 전체를 다시 또렷하게
}
