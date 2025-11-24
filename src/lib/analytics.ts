// Lightweight GA4 initializer for SPA
// Reads ID from Vite env: VITE_GA_MEASUREMENT_ID

export function initGA4(measurementId?: string) {
  if (!measurementId) return;
  if ((window as any).gtag) return; // already initialized

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script);

  (window as any).dataLayer = (window as any).dataLayer || [];
  function gtag(){ (window as any).dataLayer.push(arguments); }
  (window as any).gtag = gtag;
  gtag('js', new Date());
  gtag('config', measurementId, { send_page_view: false });
}

export function trackPageView(path: string) {
  const measurementId = (import.meta as any).env?.VITE_GA_MEASUREMENT_ID;
  if (!(window as any).gtag || !measurementId) return;
  (window as any).gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
}

