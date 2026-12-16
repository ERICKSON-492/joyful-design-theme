const STOREFRONT_ORIGIN = "https://ushangachronicles.com";
const STOREFRONT_ORIGINS = new Set([
  STOREFRONT_ORIGIN,
  "https://www.ushangachronicles.com",
]);
const LOCAL_ORIGINS = new Set(["http://localhost:3000", "http://localhost:5173"]);

type AuthMessage = {
  type: "ushanga-books:auth";
  accessToken: string | null;
};

let accessToken: string | null = null;
let ready = false;
let resolveReady: (() => void) | null = null;
const readyPromise = new Promise<void>(resolve => {
  resolveReady = resolve;
});

function readSameOriginSupabaseToken() {
  try {
    const raw = localStorage.getItem("sb-qokwavhqqqzjbmyshhfo-auth-token");
    if (!raw) return null;
    const session = JSON.parse(raw) as { access_token?: unknown };
    return typeof session.access_token === "string" && session.access_token ? session.access_token : null;
  } catch {
    return null;
  }
}

function isAllowedParentOrigin(origin: string) {
  return STOREFRONT_ORIGINS.has(origin) || LOCAL_ORIGINS.has(origin);
}

function parentOrigin() {
  try {
    const origin = document.referrer ? new URL(document.referrer).origin : "";
    if (isAllowedParentOrigin(origin)) return origin;
  } catch {
    // Fall back to the production storefront origin.
  }
  return STOREFRONT_ORIGIN;
}

function markReady() {
  if (ready) return;
  ready = true;
  resolveReady?.();
  resolveReady = null;
}

export function setupStorefrontAuthRelay() {
  if (typeof window === "undefined") return;

  // Direct /books/* routes are served by the Books bundle rather than the
  // storefront iframe. Because both apps use the same origin and Supabase
  // project, reuse the main site's persisted Supabase Auth session directly.
  if (window.parent === window) accessToken = readSameOriginSupabaseToken();

  window.addEventListener("message", event => {
    if (event.source !== window.parent || !isAllowedParentOrigin(event.origin)) return;
    const message = event.data as Partial<AuthMessage> | undefined;
    if (message?.type !== "ushanga-books:auth") return;
    accessToken = typeof message.accessToken === "string" && message.accessToken ? message.accessToken : null;
    markReady();
  });

  if (window.parent !== window) {
    window.parent.postMessage({ type: "ushanga-books:ready" }, parentOrigin());
  }

  window.setTimeout(markReady, 1500);
}

export function storefrontAuthReady() {
  return readyPromise;
}

export function getStorefrontAccessToken() {
  return accessToken;
}

export function isUsingStorefrontAuth() {
  return Boolean(accessToken);
}

export function requestStorefrontLogin() {
  if (typeof window === "undefined") return false;
  if (window.parent === window) {
    window.location.assign("/auth?return_to=%2Fbooks%2F");
    return true;
  }
  window.parent.postMessage({ type: "ushanga-books:login" }, parentOrigin());
  return true;
}

export function requestStorefrontLogout() {
  if (typeof window === "undefined") return false;
  if (window.parent === window) {
    try { localStorage.removeItem("sb-qokwavhqqqzjbmyshhfo-auth-token"); } catch {}
    accessToken = null;
    return true;
  }
  window.parent.postMessage({ type: "ushanga-books:logout" }, parentOrigin());
  return true;
}
