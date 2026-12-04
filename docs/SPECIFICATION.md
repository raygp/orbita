# Órbita — Technical Specification

**Product:** Órbita  
**Tagline:** Your Digital Space  
**Type:** Chromium / Brave browser extension  
**Version:** 0.1.0  
**Status:** Initial specification

---

## 1. Overview

Órbita is a lightweight and customizable new tab extension for Chromium-based browsers.

Its purpose is to provide a visually organized and personalized bookmark dashboard, inspired by Vivaldi's Speed Dial.

The interface should combine bookmark navigation, web search and advanced visual customization in a minimal, space-inspired environment.

## 2. Product objectives

- Replace the browser's default new tab page.
- Display bookmarks as visual tiles.
- Organize bookmarks through their original folder hierarchy.
- Provide advanced interface customization.
- Support local configuration backups.
- Maintain low resource consumption.
- Preserve user privacy.

## 3. Target environment

- Primary browser: Brave.
- Compatibility target: Chromium-based browsers supporting Manifest V3.
- Operating system: Linux initially.
- Interface language: Portuguese initially, with potential internationalization.

## 4. Interface structure

The main page must follow this visual hierarchy:

1. Brand identity.
2. Bookmark categories, centered horizontally near the top.
3. Search field immediately below categories.
4. Bookmark grid in the main area.
5. Remaining space kept visually uncluttered.

### 4.1 Visual identity

- Dark appearance.
- Purple and black as primary colors.
- Space-inspired wallpaper.
- Minimal and restrained visual effects.
- Clean typography.
- Consistent spacing and alignment.

### 4.2 Bookmark tiles

Each bookmark tile should support:

- Automatically obtained website icon.
- Bookmark title.
- Website navigation.
- Consistent dimensions.
- Configurable grid spacing.

### 4.3 Responsive grid

- Horizontally centered.
- Adjustable number of columns.
- Configurable tile dimensions.
- Configurable horizontal and vertical spacing.
- Configurable vertical position.

## 5. Bookmark organization

The browser bookmark tree is the source of truth.

### 5.1 Categories

- Every bookmark folder must become a category.
- All bookmark folders must be considered, not only the bookmark bar.
- Nested folders must preserve their hierarchy.
- Subcategories must remain accessible.
- A general category named "All" must display all bookmarks.

### 5.2 Bookmark management

Órbita is read-only regarding browser bookmarks.

The extension must not:

- Create bookmarks.
- Delete bookmarks.
- Rename bookmarks.
- Move bookmarks.
- Modify bookmark folder structure.

These operations remain under the browser's native bookmark manager.

### 5.3 Synchronization

The extension should reflect changes made to browser bookmarks without requiring manual reconstruction of the interface.

## 6. Search

Provide a search field below the categories.

The search feature should support:

- Web searches.
- Configurable search engine.
- A default search engine.
- Keyboard navigation and submission.

The default search provider remains to be decided.

## 7. Advanced customization

Provide a settings interface with the following options:

### Layout

- Number of columns.
- Tile width and height.
- Icon size.
- Horizontal spacing.
- Vertical spacing.
- Grid vertical position.
- Category spacing.

### Appearance

- Background color.
- Primary and secondary colors.
- Text colors.
- Transparency