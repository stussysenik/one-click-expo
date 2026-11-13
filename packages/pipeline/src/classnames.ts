/** Shared class-name vocabulary — used by the transformer (audit while rewriting)
 *  and the verifier (independent re-check of the output). One regex, one truth. */

export const KNOWN_UTILITY = /^(-?(p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y)(-\d+(\.\d+)?|-\[[^\]]+\])?|flex|inline-flex|grid|block|inline-block|hidden|inline|items-|justify-|content-|self-|place-|text-|font-|leading-|tracking-|bg-|border|rounded|shadow|w-|h-|min-w-|min-h-|max-w-|max-h-|top-|right-|bottom-|left-|inset-|z-|opacity-|transition|duration-|ease-|overflow-|relative|absolute|fixed|sticky|col-|row-|grow|shrink|truncate|whitespace-|uppercase|lowercase|capitalize|italic|underline|no-underline|decoration-|line-through|antialiased|sr-only|not-sr-only|(sm|md|lg|xl|2xl|dark|hover|focus|active|disabled|group-hover):|\[[^\]]+\])/;

export const TACHYONS_RE = /^(pa|ma|pl|pr|pt|pb|ph|pv|ml|mr|mt|mb|mh|mv)\d$/;
