import Script from "next/script";

export function MicrosoftClarity() {
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID;

  if (!clarityId || process.env.NODE_ENV !== "production") {
    return null;
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://omar-baraja.vercel.app";
  const allowedHost = new URL(siteUrl).hostname;

  return (
    <Script
      id="microsoft-clarity"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
          if (window.location.hostname === "${allowedHost}") {
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${clarityId}");
          }
        `,
      }}
    />
  );
}