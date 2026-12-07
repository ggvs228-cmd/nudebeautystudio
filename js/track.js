// Reports clicks on WhatsApp, phone and Booksy links (data-track="whatsapp_click" / "call_click" / "booking_click")
// to Google Analytics. Does nothing until the GA4 snippet in <head> is switched on.
document.addEventListener('click', e => {
  const a = e.target.closest('[data-track]');
  if (a && typeof window.gtag === 'function') window.gtag('event', a.dataset.track, { link_url: a.href });
});
