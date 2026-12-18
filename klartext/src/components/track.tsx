"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Datenschutzfreundliche Reichweitenmessung ohne Cookies, ohne Speicher im Browser,
 * ohne IP-Speicherung: übermittelt nur Pfad, Verweis-Domain und UTM-Parameter.
 */
export function Track() {
  const pathname = usePathname();
  useEffect(() => {
    if (navigator.doNotTrack === "1" || pathname.startsWith("/admin")) return;
    const url = new URL(window.location.href);
    let ref = "";
    try {
      ref = document.referrer ? new URL(document.referrer).hostname : "";
    } catch {}
    const body = JSON.stringify({
      path: pathname,
      ref: ref === url.hostname ? "" : ref,
      entry: !document.referrer || ref !== url.hostname,
      utm_source: url.searchParams.get("utm_source"),
      utm_medium: url.searchParams.get("utm_medium"),
      utm_campaign: url.searchParams.get("utm_campaign"),
    });
    navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" })) ||
      fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
  }, [pathname]);
  return null;
}
