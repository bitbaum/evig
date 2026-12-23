# evig Deployment Guide

**Created:** 2024-12-29
**Last Updated:** 2026-12-23
**Summary:** Document the merge-to-live path: PR full CI, squash main fast gate, deploy chained off green main CI.

Production runs on a **self-hosted Next.js standalone build on a Hetzner box**
(`ubuntu@167.233.22.31`), served at **`https://evig.orangecat.ch`** behind
`systemd` (`evig-app`). **Vercel is no longer used for production.**

There is exactly **one** production deploy method: a green **CI Pipeline** run
on `main`. GitHub Actions does the rest. The pull request is the full proof;
a squash merge does not re-run that proof.

---

## Merge → live

```
Pull request
   │  CI Pipeline — full suite (verify, unit, E2E, smokes, migrations, audit)
   ▼
Squash merge to main   subject contains (#N)
   │  CI Pipeline — fast gate
   │    verify:main (format, lint, repo checks, typecheck)
   │    migration drift, dependency audit
   │    skips unit pack, E2E journeys, auth smoke, inventory smoke
   ▼
Deploy production app  (workflow_run on a successful main CI, never on a PR)
   │  require CI green on this commit
   │  skip if main has already moved past it
   │  build standalone → migrate prod → rsync → restart → health gate
   ▼
https://evig.orangecat.ch
```

A main push whose subject does **not** contain `(#N)` runs the full CI suite,
same as a pull request. Dispatched CI on main also runs the full suite.

Measured 2026-12-23 from recent successful runs (`gh run list`):

| Path | Median wall clock |
|------|-------------------|
| Pull request CI (full suite) | 13.6 min |
| Main CI after a squash merge | 3.5 min |
| Deploy production app | 7.3 min |

Main CI on a squash merge is the quality job (`verify:main`), migration drift,
and the dependency audit. The unit job, local E2E journeys, auth smoke and
inventory smoke stay on the pull request.

CI concurrency on `main` is per commit and never cancels, so a newer merge
cannot kill the previous commit's CI. Deploy queues on `main` and never
cancels; a superseded commit exits without shipping, and the newest commit
deploys. One successful main CI starts one deploy.

---

## The deploy flow

```
Green CI Pipeline on main
   ▼
GitHub Actions  (.github/workflows/deploy-selfhost.yml)
   │  require CI green on this commit
   │  write .env.selfhost.local (from SELFHOST_ENV secret)
   │  set up SSH (from HETZNER_SSH_PRIVATE_KEY secret)
   │  bash scripts/selfhost-deploy-evig.sh
   ▼
Build standalone output in the runner
   │
   ▼
Apply unrecorded scripts/db/migrations/*.sql to PROD Postgres  (before activating)
   │
   ▼
rsync release → ubuntu@167.233.22.31:/opt/evig/releases/<id>
   │  swap /opt/evig/app → release
   │  systemctl restart evig-app
   ▼
Health gate: GET /api/health  AND  real page render on http://localhost:4004/
   │
   ├─ pass → live at https://evig.orangecat.ch
   └─ fail → auto-rollback to /opt/evig/app.previous
```

Deploy `concurrency.cancel-in-progress` is **false**. Two merges queue; the
older deploy is not cancelled. If `main` has moved past the commit, that run
skips and the newer commit ships both changes.

---

## How it works (step by step)

### Trigger

**"Deploy production app"** (`.github/workflows/deploy-selfhost.yml`) starts
when **CI Pipeline** completes on `main`, or on `workflow_dispatch`. A pull
request CI run never deploys. Nothing else deploys to production.

### What GitHub Actions runs

1. **Refuse** a CI conclusion that is not success, or a CI event that is a
   pull request.
2. **Skip** if `main` already points at a newer commit.
3. **Checkout** the commit CI proved.
4. **Setup Node 24** (with pnpm cache).
5. **`pnpm install --frozen-lockfile`** — clean install.
6. **Write `.env.selfhost.local`** from the `SELFHOST_ENV` repo secret
   (`chmod 600`).
7. **Setup SSH** from the `HETZNER_SSH_PRIVATE_KEY` repo secret, and add the
   Hetzner host to `known_hosts`.
8. **Run `bash scripts/selfhost-deploy-evig.sh`** — the actual deploy.

If either required secret is missing, the workflow logs a notice and exits
cleanly without deploying (see Troubleshooting).

### What the deploy script does

`scripts/selfhost-deploy-evig.sh`:

1. **Builds the Next.js standalone output** locally in the runner.
2. **Applies pending DB migrations to PROD first.** Any
   `scripts/db/migrations/*.sql` not yet recorded in the `schema_migrations`
   table on the production Hetzner Postgres is applied **before** the new release
   is activated. A migration failure aborts the deploy (the running release is
   left untouched).
