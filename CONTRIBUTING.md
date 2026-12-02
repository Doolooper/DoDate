# Contributing

Thanks for helping with DoDate.

## Setup

DoDate uses npm (there is a `package-lock.json`; please don't add a `yarn.lock`). The dev tools (mocha 12, eslint 10) need Node.js 20.19 or later.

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

GitHub Actions runs the same checks (plus the build) on Node 20, 22 and 24 for every pull request; see `.github/workflows/ci.yml`.

- Add or update tests in `test/` for any behavior change.
- Keep the class immutable: methods that change a value must return a new `DoDate` and must not modify `this.date` or the arguments.
- Update the API section of `README.md` when you add, remove or change a public method.
- Add a line under the top version in `CHANGELOG.md`.

## Dependencies

- Use caret ranges (`^x.y.z`) for dependencies and dev dependencies, so consumers of the package can share one copy of `dayjs` and `jalaali-js` and patch/minor fixes are picked up.
- Exception: `typescript` uses a tilde range (`~x.y.z`) because `@typescript-eslint` supports only a bounded TypeScript range. Raise it only when `@typescript-eslint` supports the new version.
- `package-lock.json` pins the exact versions used in development; commit it with any dependency change.
- `overrides` in `package.json` force patched `glob` / `minimatch` versions under mocha. When a mocha release depends on `glob` 14.0.6+ and `minimatch` 11.0.8+ itself, remove the override and check that `npm audit` stays clean.

## Releasing

Releases are made with `npm version`, which runs the lifecycle scripts in `package.json`:

1.  Move the changelog entries to the new version and date.
2.  Run `npm version patch` (or `minor` / `major`). This lints (`preversion`), formats `src/` (`version`), commits, tags `vX.Y.Z`, and pushes the commit and tag (`postversion`).
3.  Run `npm publish`. `prepublishOnly` runs the tests and lint, and `prepare` builds `dist/`.
