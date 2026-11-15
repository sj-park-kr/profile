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
