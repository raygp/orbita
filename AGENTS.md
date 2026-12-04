# AGENTS.md — Órbita

## Project identity

Órbita — Your Digital Space.

A lightweight, privacy-focused Chromium extension that replaces the new tab page with a customizable bookmark dashboard.

## Core principles

- Keep the project lightweight and maintainable.
- Use vanilla JavaScript, HTML and CSS.
- Use modern JavaScript with ES modules.
- Follow Manifest V3.
- Avoid unnecessary dependencies and frameworks.
- Do not introduce React, Vue or similar frameworks without explicit approval.
- Do not use remote services for core functionality.
- Do not add analytics, telemetry or tracking.
- Keep the interface functional offline.

## Architecture

- Keep modules separated by responsibility.
- Avoid monolithic JavaScript files.
- Separate application logic from presentation.
- Keep CSS organized by purpose.
- Prefer native browser APIs.
- Use asynchronous APIs appropriately.
- Handle errors and empty states.

## Bookmarks

- Browser bookmarks are the source of truth.
- Read the complete bookmark tree.
- Every bookmark folder must be represented as a category.
- Preserve nested folder hierarchy.
- Provide a general category that displays all bookmarks.
- The extension must not create, delete, rename or move browser bookmarks.
- Keep bookmark management inside Brave.

## Interface

- Center categories horizontally near the top.
- Place the search field below categories.
- Center bookmark tiles horizontally in the main area.
- Allow the bookmark grid position and number of columns to be customized.
- Preserve a dark, minimal, space-inspired visual identity.
- Avoid unnecessary animations and visual effects.
- Ensure responsive layouts.

## Customization

Provide advanced visual customization, including:

- Grid position.
- Number of columns.
- Tile dimensions.
- Icon dimensions.
- Horizontal and vertical spacing.
- Colors.
- Transparency and blur.
- Typography.
- Wallpaper and darkening overlay.

## Backup

Support two backup types:

1. JSON configuration backup.
2. Complete backup containing configuration and local extension resources.

The complete backup should use an optimized ZIP archive.

Do not claim that extension backups include the browser profile or browser bookmarks.

Validate imported files before restoring settings.

## Privacy and permissions

- Request only permissions required by implemented features.
- Do not transmit bookmark data externally.
- Do not introduce remote dependencies.
- Store configuration locally.

## Development workflow

Before implementing a feature:

1. Inspect the existing project structure.
2. Read the project specification.
3. Check whether the feature already exists.
4. Explain significant architectural changes before making them.
5. Implement in small, testable stages.
6. Test the result and report what was actually verified.

Do not silently change confirmed project requirements.

## Code quality

- Use descriptive names.
- Avoid duplicated logic.
- Prefer small, focused functions.
- Comment only when comments add useful context.
- Handle unexpected browser API responses.
- Keep compatibility with Brave and Chromium in mind.

## Communication

When reporting progress:

- Distinguish implemented features from planned features.
- Report tests that actually ran.
- Identify known limitations.
- Do not claim successful execution without verification.