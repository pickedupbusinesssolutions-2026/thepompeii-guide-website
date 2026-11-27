/**
 * Private mode: until the site is launched, visitors see a "coming soon" page and nothing is indexed.
 * Logged-in staff still see and edit the whole site.
 * Launch by setting SITE_PUBLIC=true in the hosting environment (then redeploy).
 */
export function isSitePublic() {
  return process.env.SITE_PUBLIC === "true";
}
