# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- `parse` and `parseJalali` read AM/PM with the `a` / `A` token (`am`, `pm`, `a.m.`, `p.m.`, `ق.ظ.`, `ب.ظ.`) and apply it to `hh` / `h`: `parse("2023-03-21 02:30 PM", "YYYY-MM-DD hh:mm A")` gives 14:30. The output of `formatJalali("... hh:mm a")` now parses back.
- `parse` and `parseJalali` accept unpadded values for the one-letter tokens `M`, `D`, `H`, `h`, `m`, `s` (1 or 2 digits): `parseJalali("1402/1/5", "YYYY/M/D")` and `parseJalali("1402/10/5", "YYYY/M/D")` both work. Two-letter tokens still need exactly 2 digits (4 for `YYYY`).
- `parse` and `parseJalali` skip `[escaped text]` in the pattern.
- `formatJalali` supports `[escaped text]`, like dayjs `format()`: `"YYYY/MM/DD [at] HH:mm"` gives `"1402/01/01 at 14:30"`.

### Fixed

- Jalali day, month and year arithmetic and setters now keep milliseconds. For example, `addJalaliDays(0)` used to change `10:20:30.789` to `10:20:30.000`.
- `import DoDate from "@doolooper/dodate"` now works in native Node ES modules. It used to give an object, so users had to call `DoDate.default.now()`. The package has an `exports` map with an ES module entry point (`dist/index.mjs`, `dist/index.d.mts`); `require` is unchanged (`.default`), and `dist/*` deep imports still work.
- `fromDate` and `getDate` copy the `Date`. Changing the `Date` passed in, or the one returned, used to change the `DoDate` and leave its getters out of sync.
- `formatJalali` returns `"Invalid Date"` for an invalid value, like `format()`, instead of throwing.
- `formatJalali` reads the pattern in a single pass instead of one replace per token. Token output is unchanged.
- `setJalaliYear` and `setJalaliMonth` clamp the day to the target month, like `setYear` / `setMonth` and the Jalali `add*` methods. They used to roll over: `setJalaliYear(1404)` on 1403/12/30 gave 1405/01/01 (now 1404/12/29), and `setJalaliMonth(7)` on 1402/06/31 gave 1402/08/01 (now 1402/07/30). Months outside 1–12 still roll over into the next or previous year.
- `parse` and `parseJalali` return an invalid `DoDate` when the input does not fit the pattern. They used to read characters by position and could return a wrong date, for example `parse("19/05/02", "DD/MM/YYYY")` gave 2002-05-19.
- `parseJalali` with a 2-digit year (`YY`) could pick the wrong century in the first days of a Jalali year that starts one: just after Nowruz 1400, `"00/01/10"` parsed as 1300/01/10.

### Changed

- **Breaking:** requires Node.js 22 or later (`engines.node` is `>=22`). Node 20 reached end of life in April 2026. CI tests Node 22 and 24.
- **Breaking:** `weekOfYearJalali()` uses Saturday-to-Friday weeks, matching `dayOfWeekJalali()` (Saturday = 0) and the Iranian calendar. Week 1 is the week that contains 1 Farvardin, and week 2 starts on the first Saturday after it. It used to count 7-day blocks from 1 Farvardin, so weeks started on whatever weekday the year began with: 1402/01/05 (a Saturday) was in week 1, now week 2. The last week of a year is 53, or 54 in a leap year that starts on a Friday.
- The package now includes the MIT `LICENSE` file.
- README notes that DoDate registers three dayjs plugins on the shared dayjs instance.
- `package.json`: `repository.url` in the `git+https://` form npm expects (no more auto-correct warning on publish), plus `homepage`, `bugs` and more keywords.

### Development

- Releases are published from GitHub Actions when a `v*` tag is pushed (`.github/workflows/publish.yml`), using npm trusted publishing with provenance. `npm version` no longer pushes (`postversion` removed); the release steps are in `CONTRIBUTING.md`.
- Dependabot config: weekly grouped npm and GitHub Actions update PRs.
- CI also runs the tests in Asia/Tehran, America/Santiago and Pacific/Auckland, and checks coverage with c8 against minimums in `.c8rc.json`.
- Tests for every public method; coverage minimums are lines/statements 99%, branches 98%, functions 100%.

### Security

- Dev only: `overrides` force mocha's `glob` to `^14.0.6` and `minimatch` to `^11.0.8`, fixing three moderate advisories ([GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)). mocha 12.0.3 still asks for the unpatched `glob@^13` / `minimatch@^10`. The published package was not affected. The same override covers c8's `test-exclude`.

