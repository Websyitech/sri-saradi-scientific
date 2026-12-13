'use client'

import Script from 'next/script'

/**
 * Loads gtag.js once and configures every Google tag ID that is set:
 *   NEXT_PUBLIC_GOOGLE_ANALYTICS_ID  (GA4, G-XXXX)
 *   NEXT_PUBLIC_GOOGLE_ADS_ID        (Google Ads, AW-XXXX)
 */
export default function GoogleAnalytics() {
  const ids = [
    process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID,
    process.env.NEXT_PUBLIC_GOOGLE_ADS_ID,
  ].filter((id): id is string => !!id)

  if (ids.length === 0) {
    return null
  }

  // Skip automated browsers (headless Chrome, Selenium, Puppeteer, crawlers)
  // so they don't show up as visitors in Analytics or Ads.
  return (
    <Script id="google-analytics" strategy="afterInteractive">
      {`
        (function(){
          var ua = navigator.userAgent || '';
          if (navigator.webdriver || /HeadlessChrome|PhantomJS|Lighthouse|bot|crawler|spider|slurp/i.test(ua)) return;
          var s = document.createElement('script');
          s.async = true;
          s.src = 'https://www.googletagmanager.com/gtag/js?id=${ids[0]}';
          document.head.appendChild(s);
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          ${ids.map((id) => `gtag('config', ${JSON.stringify(id)});`).join('\n          ')}
        })();
      `}
    </Script>
  )
}
