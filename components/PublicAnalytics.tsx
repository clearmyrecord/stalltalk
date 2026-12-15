"use client";

import { useEffect, useState } from "react";

const measurementId = "G-K2NVQ1PTWS";
const preferenceKey = "pottyfavor_analytics_preference_v1";
type Choice = "allow" | "decline" | null;
type AnalyticsWindow = Window & {
  dataLayer?: IArguments[];
  gtag?: (...args: unknown[]) => void;
  [key: string]: unknown;
};

export default function PublicAnalytics() {
  const [eligible, setEligible] = useState(false);
  const [choice, setChoice] = useState<Choice>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Do not track preview links, QR identifiers, private routes or arbitrary query strings.
    const publicPath = ["/", "/issue", "/issue/"].includes(window.location.pathname);
    if (!publicPath || window.location.search || window.location.hash) return;
    setEligible(true);
    let saved: string | null = null;
    try { saved = localStorage.getItem(preferenceKey); } catch {}
    const initial = saved === "allow" || saved === "decline" ? saved : null;
    setChoice(initial);
    setShow(initial === null);
  }, []);

  useEffect(() => {
    if (!eligible) return;
    const w = window as unknown as AnalyticsWindow;
    const disabled = "ga-disable-" + measurementId;
    if (choice !== "allow") {
      w[disabled] = true;
      w.gtag?.("consent", "update", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      return;
    }
    w[disabled] = false;
    w.dataLayer = w.dataLayer || [];
    if (!w.gtag) {
      w.gtag = function () { w.dataLayer!.push(arguments); };
      w.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      w.gtag("js", new Date());
    } else {
      w.gtag("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    }
    const page = window.location.origin + (window.location.pathname === "/" ? "/" : "/issue");
    let referrer = "";
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch {}
    w.gtag("config", measurementId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: page, page_referrer: referrer });
    if (!document.getElementById("pottyfavor-ga4")) {
      const script = document.createElement("script");
      script.id = "pottyfavor-ga4";
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
      document.head.appendChild(script);
    }
    if (w.__pottyfavorTrackedPage !== page) {
      w.__pottyfavorTrackedPage = page;
      w.gtag("event", "page_view", { send_to: measurementId, page_location: page, page_title: window.location.pathname === "/" ? "Potty Favor" : "Potty Favor public issue", page_referrer: referrer });
    }
    return () => { w[disabled] = true; };
  }, [eligible, choice]);

  function select(value: Exclude<Choice, null>) {
    try { localStorage.setItem(preferenceKey, value); } catch {}
    if (value === "decline") {
      document.cookie.split(";").forEach((cookie) => {
        const name = cookie.split("=")[0].trim();
        if (name === "_ga" || name.startsWith("_ga_")) {
          ["", "; domain=" + location.hostname, "; domain=.pottyfavor.com"].forEach((domain) => {
            document.cookie = name + "=; Max-Age=0; path=/" + domain;
          });
        }
      });
    }
    setChoice(value);
    setShow(false);
  }

  if (!eligible) return null;
  return (
    <div className="public-analytics-preferences" style={{ textAlign: "center", padding: "12px" }}>
      {show && <section aria-label="Analytics preferences" style={{ maxWidth: 480, margin: "0 auto 12px", padding: 16, color: "#111", background: "#fff", border: "1px solid #999", borderRadius: 12 }}>
        <p>Optional analytics helps improve Potty Favor. Advertising personalization is disabled. This tracker does not send QR identifiers or form contents.</p>
        <button type="button" onClick={() => select("allow")} style={{ margin: 6, padding: 8 }}>Allow analytics</button>
        <button type="button" onClick={() => select("decline")} style={{ margin: 6, padding: 8 }}>Decline analytics</button>
      </section>}
      <button type="button" onClick={() => setShow(true)} style={{ padding: 6, textDecoration: "underline" }}>Analytics preferences</button>
    </div>
  );
}
