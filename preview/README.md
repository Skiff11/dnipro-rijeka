# Дніпро — Рієка · Design preview
This folder contains a visual prototype. The current production website remains at the repository root.
Preview URL: https://skiff11.github.io/dnipro-rijeka/preview/
Base production site: https://skiff11.github.io/dnipro-rijeka/
Backup branch: backup-before-reference-ui-prototype-2026-11-29
The preview reuses existing assets in ../assets/images and ../assets/iphone-polish.css.
The preview includes a robots noindex directive and is intentionally absent from the production sitemap.
To roll back, remove /preview/ (no production files were replaced).
## Latest Facebook group post (preview)

The social panel is implemented in `social-panel.js` and `social-panel.css`.
`social-data.json` contains the public *cached* post. Never put third-party
API keys in this JSON or in JavaScript.

- The repository workflow `.github/workflows/social-sync.yml` runs every 6 hours
  and can also be run manually under GitHub Actions.
- YouTube uses its public feed. Facebook public GROUP posts use a third-party
  provider (SocialCrawl), because the official Meta Groups API was removed.
- To activate Facebook: get an API key at https://www.socialcrawl.dev/ and
  create repository **Actions secret** `SOCIALCRAWL_API_KEY` under
  Settings -> Secrets and variables -> Actions -> New repository secret.
- If the Facebook share link does not resolve, add an Actions **variable**
  `FACEBOOK_GROUP_URL` with the canonical public group URL
  `https://www.facebook.com/groups/<group-id>/`, not the share/g alias.
  The group already linked on the site is `https://www.facebook.com/share/g/1DWaWAJCNk/`.
- Trigger Actions -> Refresh preview social cards -> Run workflow to populate the
  first real post. Check the workflow logs for failures.
- This third-party API consumes credits (currently one credit per group feed page)
  and may stop working if Facebook restricts access. No personal Facebook login
  or Facebook cookies are required. Do not store or display private group content.
- If no key is configured, no post is made up. The social card offers a direct
  link to the group. Previous verified posts remain during transient errors,
  but should not be described as fresh.
- Source: https://www.socialcrawl.dev/docs/facebook

The production site at the repository root remains unchanged.