3. **Rsyncs the release** to `/opt/evig/releases/<id>` on
   `ubuntu@167.233.22.31`.
4. **Swaps the symlink** `/opt/evig/app` → the new release.
5. **Restarts the service**: `systemctl restart evig-app`.
6. **Health-gates** the new release on **both**:
   - `GET /api/health`, and
   - a real page render on `http://localhost:4004/`.

   If **either** check fails, it **auto-rolls back** to
   `/opt/evig/app.previous` and restarts, so a bad build never stays live.

**Persistent uploads:** user uploads live in `/opt/evig/uploads` and are
symlinked into each release's `public/uploads`, so they survive release swaps.

---

## Required GitHub repo secrets

Set these once under **Settings → Secrets and variables → Actions → New
repository secret**:

| Secret | Purpose |
|--------|---------|
| `HETZNER_SSH_PRIVATE_KEY` | Private SSH key for `ubuntu@167.233.22.31`. Used to rsync the release and run remote `systemctl` commands. |
| `SELFHOST_ENV` | Full contents of `.env.selfhost.local` (multiline). Written to disk in the runner so the build/deploy has the production env. |

Without both, the workflow skips the deploy and logs a notice.

To set a secret via the GitHub CLI instead of the dashboard:

```bash
gh secret set HETZNER_SSH_PRIVATE_KEY < /path/to/private_key
gh secret set SELFHOST_ENV < /path/to/.env.selfhost.local
```

---

## Monitoring a deploy

- **GitHub Actions tab** → "CI Pipeline" on `main`, then "Deploy production app".
  Each deploy step shows live logs.
- Or from the CLI:
  ```bash
  gh run list --workflow=deploy-selfhost.yml
  gh run watch          # follow the latest run
  ```
- A deploy is **only** done when the workflow's Deploy step finishes green — that
  means the health gate passed on the box. **Never report a feature as deployed
  before the run is green.**

---

## Manual deploy (in a pinch)

The local `.husky/pre-push` hook is **disabled** (`exit 0`) — CI owns production
deploys. If you must deploy from a developer machine (e.g. Actions is down), and
you have a valid `.env.selfhost.local` (gitignored) plus SSH access to the box:

```bash
pnpm run deploy:selfhost
```

This runs the same `scripts/selfhost-deploy-evig.sh` locally: build →
migrate → rsync → restart → health gate → rollback on failure. Prefer pushing to
`main` whenever possible so the main CI gate and deploy concurrency still apply.

---

## Troubleshooting

### Main CI is red

The deploy never started — nothing changed in production. Fix on a pull
request and merge again:

```bash
pnpm run verify
```

### Workflow skips with a "secrets not set" notice

`HETZNER_SSH_PRIVATE_KEY` and/or `SELFHOST_ENV` is missing or empty. Add both
repo secrets (see above) and re-run the workflow.

### SSH / "Permission denied" or host key errors in the Deploy step

- The `HETZNER_SSH_PRIVATE_KEY` secret is wrong, truncated, or for the wrong key
  pair. Re-set it with the correct private key for `ubuntu@167.233.22.31`.
- If the box's host key changed, the `ssh-keyscan` step still runs each time, so
  stale `known_hosts` isn't usually the cause — focus on the key value.

### Deploy aborts during migrations

A `scripts/db/migrations/*.sql` failed to apply to the PROD Hetzner Postgres. The
running release is **left in place** (no swap happened). Read the workflow logs
for the failing SQL, fix the migration, and push again. To apply/inspect
manually: `ssh ubuntu@167.233.22.31`, read `DATABASE_URL` from
`/opt/evig/app/.env`, and run the `.sql` against `psql "$DATABASE_URL"` in a
transaction, then record it in `schema_migrations`.

### Release deployed but auto-rolled back

The health gate failed — either `GET /api/health` or the real page render on
`http://localhost:4004/` didn't succeed, so the script reverted to
`/opt/evig/app.previous`. Production is still on the previous good release.
Check the workflow logs and the service:

```bash
ssh ubuntu@167.233.22.31
journalctl -u evig-app -n 100 --no-pager
systemctl status evig-app
```

Common causes: a runtime env var missing from `SELFHOST_ENV`, a component that
throws during SSR on the home page, or a migration that changed schema the new
code didn't expect.

---

## Related

- CI: `.github/workflows/ci.yml` (`verify` on pull requests, `verify:main` on a squash push to `main`)
- Workflow: `.github/workflows/deploy-selfhost.yml`
- Deploy script: `scripts/selfhost-deploy-evig.sh`
- DB / prod environment notes: project `CLAUDE.md` → "Database Configuration"
- GitHub secrets: "Required GitHub repo secrets" above
