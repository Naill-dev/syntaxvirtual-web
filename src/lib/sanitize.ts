import DOMPurify from 'dompurify';

/**
 * Sanitizes input text to prevent XSS attacks.
 * Strips all HTML tags by default.
 */
export const sanitizeInput = (html: string): string => {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [], // Strip all HTML tags
    ALLOWED_ATTR: []  // Strip all attributes
  });
};

/** Article HTML: keeps formatting and YouTube/Vimeo embeds, removes scripts and other frames. */
export const sanitizeArticle = (html: string): string => {
  const box = document.createElement('div');
  box.innerHTML = DOMPurify.sanitize(html || '', { ADD_TAGS: ['iframe'], ADD_ATTR: ['allowfullscreen', 'frameborder'] });
  box.querySelectorAll('iframe').forEach((f) => {
    if (!/^https:\/\/(www\.youtube(-nocookie)?\.com\/embed|player\.vimeo\.com\/video)\//.test(f.getAttribute('src') || '')) f.remove();
  });
  return box.innerHTML;
};
