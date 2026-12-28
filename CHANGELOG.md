# Changelog

## 1.2.0

Adds the page that asks for permission before linking an account to Household, and a list in Settings to see and close those links. Requires TrailQuest API 1.2.0.

## 1.1.1

Updates the test-only `jsdom` dependency, whose HTML parser had a published denial-of-service advisory. The web itself does not change.

## 1.1.0

Settings includes an optional email to sign in with, the list of open sessions with a button to close them, and a way for the owner to set another account's password. Requires TrailQuest API 1.1.0.

## 1.0.0 — unreleased candidate

First independent web-image release: clear photographic passports, compact health/activity views, repaired modal/notice/share flows, optional demo, same-origin API proxy, non-root Nginx and generated version/license inventories.

Settings includes the Garmin personal-key link and setup instructions, with replacement collapsed when connected. Passport controls confirm leave/switch/resume, show inactive history and support no-active-adventure states.

Pushes to `main`/`master` automatically verify, build, scan and publish web images to GHCR, with `latest`/branch/commit tags and optional numbered releases. Pull requests verify without publication; the workflow summary includes a digest-pinned pull command.

The image scanner uses the runner's UID/GID and private cache home so cleanup does not fail on root-owned files. Offline wrapper regressions retain the vulnerability/secret gates and error handling. The web runtime pins the Alpine `libxslt` security patch `1.1.43-r4`.

One-time integration credentials now fall back to manual copy when the Clipboard API is unavailable, including explicitly configured LAN HTTP installations.

Settings now prepares a day-grouped Garmin JSON export by date range and all or selected datasets, with copy/download actions, sensitive-data confirmation and an explicit no-automatic-upload privacy notice.

Deploy with the paired 1.0 API/Compose contract. See [release notes](RELEASE_NOTES.md).
