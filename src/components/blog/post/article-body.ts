/**
 * Reading typography for the CMS article body on brand v2, applied from the wrapper.
 *
 * The blocks come from `kadesh/utils/renderes.tsx` (shared with kadesh-landing, so it is not
 * touched here) with v1 colors and `dark:` variants. `dark:` compiles to `.dark .class`, which
 * outranks a descendant selector from the wrapper, so the colors that the renderer also sets carry
 * `!`. Sizes and spacing win by specificity alone. Links, quotes and code use Keystone's default
 * renderers, which have no classes.
 */
export const ARTICLE_BODY_CLASS = [
  // Body: Inter 18px / 1.7.
  'text-[1.125rem] leading-[1.7] text-k-ink-body',
  '[&_p]:mb-[1.1em] [&_p]:leading-[1.7] [&_p]:text-k-ink-body!',
  // Lists.
  '[&_ul]:mb-[1.1em] [&_ol]:mb-[1.1em] [&_ul]:ml-6 [&_ol]:ml-6 [&_li]:pl-1 [&_li]:leading-[1.7] [&_li]:text-k-ink-body! [&_li]:marker:text-k-ink-muted',
  // Headings: Inter Tight, tight tracking, more air above than below.
  '[&_:is(h1,h2,h3,h4,h5,h6)]:font-k-display [&_:is(h1,h2,h3,h4,h5,h6)]:font-bold [&_:is(h1,h2,h3,h4,h5,h6)]:text-balance [&_:is(h1,h2,h3,h4,h5,h6)]:text-k-ink!',
  '[&_:is(h1,h2)]:mb-[0.55em] [&_:is(h1,h2)]:mt-[1.8em] [&_:is(h1,h2)]:text-[clamp(1.55rem,2.6vw,1.95rem)] [&_:is(h1,h2)]:leading-[1.12] [&_:is(h1,h2)]:tracking-[-0.028em]',
  '[&_h3]:mb-[0.5em] [&_h3]:mt-[1.6em] [&_h3]:text-[1.35rem] [&_h3]:leading-[1.2] [&_h3]:tracking-[-0.02em]',
  '[&_:is(h4,h5,h6)]:mb-[0.4em] [&_:is(h4,h5,h6)]:mt-[1.4em] [&_:is(h4,h5,h6)]:text-[1.125rem] [&_:is(h4,h5,h6)]:tracking-[-0.01em]',
  '[&_strong]:font-semibold [&_strong]:text-k-ink',
  // Links: small accent text uses accent-strong (AA in both themes), always underlined.
  '[&_a]:font-medium [&_a]:text-k-accent-strong [&_a]:underline [&_a]:decoration-[1.5px] [&_a]:underline-offset-[0.2em] [&_a:hover]:decoration-[2.5px]',
  // Quote: a tile, not a one-sided stripe.
  '[&_blockquote]:my-[1.4em] [&_blockquote]:rounded-[1.25rem] [&_blockquote]:bg-k-tile [&_blockquote]:px-6 [&_blockquote]:py-5 [&_blockquote]:font-k-display [&_blockquote]:text-[1.2rem] [&_blockquote]:leading-[1.5] [&_blockquote]:tracking-[-0.01em] [&_blockquote_p]:text-k-ink!',
  // Code.
  '[&_code]:rounded-md [&_code]:bg-k-tile [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-k-mono [&_code]:text-[0.86em] [&_code]:text-k-ink',
  '[&_pre]:my-[1.4em] [&_pre]:overflow-x-auto [&_pre]:rounded-[1.25rem] [&_pre]:bg-k-stage [&_pre]:p-5 [&_pre]:text-[0.9rem] [&_pre]:leading-[1.6] [&_pre]:text-[#f4f2ef] [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:[color:inherit] [&_pre_code]:[font-size:inherit]',
  // Media and dividers.
  '[&_img]:my-[1.4em] [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-k-card',
  '[&_hr]:my-[2em] [&_hr]:border-k-line!',
].join(' ');
