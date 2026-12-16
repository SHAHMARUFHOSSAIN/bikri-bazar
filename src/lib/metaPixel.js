import { sendAnalyticsPing } from "./attribution";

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
  if (typeof document === "undefined") return { fbp: null, fbc: null, ttp: null };
  const cookies = document.cookie || "";
  const read = (name) => {
    const match = cookies.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
    return match ? decodeURIComponent(match[1]) : null;
  };
  return { fbp: read("_fbp"), fbc: read("_fbc"), ttp: read("_ttp") };
}

export function trackMetaEvent(eventName, params = {}, eventId = null) {
  if (typeof window === "undefined") return;
  try {
    const analyticsMap = {
      ViewContent: "VIEW_CONTENT",
      AddToCart: "ADD_TO_CART",
      InitiateCheckout: "INITIATE_CHECKOUT",
    };
    const analyticsType = analyticsMap[eventName];
    if (analyticsType) {
      const ids = Array.isArray(params.content_ids) ? params.content_ids : [];
      sendAnalyticsPing({
        action: "event",
        eventType: analyticsType,
        path: window.location.pathname || "/",
        productId: ids[0] ? String(ids[0]) : undefined,
        productName: params.content_name ? String(params.content_name) : undefined,
        value: params.value !== undefined ? Number(params.value) : undefined,
      });
    }

    if (typeof window.fbq === "function") {
      if (eventId) {
        window.fbq("track", eventName, params, { eventID: eventId });
      } else {
        window.fbq("track", eventName, params);
      }
    }

    if (window.ttq && typeof window.ttq.track === "function") {
      const ttMap = {
        ViewContent: "ViewContent",
        AddToCart: "AddToCart",
        InitiateCheckout: "InitiateCheckout",
        Purchase: "CompletePayment",
      };
      const ttName = ttMap[eventName];
      if (ttName) {
        const ids = Array.isArray(params.content_ids) ? params.content_ids : [];
        const ttPayload = {
          content_type: "product",
          currency: params.currency || "BDT",
          value: Number(params.value || 0),
          ...(ids.length === 1 ? { content_id: String(ids[0]) } : {}),
          ...(ids.length > 0
            ? {
                contents: ids.map((id) => ({
                  content_id: String(id),
                  content_name: params.content_name || String(id),
                  quantity: Number(params.num_items || 1),
                  price: Number(params.value || 0),
                })),
              }
            : {}),
          ...(params.content_name ? { content_name: params.content_name } : {}),
          ...(params.num_items ? { quantity: Number(params.num_items) } : {}),
          ...(params.order_id ? { order_id: String(params.order_id) } : {}),
        };
        if (eventId) {
          window.ttq.track(ttName, ttPayload, { event_id: eventId });
        } else {
          window.ttq.track(ttName, ttPayload);
        }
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