## [0.2.0] - 2026-12-02

### Fixed

- `fromJalali` and `parseJalali` return an invalid `DoDate` (instead of throwing) for a non-numeric year, month or day or a year outside -61…3177.
- `subDays`, `subMonths` and `subYears` now subtract; they used to add.
- `addJalaliMonths` and `subJalaliMonths` returned the wrong date when the result was in Esfand or crossed a year by 12 months or more (for example `1402/12/05` plus 12 months gave `1403/12/04`).
- Jalali month and year arithmetic now clamps the day to the target month (for example `1402/06/31` plus one month is `1402/07/30`, and `1403/12/30` plus one year is `1404/12/29`) instead of overflowing into the next month.
- `setDay(day)` now sets the day of the month; it used to set the weekday.
- `isAfter`, `isAfterOrEqual`, `isBefore`, `isBeforeOrEqual` and `isEqual` with `onlyDate = true` no longer reset the time of the compared values to midnight.
- `formatJalali`: `hh` / `h` print `12` at midnight and noon (midnight used to print `00`), and `a` marks 12:00–12:59 as `ب.ظ.` (PM).

### Changed

- **Breaking:** requires Node.js 20 or later (`engines.node` is `>=20`), because jalaali-js 2 does.
- **Breaking:** the build now targets ES2020 instead of ES5 (TypeScript 6 deprecates ES5 output). The package is still CommonJS.
- Dependencies now use caret ranges instead of exact versions: `dayjs` `^1.11.23`, `jalaali-js` `^2.0.1` (was 1.2.8).
- Dev dependencies updated and moved to caret ranges: eslint 10, `@eslint/js` 10 (now declared), typescript-eslint 8.74, mocha 12, chai 6.3, prettier 3.10, rimraf 6.1.4, eslint-config-prettier 10.1.9, eslint-plugin-prettier 5.5.7. TypeScript is on `~6.0.3` (typescript-eslint does not support TypeScript 6.1+ or 7 yet). `@types/jalaali-js` removed, since jalaali-js 2 ships its own types.
- ESLint config rewritten as a native flat config, dropping the `FlatCompat` / `@eslint/eslintrc` shim.
- `tsconfig.json`: `module` / `moduleResolution` moved from `CommonJS` / `node` to `Node20` / `Node16`, and dayjs is imported with default imports.
- CI moved from Travis to GitHub Actions (`.github/workflows/ci.yml`): lint, formatting check, tests and build on Node 20, 22 and 24 for every pull request and push to `main`.
- **Breaking:** `setMonth(month)` now takes a 1-based month (1 = January), matching `getMonth()`. It used to take a 0-based month.
- Comparisons without `onlyDate` all compare to the millisecond; `isAfter` used to compare to the second.
- Removed the unused dayjs `isSameOrBefore` and `isSameOrAfter` plugins.

### Docs

- Rewrote the README: quick start, API tables, `formatJalali` and parsing tokens, and development steps.
- Added `CHANGELOG.md` and `CONTRIBUTING.md`.

## [0.1.5] - 2025-12-17

### Changed

- Switched the project from yarn to npm (`package-lock.json` replaces `yarn.lock`; scripts use `npm run`).
- Moved ESLint to the flat config (`eslint.config.mjs`), replacing `.eslintrc`.

## [0.1.4] - 2025-12-17

### Changed

- Updated dependencies (dayjs 1.11.19, jalaali-js 1.2.8) and dev dependencies.

## [0.1.3] - 2023-10-25

### Changed

- Updated dependencies.

## [0.1.2] - 2021-06-05

### Fixed

- Type fixes.

### Changed

- Updated dependencies and line endings.

## [0.1.1] - 2021-04-22

### Fixed

- Default parse/format pattern.

### Docs

- Added JSDoc comments to methods and a README with the API list.

## [0.1.0] - 2021-03-31

- First release.

[Unreleased]: https://github.com/Doolooper/DoDate/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/Doolooper/DoDate/compare/3f9675b...v0.2.0
[0.1.5]: https://github.com/Doolooper/DoDate/compare/v0.1.4...3f9675b
[0.1.4]: https://github.com/Doolooper/DoDate/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/Doolooper/DoDate/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/Doolooper/DoDate/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/Doolooper/DoDate/compare/e0f2868...v0.1.1
[0.1.0]: https://github.com/Doolooper/DoDate/commit/e0f2868
