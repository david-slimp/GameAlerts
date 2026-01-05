# PRD

## Product Summary

Game Alerts is a web-based alert and notification system for gamers who want a single place
to set multiple timers and reminders for cooldowns, daily tasks, raid events, and more.
Users can schedule alerts by exact date/time (today or future dates) or by duration
(minutes/hours), add a message, and receive a visual pop-up plus sound when the alert fires.

## Target Audience

- Gamers who track cooldowns, dailies, raid schedules, or time-based tasks
- Anyone who wants lightweight, multi-alert reminders in a browser

## Core Requirements

- Create multiple alerts (one-time or repeating)
- Alert types: exact date/time or duration
- Alert message text required
- Upcoming alerts dashboard, sorted by soonest first
- History list of fired alerts with timestamps
- Visual pop-up (sticky-note style) with audible alert and close button
- Works with relative paths for deep subdirectory hosting

## Tech Stack (Initial)

- Vite + TypeScript (dev server on port 8008)
- Plain HTML/CSS/TS (no framework for MVP)
- ESLint + Prettier
- Husky (git hooks)
- Git/GitHub (repo URL: https://github.com/david-slimp/GameAlerts.git)
- No Howler for now; use built-in audio APIs

## Non-Goals (for MVP)

- Accounts/authentication
- Cross-device syncing
- Mobile native notifications

## Release and Versioning

- Initial app version: 0.0.1
- CHANGELOG uses YYYY-MM-DD date format
