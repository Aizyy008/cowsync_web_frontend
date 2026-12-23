/**
 * Website pause switch (Admin → Settings → Website). While paused, the public site shows the launching page;
 * /admin, /login, /forgot-password and the legal pages (privacy, terms, security, delete account) stay reachable. Shared by middleware (edge), the status route and the proxy.
 */
export const SITE_STATUS_TAG = "site-status";

/** The internal page "/" is rewritten to while paused. */
export const LAUNCH_PATH = "/launching";

/** Paths that keep working while paused (besides /api, /_next and files, which middleware never sees). Tested on the path without /ur. */
// export const OPEN_WHILE_PAUSED = /^\/(admin|login|forgot-password)(\/|$)/;
// The legal pages stay open too: app stores and users need the privacy policy and the account deletion page at all
// times, even before launch.
export const OPEN_WHILE_PAUSED = /^\/(admin|login|forgot-password|privacy|terms|security|delete-account)(\/|$)/;
