// Runs in the head so the incoming page has its direction before first paint.
(() => {
 const html = document.documentElement;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const archive = /^\/articles(?:\.html)?\/?$/;
 const home = /^\/(?:index\.html)?$/;

 function direction(from, to) {
  if (!from || from === to) return '';
  if (home.test(from) && archive.test(to)) return 'browse';
  if (archive.test(from) && home.test(to)) return 'home';
  if (!home.test(to) && !archive.test(to)) return 'read';
  if (!home.test(from) && !archive.test(from)) return 'leave';
  return '';
 }
 function previousPath() {
  const activation = window.navigation?.activation;
  if (activation?.navigationType === 'reload') return '';
  const url = activation?.from?.url;
  if (url) {
   const from = new URL(url);
   return from.origin === location.origin ? from.pathname : '';
  }
  try {
   const last = sessionStorage.getItem('blog:last-path');
   sessionStorage.removeItem('blog:last-path');
   if (last) return last;
  } catch {}
  if (!document.referrer) return '';
  const from = new URL(document.referrer);
  return from.origin === location.origin ? from.pathname : '';
 }

 function reveal(transition) {
  const motion = reduced.matches ? '' : direction(previousPath(), location.pathname);
  if (!motion) {
   transition?.skipTransition();
   return;
  }
  html.dataset.motion = motion;
  if (transition) {
   transition.finished.then(() => { delete html.dataset.motion; });
  } else {
   html.dataset.arriving = '';
  }
 }
 addEventListener('pagehide', () => {
  delete html.dataset.motion;
  delete html.dataset.arriving;
  try { sessionStorage.setItem('blog:last-path', location.pathname); } catch {}
 });
 if ('onpagereveal' in window) {
  addEventListener('pagereveal', event => reveal(event.viewTransition));
 } else {
  reveal(null);
  addEventListener('pageshow', event => { if (event.persisted) reveal(null); });
 }
 addEventListener('animationend', event => {
  if (event.animationName === 'page-arrival') {
   delete html.dataset.arriving;
   delete html.dataset.motion;
  }
 });
})();
