# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog], and this project adheres to
[Semantic Versioning].

[Keep a Changelog]: https://keepachangelog.com/en/1.0.0/
[Semantic Versioning]: https://semver.org/spec/v2.0.0.html

## [Unreleased]

### Added

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [0.2.128] - 2026-12-03

### Fixed

- Fixed timing-sensitive Extended CSS test cases and made the case 29
  exception check detect an inactive filtering pipeline.
- Fixed the `$important` versus `$urlblock` testcase to identify whether
  filter activation or image blocking failed, and reduced redundant image
  requests while waiting.

## [0.2.127] - 2026-11-23

### Added

- Pages for end-to-end tests of the browser extension under `E2E/`: cosmetic
  rule targets, an AdSense-style ad block, a check of the `DNT` and
  `Sec-GPC` request headers, and a filter list with a `$document` exception.

## [0.2.126] - 2026-10-22

### Added

- `$stealth` rules test: checks canvas fingerprinting protection of the
  browser extension, its `$stealth=fingerprinting`, `$stealth`, `$document`
  and allowlist exceptions, and an exception cancelled by `$badfilter`.

## [0.2.125] - 2026-10-15

### Added

- Case 11 in the Content (HTML filtering) rules test: unbalanced
  plain-text `:contains()` argument is matched as-is.

## [0.2.124] - 2026-10-02

## [0.2.123] - 2026-09-03

## [0.2.122] - 2026-09-02

## [0.2.121] - 2026-09-02

## [0.2.120] - 2026-08-31

## [0.2.119] - 2026-08-31

## [0.2.118] - 2026-08-28

## [0.2.117] - 2026-08-28

## [0.2.116] - 2026-08-28

### Changed

- Migrated CI/CD from Bamboo to GitHub Actions.
<!-- The repo has no tags yet (the mirror brought none); the first release from
the new pipeline will create v0.2.116. Until a tag exists, link to the commit
log rather than a compare/tag URL that would 404. -->
[Unreleased]: https://github.com/AdGuardSoftwareLimited/ext-filters-tests/commits/master
