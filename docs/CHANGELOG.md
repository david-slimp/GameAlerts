# Changelog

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
### Fixed
- Updated docs/TODO.md with confirmed project requirements and next steps
- Set CHANGELOG.md date to current date (YYYY-MM-DD date format)
### Known Issues
- npm install not run yet (dependencies not installed)
