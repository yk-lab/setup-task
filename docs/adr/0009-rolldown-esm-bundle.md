# 9. Bundle with Rolldown into one ESM file (`dist/index.mjs`)

- Status: Proposed
- Date: 2026-12-28

## Context

The action runs a single bundled file. A release tag carries only two files:
`action.yml` and the file `package.json` `main` names. `JasonEtco/build-and-tag-action`
builds the tag's tree from exactly those two (ADR 0006). Anything the bundle
loads from next to itself is missing on the tag. v1.0.2 and v1.1.0 broke this
way: ncc's `--source-map` emitted a separate `sourcemap-register.js` (#91).

The bundle was built with `@vercel/ncc` (webpack-based, CommonJS output). The
dependencies have moved to ESM: `@actions/core`, `@actions/cache` and
`@actions/tool-cache` are ESM-only, and `src/` is written as ESM. Of the direct
dependencies only `undici` and `semver` are CommonJS; some transitive ones are
too (e.g. `debug`, `tunnel`). The official `actions/typescript-action` template
bundles with Rollup into ESM.

## Decision

Bundle with **Rolldown** (`rolldown.config.ts`) into one **ESM** file,
`dist/index.mjs`:

- `platform: 'node'`. Rolldown defaults ESM output to `'browser'`.
- `codeSplitting: false`. A dynamic `import()` would otherwise emit a second
  chunk, which the tag would not carry.
- No sourcemap, and the bundle runs with no npm package installed: every
  dependency it needs is inlined and only Node built-ins stay external.
  (`debug` still looks up its optional `supports-color` inside a `try`.)
- `.mjs` rather than `"type": "module"`: the tag has no `package.json`, so the
  extension is the only way to mark the file as ESM.

The dependency license list (`licenses.txt`, from ncc's `--license`) is no
longer generated. It was never on the tag, so no published release changes.

Rolldown was chosen over Rollup because CommonJS interop, `node_modules`
resolution and TypeScript are built in, so the config needs no plugins.
Its plugin API is largely compatible with Rollup's, so moving to Rollup later
stays possible.

## Consequences

- `action.yml` `main` (what the runner starts) must point at the file
  `package.json` `main` names (what the tag gets). The self-test `packaged` job
  copies only that file, so an `action.yml` `main` naming any other file fails
  that job.
- Rolldown converts the CommonJS dependencies itself. It wraps their `require`
  of Node built-ins with `createRequire(import.meta.url)`, and maps
  `__filename` to `import.meta.filename`.
- Whether to ship a license list, and how to check dependency licenses in CI,
  is a separate decision.
