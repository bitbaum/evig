/**
 * Merge-to-live gate: the pull request is the full proof; a squash push to
 * main runs the short gate. These assertions lock the workflow shape so a
 * later edit cannot quietly put the full suite back on every main push.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '../../..');
const CI_YML = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
const DEPLOY_YML = readFileSync(join(ROOT, '.github/workflows/deploy-selfhost.yml'), 'utf8');
const PACKAGE_JSON = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
  scripts: Record<string, string>;
};

function jobBlock(yaml: string, jobId: string): string {
  const match = yaml.match(
    new RegExp(`^  ${jobId}:\\n([\\s\\S]*?)(?=^  [a-z0-9-]+:|$(?![\\s\\S]))`, 'm'),
  );
  if (!match) throw new Error(`job ${jobId} missing`);
  return match[0];
}

describe('squash subject helper', () => {
  const script = join(ROOT, 'scripts/ci/is-squash-main-subject.sh');

  it('accepts a GitHub squash subject and rejects a subject without (#N)', () => {
    expect(() =>
      execFileSync('bash', [script, 'fix(hirn): keep non-payers on free models (#730)']),
    ).not.toThrow();
    expect(() =>
      execFileSync('bash', [script, 'hotfix: restart the worker after a bad deploy']),
    ).toThrow();
  });
});

describe('main CI gate', () => {
  it('keeps verify as the full bundle and verify:main without tests or build', () => {
    expect(PACKAGE_JSON.scripts.verify).toMatch(/pnpm run test(?:\s|$|&)/);
    expect(PACKAGE_JSON.scripts.verify).toContain('pnpm run build');
    expect(PACKAGE_JSON.scripts['verify:main']).toContain('pnpm run typecheck');
    expect(PACKAGE_JSON.scripts['verify:main']).not.toMatch(/pnpm run test(?:\s|$|&)/);
    expect(PACKAGE_JSON.scripts['verify:main']).not.toContain('pnpm run build');
  });

  it('classifies a main push from the commit subject, not the full message', () => {
    const classify = jobBlock(CI_YML, 'classify');
    expect(classify).toContain("github.event_name == 'push'");
    expect(classify).toContain('scripts/ci/is-squash-main-subject.sh');
    expect(CI_YML).not.toContain("contains(github.event.head_commit.message, '(#')");
  });

  it('runs the fast quality script only on a squash push to main', () => {
    const quality = jobBlock(CI_YML, 'quality');
    expect(quality).toContain('pnpm run verify:main');
    expect(quality).toContain('pnpm run verify');
    expect(quality).toContain('github.event_name }}" = "push"');
  });

  it.each(['auth-smoke', 'inventory-smoke', 'e2e-local', 'test'] as const)(
    'skips %s on a squash main push and still runs it on pull requests',
    (jobId) => {
      const block = jobBlock(CI_YML, jobId);
      expect(block).toContain('needs: [classify]');
      expect(block).toContain("needs.classify.outputs.fast_main != 'true'");
      expect(block).toContain("github.event_name != 'push'");
    },
  );

  it('keeps migration drift and the dependency audit on main', () => {
    expect(jobBlock(CI_YML, 'migrations')).toContain("github.ref == 'refs/heads/main'");
    expect(jobBlock(CI_YML, 'security')).not.toContain('fast_main');
  });

  it('never cancels a main CI run, and keys the group per commit', () => {
    expect(CI_YML).toContain(
      "group: ci-${{ github.workflow }}-${{ github.ref }}-${{ github.ref == 'refs/heads/main' && github.sha || 'branch' }}",
    );
    expect(CI_YML).toContain("cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}");
  });
});

describe('deploy chain', () => {
  it('ships only after a successful main CI run, and never cancels a deploy', () => {
    expect(DEPLOY_YML).toContain('workflows: [CI Pipeline]');
    expect(DEPLOY_YML).toContain("github.event.workflow_run.event != 'pull_request'");
    expect(DEPLOY_YML).toContain('cancel-in-progress: false');
  });
});
