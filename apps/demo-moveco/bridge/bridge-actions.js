// Actions module for the action bridge.
// agent-manifest.json loads this module through "actions.module". It registers the
// site's own website_* actions into the bridge registry so the bridge page loads a valid
// actions module and can answer a caller's catalog request.
//
// The actions keep their "local-only" availability (set in the site's site-actions.js),
// so the bridge does NOT expose them to remote callers — live availability and bookings
// stay on the site's own page, as the skill's hosting rules require. Other agent sites
// that load this bridge get no website_* tools; their assistant points to this site's page.
//
// Do not edit generated copies in apps/*/bridge/. Change this template and rebuild with
// scripts/build_network.mjs.
export { registerActions } from "../site-actions.js";
