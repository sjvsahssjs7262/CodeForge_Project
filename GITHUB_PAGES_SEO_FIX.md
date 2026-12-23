# CODEFORGE — GitHub Pages and Google indexing repair

Target deployment:

- Site: https://sjvsahssjs7262.github.io/CodeForge_Project/
- Repository: sjvsahssjs7262/CodeForge_Project

## Repairs included

1. Made the production base path and canonical site URL deterministic for this GitHub Pages project, while allowing GitHub Actions to override them.
2. Corrected `robots.txt` rules so disallow paths include `/CodeForge_Project`. Robots rules are host-root paths and are not automatically prefixed by Next.js.
3. Kept the workspace crawlable so Google can see its `noindex` metadata, and kept the private/legacy routes out of crawl paths.
4. Expanded the sitemap to include the public informational pages and all generated learning pages. All sitemap URLs use the complete project-site URL and trailing slashes.
5. Bumped the service-worker cache namespace so visitors' browsers discard the previous CODEFORGE cache during activation.
6. Added a post-build static-export verifier. It fails the deployment if required SEO files are missing, sitemap URLs point outside the configured site, robots paths omit the repository prefix, or HTML/CSS references static assets that are absent or outside the configured base path.
7. Hardened the GitHub Actions workflow to verify that GitHub Pages reports the expected repository path and URL before building/deploying. Deployments are queued rather than cancelling an in-progress publish.

## Deployment

Upload/commit the contents of this repaired project to the `main` branch of `sjvsahssjs7262/CodeForge_Project`. GitHub Actions will type-check, build, verify the static export, and deploy only if all checks pass.

After the deployment succeeds, inspect these exact URLs:

- https://sjvsahssjs7262.github.io/CodeForge_Project/robots.txt
- https://sjvsahssjs7262.github.io/CodeForge_Project/sitemap.xml

Then use Google Search Console to resubmit the sitemap and request indexing for the homepage. Google may take time to recrawl; a successful deployment does not guarantee immediate indexing.

## Validation limitation

The source archive was repaired and the workflow/configuration syntax was checked locally. A full Next.js build could not be run in this environment because the npm registry was unreachable (DNS `EAI_AGAIN`). The GitHub Actions workflow will perform the authoritative dependency install, type-check, production build, and export verification when pushed.
