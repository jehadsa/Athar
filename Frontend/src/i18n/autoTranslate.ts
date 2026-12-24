import {EXACT_AR_TO_EN, PHRASE_REPLACEMENTS, REGEX_REPLACEMENTS} from './dictionary';

const ARABIC_CHAR_RE = /[\u0600-\u06FF]/;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH', 'CODE', 'PRE']);
const TRANSLATABLE_ATTRS = ['placeholder', 'aria-label', 'title', 'alt'] as const;

const originalTextMap = new WeakMap<Text, string>();
const translatedTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, Partial<Record<string, string>>>();
const translatedAttrMap = new WeakMap<Element, Partial<Record<string, string>>>();

let observer: MutationObserver | null = null;
let isMutating = false;

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function translateArToEn(raw: string): string {
  if (!ARABIC_CHAR_RE.test(raw)) return raw;

  const leading = raw.match(/^\s*/)?.[0] ?? '';
  const trailing = raw.match(/\s*$/)?.[0] ?? '';
  const trimmed = normalizeWhitespace(raw);
  if (!trimmed) return raw;

  // 1. Exact dictionary match
  const exact = EXACT_AR_TO_EN[trimmed];
  if (exact !== undefined) {
    return `${leading}${exact}${trailing}`;
  }

  // 2. Check exact match stripping trailing punctuation (: or .)
  const punctMatch = trimmed.match(/^(.+?)([:.،؟!]+)$/);
  if (punctMatch) {
    const baseExact = EXACT_AR_TO_EN[punctMatch[1].trim()];
    if (baseExact !== undefined) {
      const enPunct = punctMatch[2].replace(/،/g, ',').replace(/؟/g, '?');
      return `${leading}${baseExact}${enPunct}${trailing}`;
    }
  }

  // 3. Apply ordered regex & phrase replacements
  let next = trimmed;
  for (const [re, replacement] of REGEX_REPLACEMENTS) {
    next = next.replace(re, replacement as string);
  }
  if (ARABIC_CHAR_RE.test(next)) {
    for (const [ar, en] of PHRASE_REPLACEMENTS) {
      if (next.includes(ar)) {
        next = next.split(ar).join(en);
      }
    }
  }

  // Normalize Arabic comma/question mark if translated
  if (next !== trimmed) {
    next = next
      .replace(/،/g, ', ')
      .replace(/؛/g, '; ')
      .replace(/؟/g, '?')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([,.:;!?])/g, '$1')
      .trim();
    return `${leading}${next}${trailing}`;
  }

  return raw;
}

function shouldSkipElement(el: Element | null): boolean {
  let cur: Element | null = el;
  while (cur) {
    if (SKIP_TAGS.has(cur.tagName)) return true;
    if (cur.getAttribute('data-no-translate') === 'true') return true;
    cur = cur.parentElement;
  }
  return false;
}

function translateTextNode(node: Text) {
  const parent = node.parentElement;
  if (!parent || shouldSkipElement(parent)) return;

  const current = node.data;
  if (!current || !current.trim()) return;

  // If React updated this node with fresh Arabic text, update stored original
  const lastTranslated = translatedTextMap.get(node);
  if (lastTranslated !== current && ARABIC_CHAR_RE.test(current)) {
    originalTextMap.set(node, current);
  }

  const source = originalTextMap.get(node) ?? current;
  if (!ARABIC_CHAR_RE.test(source)) return;

  const target = translateArToEn(source);
  if (target !== current) {
    translatedTextMap.set(node, target);
    node.data = target;
  }
}

function restoreTextNode(node: Text) {
  const original = originalTextMap.get(node);
  const lastTranslated = translatedTextMap.get(node);
  if (original !== undefined && lastTranslated !== undefined && node.data === lastTranslated) {
    node.data = original;
  }
  translatedTextMap.delete(node);
}

function translateElementAttrs(el: Element) {
  if (SKIP_TAGS.has(el.tagName) || el.getAttribute('data-no-translate') === 'true') return;

  let origStore = originalAttrMap.get(el);
  let transStore = translatedAttrMap.get(el);

  for (const attr of TRANSLATABLE_ATTRS) {
    const val = el.getAttribute(attr);
    if (!val) continue;

    if (transStore?.[attr] !== val && ARABIC_CHAR_RE.test(val)) {
      if (!origStore) {
        origStore = {};
        originalAttrMap.set(el, origStore);
      }
      origStore[attr] = val;
    }

    const source = origStore?.[attr] ?? val;
    if (!ARABIC_CHAR_RE.test(source)) continue;

    const target = translateArToEn(source);
    if (target !== val) {
      if (!transStore) {
        transStore = {};
        translatedAttrMap.set(el, transStore);
      }
      transStore[attr] = target;
      el.setAttribute(attr, target);
    }
  }
}

function restoreElementAttrs(el: Element) {
  const origStore = originalAttrMap.get(el);
  const transStore = translatedAttrMap.get(el);
  if (!origStore || !transStore) return;

  for (const attr of TRANSLATABLE_ATTRS) {
    const orig = origStore[attr];
    const lastTrans = transStore[attr];
    if (orig !== undefined && lastTrans !== undefined && el.getAttribute(attr) === lastTrans) {
      el.setAttribute(attr, orig);
    }
    delete transStore[attr];
  }
}

function walkSubtree(root: Node, mode: 'en' | 'ar') {
  if (root.nodeType === Node.TEXT_NODE) {
    if (mode === 'en') translateTextNode(root as Text);
    else restoreTextNode(root as Text);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;

  const docRoot = root.nodeType === Node.DOCUMENT_NODE ? (root as Document).body : (root as Element);
  if (!docRoot) return;

  if (mode === 'en') translateElementAttrs(docRoot);
  else restoreElementAttrs(docRoot);

  const walker = document.createTreeWalker(
    docRoot,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
  );
  let node = walker.nextNode();
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (mode === 'en') translateTextNode(node as Text);
      else restoreTextNode(node as Text);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      if (mode === 'en') translateElementAttrs(node as Element);
      else restoreElementAttrs(node as Element);
    }
    node = walker.nextNode();
  }
}

export function disconnectDomTranslation() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
}

export function applyDomTranslation(lang: 'ar' | 'en') {
  disconnectDomTranslation();
  if (typeof document === 'undefined' || !document.body) return;

  isMutating = true;
  try {
    walkSubtree(document.body, lang);
  } finally {
    isMutating = false;
  }

  if (lang === 'en') {
    document.title = 'Athar | Trusted Collaborative Medical Giving Platform';
    observer = new MutationObserver((mutations) => {
      if (isMutating) return;
      isMutating = true;
      try {
        for (const m of mutations) {
          if (m.type === 'characterData') {
            translateTextNode(m.target as Text);
          } else if (m.type === 'attributes' && m.target.nodeType === Node.ELEMENT_NODE) {
            translateElementAttrs(m.target as Element);
          } else if (m.type === 'childList') {
            m.addedNodes.forEach((added) => walkSubtree(added, 'en'));
          }
        }
      } finally {
        isMutating = false;
      }
    });

    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'aria-label', 'title', 'alt'],
    });
  } else {
    document.title = 'أثر | منصة العطاء الصحي الموثق';
  }
}
