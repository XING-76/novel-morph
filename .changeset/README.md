# Changesets

Add a changeset to a PR for every change users should know about:

```bash
npx changeset
```

Pick the bump (patch / minor / major) and write a sentence or two for users. This creates a `.md` file in this folder; commit it with the PR.

After the PR is merged into `main`, the Release workflow opens a "release new version" PR that folds the pending changesets into `CHANGELOG.md` and bumps the version in `package.json` (the build carries it into the userscript's `@version`). Merging that PR creates a GitHub Release with `novel-morph.user.js` attached.

- The package is private and is never published to npm.
- Internal changes (refactors, CI, docs) do not need a changeset.
