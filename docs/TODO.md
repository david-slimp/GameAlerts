Game Alerts project startup checklist

DONE: Collected project requirements (scope, MVP, stack, notification needs, deploy path).
DONE: Reviewed existing docs and drafts/Code_Steps.md for workflow guidance.

Next: Update docs and scaffolding
DONE: Update docs/README.md, docs/PRD.md, docs/MVP.md with confirmed scope and MVP.
DONE: Add the "update CHANGELOG.md after every change" reminder in two key docs.
DONE: Update docs/CHANGELOG.md after each change batch.
DONE: Keep using drafts/Code_Steps.md for workflow conventions.

Project metadata and URLs
- GitHub URL: TBD (document once created).
- Production URL (end user): https://rock808.com/games/GameAlerts/
- Deploy path (rsync): domains/rock808.com/public_html/games/GameAlerts/
- Verify where GitHub URL and production URL are documented once docs are updated.

Tooling and build
DONE: Add Vite (port 8008), TypeScript, ESLint, Prettier, Husky configs. Initial app version: 0.0.1.
DONE: Ensure Vite uses relative base paths.
DONE: Prettier ignores CHANGELOG.md.
DONE: Keep .gitignore intact (add only).
TODO: Run npm install to fetch dependencies.

Deployment
DONE: .env variables: DEPLOY_USER, DEPLOY_SERVER, DEPLOY_PATH.
DONE: src/scripts/deploy.sh calls npm build and uses npm scripts (deploy:prod).
DONE: public/meta.txt will end up next to index.html in dist/ (Vite public/ copy).

Licensing
DONE: Use MIT license. Renamed LICENSE-MIT.txt to LICENSE.txt and removed other license files.

Process reminders
DONE: For multi-step tasks, track progress here and mark done as "DONE:" plus update CHANGELOG.md.
DONE: Ensure CHANGELOG.md uses YYYY-MM-DD and has current date for 0.0.1.
