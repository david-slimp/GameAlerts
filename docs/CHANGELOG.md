# Changelog

## [0.0.2] - 2026-01-04
### Added
- Desktop notifications with enable/disable toggle and status display
- LocalStorage persistence for alerts/history plus missed tracking
- Left sidebar with app title/version and hover "About" panel
- Alert form enhancements: schedule mode radio, Now button, volume slider, sound selector (A/B/C)
- Upcoming alert edit/delete controls; history Ack, delete, delete type, and clear buttons
- Visual popups and Clear Popups control in History header
- Dynamic app version display from package.json
- GitHub repository URL documented in docs and package metadata
### Changed
- Default date/time now prefilled and re-applied after save
- Two-column Upcoming/History layout with tighter card and toast spacing
- Dark mode palette with tighter sidebar spacing and history highlight tweaks
- Alert audio set to siren by default with phone/chime options; chime smoothed
- Sound labels now shown on upcoming and history alerts
- Volume slider now controls playback volume in real time
- Formatted files with Prettier
### Fixed
- Missed alert acknowledgements target unique history entries
- Updated app version to 0.0.2 in package metadata

## [0.0.1] - 2026-01-04
### Initial Release
### Added
- Default .gitignore (NOTE: Do not delete or replace the initial .gitignore, only add to it)
- MIT license selected (LICENSE.txt)
- Default README.md
- Expanded docs/README.md, docs/PRD.md, and docs/MVP.md with Game Alerts requirements
- Added Vite + TypeScript scaffold (index.html, src/main.ts, src/style.css)
- Added tooling configs for ESLint, Prettier, and Husky
- Added package.json scripts for dev/build/lint/format/deploy
- Added .env.example with deployment placeholders
- Updated docs/TODO.md to reflect completed setup items and next steps
### Changed
- CHANGELOG.md should always use YYYY-MM-DD date format
- Updated deploy script to run npm build and point to GameAlerts URL
- Refreshed public/meta.txt description and modified date
- Renamed MIT license file to LICENSE.txt and removed other license files
- Switched local script path in index.html to a relative path
- Refined ESLint config parser options for TypeScript modules
- Improved empty-state messaging for upcoming/history lists
- Restored Husky setup and pre-commit hooks
### Fixed
- Updated docs/TODO.md with confirmed project requirements and next steps
- Set CHANGELOG.md date to current date (YYYY-MM-DD date format)
### Known Issues
- npm install not run yet (dependencies not installed)
