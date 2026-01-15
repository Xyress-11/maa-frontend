export function shortenCode(code, options = {}) {
  const { prefixMax = 6, head = 4, tail = 4 } = options;
  if (code === null || code === undefined) return '-';
  const s = String(code).trim();
  if (!s) return '-';

  // If there's a prefix like "TOOL-" or "JOB-", keep it.
  const dashIdx = s.indexOf('-');
  const hasPrefix = dashIdx > 0 && dashIdx <= prefixMax;

  if (hasPrefix) {
    const prefix = s.slice(0, dashIdx + 1); // include '-'
    const rest = s.slice(dashIdx + 1);
    if (rest.length <= head + tail + 1) return s;
    return `${prefix}${rest.slice(0, head)}…${rest.slice(-tail)}`;
  }

  if (s.length <= head + tail + 1) return s;
  return `${s.slice(0, head)}…${s.slice(-tail)}`;
}


