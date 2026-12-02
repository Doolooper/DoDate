# Contributing

Thanks for helping with DoDate.

## Setup

DoDate uses npm (there is a `package-lock.json`; please don't add a `yarn.lock`). Use Node.js 22 or later, the same as the package needs.

```shell
npm install
```

## Project layout

| Path                 | What it holds                                                |
| -------------------- | ------------------------------------------------------------ |
| `src/index.ts`       | The `DoDate` class (default export)                          |
| `src/utils.ts`       | Persian month and weekday names, zero-padding helper         |
| `test/index.test.ts` | Mocha + Chai tests                                           |
| `dist/`              | Build output (git-ignored, the only folder published to npm) |

## Before you open a pull request

```shell
npm test
npm run lint
npm run format
```

GitHub Actions runs these checks on Node 22 and 24 for every pull request (see `.github/workflows/ci.yml`), plus:

- `npm run test:esm`: builds and imports the package by name through both entry points.
- the tests in other time zones, since DoDate works in local time. To run one locally: `TZ=Asia/Tehran npm test` (also `America/Santiago`, `Pacific/Auckland`).
- `npm run coverage` (Node 24 only): fails if coverage drops below the minimums in `.c8rc.json`. Raise them when you add tests; the HTML report is in `coverage/lcov-report/`.

- Add or update tests in `test/` for any behavior change.
- Keep the class immutable: methods that change a value must return a new `DoDate` and must not modify `this.date` or the arguments.
- Update the API section of `README.md` when you add, remove or change a public method.
- Add a line under the top version in `CHANGELOG.md`.

## Dependencies

- Use caret ranges (`^x.y.z`) for dependencies and dev dependencies, so consumers of the package can share one copy of `dayjs` and `jalaali-js` and patch/minor fixes are picked up.
- Exception: `typescript` uses a tilde range (`~x.y.z`) because `@typescript-eslint` supports only a bounded TypeScript range. Raise it only when `@typescript-eslint` supports the new version.
- `package-lock.json` pins the exact versions used in development; commit it with any dependency change.
- `overrides` in `package.json` force patched `glob` / `minimatch` versions under mocha and under c8's `test-exclude`. When a release of either depends on `glob` 14.0.6+ and `minimatch` 11.0.8+ itself, remove its override and check that `npm audit` stays clean.
- Dependabot (`.github/dependabot.yml`) opens weekly PRs: npm minor and patch updates grouped in one, majors separately, and GitHub Actions grouped. It skips TypeScript 6.1+ until typescript-eslint supports it.

## Releasing

Pushing a version tag (`v1.2.3`) runs `.github/workflows/publish.yml`, which publishes to npm from GitHub Actions. It authenticates with [npm trusted publishing](https://docs.npmjs.com/trusted-publishers), so there is no npm token in the repository, and npm attaches a [provenance statement](https://docs.npmjs.com/generating-provenance-statements) to each version.

### One-time setup (package owner)

On npmjs.com, open the package's **Settings** → **Trusted Publisher**, choose **GitHub Actions**, and enter:

- Organization or user: `Doolooper`
- Repository: `DoDate`
- Workflow filename: `publish.yml`
- Environment: leave empty

After the first release from the workflow works, you can also set **Publishing access** to "Require two-factor authentication and disallow tokens", so only the workflow (or you, with 2FA) can publish.

### Each release

1.  On a branch, move the `[Unreleased]` changelog entries under the new version and today's date, and update the links at the bottom.
2.  Run `npm version <new-version> --no-git-tag-version` (for example `npm version 0.3.0 --no-git-tag-version`). This lints (`preversion`), formats `src/` (`version`), and updates `package.json` and `package-lock.json` without committing.
3.  Commit, open a pull request, and merge it once CI passes.
4.  Tag the merge commit on `main` and push the tag:

    ```shell
    git switch main && git pull
    git tag v0.3.0
    git push origin v0.3.0
    ```

5.  Watch the **Publish** workflow in the Actions tab. It checks that the tag matches the `package.json` version, runs the tests and lint (`prepublishOnly`), and publishes. Versions with a prerelease part (`0.3.0-beta.1`) are published under the `next` dist-tag instead of `latest`.

If the workflow can't be used, `npm publish` from a clean checkout of the tag still works (it asks for your npm login and 2FA code).
