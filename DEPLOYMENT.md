# Deployment — AdGuard Test Cases

- [Deployment — AdGuard Test Cases](#deployment--adguard-test-cases)
    - [Deployment Summary](#deployment-summary)
    - [Release Pipeline](#release-pipeline)
        - [Step-by-step](#step-by-step)
        - [Migration from Bamboo](#migration-from-bamboo)
        - [Rollback](#rollback)
    - [CI/CD](#cicd)
        - [CI build (ci.yml)](#ci-build-ciyml)
    - [Environment Variables and Secrets](#environment-variables-and-secrets)
    - [Infrastructure Dependencies](#infrastructure-dependencies)

## Deployment Summary

| Parameter                    | Value                                      |
| ---------------------------- | ------------------------------------------ |
| **Live URL**                 | <https://testcases.agrd.dev>               |
| **Cloudflare Pages project** | `adguard-testcases`                        |
| **Deploy**                   | inline deploy job in `publish-release.yml` |
| **Public mirror**            | `AdguardTeam/TestCases`                    |
| **Runner label**             | `team-extensions`                          |
| **Slack channel**            | `#adguard-extension-vcs`                   |

Deploys run in the `publish-release.yml` deploy job, which runs
`wrangler pages deploy` inside its own Docker image. The image's `deploy` stage
builds on the project dependencies: wrangler from `node_modules` uploads the
`site` artifact plus the Pages Functions from `functions/` at the repository
root. The `pnpm run deploy` script in `package.json` is only a manual fallback
for local/emergency use and requires the Cloudflare env vars to be wired by
hand.

## Release Pipeline

Version is driven entirely by `CHANGELOG.md` — there is no committed `version`
field in `package.json`. CI stamps a `-dev` suffix on every build; a real
version tag is created from `CHANGELOG.md` only during `publish-release.yml`.

### Step-by-step

1. A maintainer runs **`prepare-release.yml`** (`workflow_dispatch`) and
   provides the target tag (e.g. `v0.2.116`).
   The workflow opens a `release-bump/v0.2.116` PR that finalizes the
   `[Unreleased]` section in `CHANGELOG.md`.
   The Actions run list shows the requested tag, for example
   `Prepare release v0.2.116`.
2. After review, merge the release PR into `master`.
   This triggers **`publish-release.yml`**, which:
   - reads the released version from `CHANGELOG.md` and creates the git tag
     (`tag-from-changelog`);
   - builds the site artifact in Docker;
   - shows the release contents at the end of the build job, before the deploy
     job asks for the `production` approval: the `Release contents` and
     `Changelog` annotations, the `Release notes` excerpt when the changelog
     section has entries, and a job summary. The preview is the shared
     `show-release-contents` action from `ext-shared-actions` (tracks `master`
     by project convention) and fails closed: a failure stops the build job, so
     the approval is never requested. The tag already exists at that point (the
     `tag` job ran before `build`), nothing is deployed and no release is
     created; fix the cause and re-run the workflow to recover. It lists no
     release files — the site tree has too many files to list and the GitHub
     releases are assetless — so the `Coverage` row names the Cloudflare Pages
     deployment (the site plus the Pages Functions from `functions/`) and
     states that the empty file list refers to the assetless GitHub releases.
     An empty changelog section adds a non-failing `No release notes` warning
     and drops only the `Release notes` annotation; the `Release contents` and
     `Changelog` annotations are still emitted;
   - deploys the artifact to Cloudflare Pages in the release pipeline's own
     deploy job (production `branch: master`);
   - checks that the Functions respond on the new deployment's own URL
     (`https://<id>.adguard-testcases.pages.dev`, printed by wrangler):
     `/httpbin/status/418` must return 418 and
     `/csp/header-csp-default-src-none` must return a
     `Content-Security-Policy` header. The job also fails when wrangler
     printed no deployment URL. On failure production may already be updated,
     neither the private nor the mirror release is created, and Slack gets
     the failure notice;
   - creates the GitHub Release of record in this repository (`gh-release`)
     after the deploy succeeded, with the changelog section as the release
     body;
   - mirrors the tag to the public repo `AdguardTeam/TestCases` and creates the
     public GitHub Release there, with the same body (`mirror-and-release`);
   - posts a Slack notification to `#adguard-extension-vcs` (success or
     failure).

   The deploy job targets the `production` environment (a required-reviewer
   protection rule defined in terraform-github). Approve the deployment in the
   Actions UI when prompted. Read the build job's `Show release contents`
   annotations and summary first: they show the version, tag, changelog excerpt
   and coverage before the approval is requested.
3. `publish-release.yml` can also be triggered manually via `workflow_dispatch`
   by providing an optional `ref` — see [Rollback](#rollback).

Separately, **`mirror.yml`** keeps the public mirror's code in sync on every
push to `master` (independent of releases).

### Migration from Bamboo

The old Bamboo `FILTERSTESTINCR` plan auto-incremented the patch version on
every master build and pushed a `skipci` commit. That is gone: versions now
change **only** through a release PR, and contributors add their changes under
the `[Unreleased]` heading in `CHANGELOG.md`. Master pushes build and validate
but no longer deploy or bump the version — deployment happens exclusively via
the release pipeline above.

### Rollback

To re-publish a previous version, run **`publish-release.yml`** manually
(`workflow_dispatch`) with `ref` set to the target tag or commit. Caveats:

- `tag-from-changelog` **force-creates** the tag, so re-publishing an old
  version moves that tag to the dispatched ref.
- Re-running a version that already has a GitHub Release may fail at the
  release-creation step **after** the deploy has already happened; the
  Cloudflare deploy itself will have succeeded. Two releases exist per
  version: the private one in this repository (`gh-release`) and the public
  one on the mirror (`mirror-and-release`); a rollback must account for both.
- Releases are forward-only in the normal flow: the private release exists
  from the first release after the change onward. A rollback dispatch is an
  explicit exception — it runs `gh-release` for the older tag too.
- The deploy job builds the `deploy` stage of the dispatched ref's own
  `Dockerfile`. Every ref before the AG-59936 fix fails at that docker build:
  its `Dockerfile` has no `deploy` stage (before AG-58459) or one built for
  the old build arguments (AG-58459 up to the AG-59936 fix). Re-publish such
  a ref from a checkout of its tag: `pnpm install`,
  `pnpm build:static && pnpm build`, then `pnpm run deploy --branch=master`
  (without `--branch=master` it deploys to preview).

## CI/CD

| Workflow                    | Trigger                              | What it does                                                                      |
| --------------------------- | ------------------------------------ | --------------------------------------------------------------------------------- |
| `ci.yml`                    | pull_request / push to master        | Lints, tests, and builds (no deploy)                                              |
| `mirror.yml`                | push to master                       | Mirrors code to the public repo                                                   |
| `prepare-release.yml`       | manual dispatch                      | Opens a release-bump PR                                                           |
| `publish-release.yml`       | release-bump merge / manual dispatch | Tags, builds, deploys, mirrors, releases                                          |
| `cleanup-merged-branch.yml` | pull_request closed (merged only)    | Deletes the merged PR head branch unless it matches `release*`/`hotfix*`/`master` |

### CI build (ci.yml)

Runs on every pull request and on pushes to `master`. It validates only — it
never deploys:

1. Checks out the code.
2. Stamps a `{next-patch}-dev` version derived from `CHANGELOG.md` into
   `package.json` (shared `set-dev-version` action) so the build is
   distinguishable from a real release.
3. Lints, tests, and builds inside Docker (`--target test-output`).

Deployment is intentionally **not** part of CI — the live site is updated only
through the release pipeline (see [Release Pipeline](#release-pipeline)).

## Environment Variables and Secrets

| Name                    | Scope                                  | Description           |
| ----------------------- | -------------------------------------- | --------------------- |
| `cloudflare_api_token`  | Vault (`ci-secrets/ext-filters-tests`) | Wrangler deploy token |
| `cloudflare_account_id` | Vault (`ci-secrets/ext-filters-tests`) | Cloudflare account ID |

Cloudflare credentials live in Vault, not as GitHub repository secrets. The
deploy job fetches them **inside the job itself** (Vault JWT, role
`ext-filters-tests`, path `secret/data/ci-secrets/ext-filters-tests`) and runs
`wrangler pages deploy` inside Docker.

Fetching them in the deploy job itself is required: GitHub Actions discards job
outputs whose values match a registered secret mask
([actions/runner#1498](https://github.com/actions/runner/issues/1498)), so
values fetched in a separate job and passed to the deploy step would arrive as
empty strings.

The Vault endpoint itself is configured through a repository/organization
variable:

| Variable    | Scope             | Description                           |
| ----------- | ----------------- | ------------------------------------- |
| `VAULT_URL` | repo/org variable | Base URL of the Vault server for OIDC |

**Rotation:** to rotate the Cloudflare credentials, update the values under
`ci-secrets/ext-filters-tests` in Vault — no GitHub-side change is needed, the
next deploy run picks them up automatically.

## Infrastructure Dependencies

| Dependency                                                | Purpose                                                     |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| Cloudflare Pages (`adguard-testcases`)                    | Hosts the static site at testcases.agrd.dev                 |
| Vault (`ci-secrets/ext-filters-tests`)                    | Stores the Cloudflare deploy credentials                    |
| `AdguardTeam/TestCases`                                   | Public mirror of this repo                                  |
| `AdGuardSoftwareLimited/actions`                          | Shared workflows (mirror, tagging, releases)                |
| `AdGuardSoftwareLimited/ext-shared-actions`               | Shared actions (dev version, release preview)               |
| `team-extensions` runner                                  | Self-hosted GitHub Actions runner                           |
| `httpbin.agrd.dev` (`AdGuardSoftwareLimited/ext-httpbin`) | Backend of the `/httpbin` proxy and the deploy verification |
