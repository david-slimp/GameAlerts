Game Alerts project startup checklist

DONE: Collected project requirements (scope, MVP, stack, notification needs, deploy path).
DONE: Reviewed existing docs and drafts/Code_Steps.md for workflow guidance.

Next: Update docs and scaffolding
DONE: Update docs/README.md, docs/PRD.md, docs/MVP.md with confirmed scope and MVP.
DONE: Add the "update CHANGELOG.md after every change" reminder in two key docs.
DONE: Update docs/CHANGELOG.md after each change batch.
DONE: Keep using drafts/Code_Steps.md for workflow conventions.

Project metadata and URLs

- GitHub URL: https://github.com/david-slimp/GameAlerts.git
- Production URL (end user): https://rock808.com/games/GameAlerts/
- Deploy path (rsync): domains/rock808.com/public_html/games/GameAlerts/
  DONE: Verify where GitHub URL and production URL are documented once docs are updated.

Tooling and build
DONE: Add Vite (port 8008), TypeScript, ESLint, Prettier, Husky configs. Initial app version: 0.0.1.
DONE: Ensure Vite uses relative base paths.
DONE: Prettier ignores CHANGELOG.md.
DONE: Keep .gitignore intact (add only).
DONE: Run npm install to fetch dependencies.

Deployment
DONE: .env variables: DEPLOY_USER, DEPLOY_SERVER, DEPLOY_PATH.
DONE: src/scripts/deploy.sh calls npm build and uses npm scripts (deploy:prod).
DONE: public/meta.txt will end up next to index.html in dist/ (Vite public/ copy).

Licensing
DONE: Use MIT license. Renamed LICENSE-MIT.txt to LICENSE.txt and removed other license files.

Process reminders
DONE: For multi-step tasks, track progress here and mark done as "DONE:" plus update CHANGELOG.md.
DONE: Ensure CHANGELOG.md uses YYYY-MM-DD and has current date for 0.0.1.

Alert UX
DONE: Added desktop notification permission prompt and system notifications (with in-app toasts).
DONE: Updated alert sound to a 2-second rotary-style ring.
DONE: Persist alerts/history to localStorage and reload on return.
DONE: Mark missed alerts in history with acknowledge button.
DONE: Added left sidebar with hover "About" panel and clear-toasts button.
DONE: Added edit/delete controls for upcoming alerts.
DONE: Swapped alert sound to a 2-second air raid siren.
DONE: Added volume slider and default date/time for new alerts.
DONE: Adjusted sidebar title sizing and placeholder copy.
DONE: Added "Now" button for quick date/time set.
DONE: Reduced sidebar padding and top page spacing.
DONE: Added history clear button and per-item delete controls.
DONE: Highlighted new history entries and acknowledge on toast close.
DONE: Added Ack button per history alert and delete-type action.
DONE: Set Upcoming and History into side-by-side columns.
DONE: Switched UI to dark mode while keeping history colors.
DONE: Volume label reflects mute/percentage and notification toggle works.
DONE: Renamed Clear Popups and moved it to History header.
DONE: Darkened history highlight colors and tightened title section spacing.
DONE: Darkened history colors further and matched history action buttons.
DONE: Added sound selector buttons (A/B/C) with siren/phone/chime.
DONE: Aligned sound selector with Play sound and tightened volume/notification layout.
DONE: Centered notification status and further reduced sound/volume spacing.
DONE: Added sound labels to upcoming/history alerts and reduced slider margins.
DONE: Tightened slider spacing and moved sound buttons into Play sound row.
DONE: Updated chime sound pattern to low/high/mid sequence.
DONE: Reduced volume slider padding to 5px above/below.
DONE: Removed internal slider label spacing for tighter layout.
DONE: Removed all vertical spacing around the volume slider.
DONE: Smoothed chime fade-in/out to avoid audio clicks.
DONE: Extended chime release to avoid end click.
DONE: Added master fade-out for chime to remove final click.
DONE: Volume slider now controls all alert playback volume.
DONE: Reduced line spacing for upcoming/history alerts and toast notes.
DONE: Reduced padding inside alert cards and toast notes.
DONE: Documented GitHub repo URL in docs and package.json.
DONE: Added radio toggle for exact time vs countdown scheduling.
