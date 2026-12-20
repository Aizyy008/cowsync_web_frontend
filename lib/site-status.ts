/**
 * Website pause switch (Admin → Settings → Website). While paused, the public site shows the launching page;
 * /admin, /login and /forgot-password stay reachable. Shared by middleware (edge), the status route and the proxy.
 */
export const SITE_STATUS_TAG = "site-status";

/** The internal page "/" is rewritten to while paused. */
export const LAUNCH_PATH = "/launching";

/** Paths that keep working while paused (besides /api, /_next and files, which middleware never sees). Tested on the path without /ur. */
export const OPEN_WHILE_PAUSED = /^\/(admin|login|forgot-password)(\/|$)/;
