export function parseMarketingTags(rawJson) {
  if (!rawJson) return {};
  if (typeof rawJson === "object") return rawJson;
  try {
    const parsed = JSON.parse(rawJson);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function generateEventId(prefix = "bb") {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function getMetaBrowserCookies() {
  if (typeof document === "undefined") return { fbp: null, fbc: null };
  const cookies = document.cookie || "";
  const read = (name) => {
    const match = cookies.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
    return match ? decodeURIComponent(match[1]) : null;
  };
  return { fbp: read("_fbp"), fbc: read("_fbc") };
}

export function trackMetaEvent(eventName, params = {}, eventId = null) {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.fbq === "function") {
      if (eventId) {
        window.fbq("track", eventName, params, { eventID: eventId });
      } else {
        window.fbq("track", eventName, params);
      }
    }
    if (typeof window.gtag === "function") {
      const gaMap = {
        ViewContent: "view_item",
        AddToCart: "add_to_cart",
        InitiateCheckout: "begin_checkout",
        Purchase: "purchase",
      };
      const gaName = gaMap[eventName];
      if (gaName) {
        window.gtag("event", gaName, {
          currency: params.currency || "BDT",
          value: Number(params.value || 0),
          transaction_id: params.order_id,
        });
      }
    }
  } catch {}
}
