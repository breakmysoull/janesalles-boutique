import { useEffect } from "react";

type MetaOptions = {
  title?: string;
  description?: string;
  image?: string;
  url?: string; // can be absolute or path ("/...")
  robots?: string;
  type?: string; // e.g. "website", "product", "article"
  twitterCard?: string; // e.g. "summary", "summary_large_image"
};

function setMeta(name: string, content: string) {
  if (!content) return;
  let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setOg(property: string, content: string) {
  if (!content) return;
  let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("property", property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel: string, href: string) {
  if (!href) return;
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function toAbsoluteUrl(u?: string) {
  if (!u) return "";
  try {
    // If it's already absolute, return as is
    if (/^https?:\/\//i.test(u)) return u;
    // Otherwise, build from current origin
    const origin = window.location.origin;
    if (u.startsWith("/")) return `${origin}${u}`;
    // Treat as relative path
    const base = window.location.pathname.replace(/[^/]+$/, "");
    return new URL(u, `${origin}${base}`).toString();
  } catch {
    return u;
  }
}

export function useDocumentMeta({ title, description, image, url, robots, type, twitterCard }: MetaOptions) {
  useEffect(() => {
    if (title) document.title = title;

    if (description) {
      setMeta("description", description);
      setOg("og:description", description);
      setMeta("twitter:description", description);
    }

    if (title) {
      setOg("og:title", title);
      setMeta("twitter:title", title);
    }

    if (image) {
      setOg("og:image", image);
      setMeta("twitter:image", image);
    }

    if (url) {
      const abs = toAbsoluteUrl(url);
      setOg("og:url", abs);
      setLink("canonical", abs);
    }

    if (robots) {
      setMeta("robots", robots);
    }

    if (type) {
      setOg("og:type", type);
    }

    if (twitterCard) {
      setMeta("twitter:card", twitterCard);
    }
  }, [title, description, image, url, robots, type, twitterCard]);
}
