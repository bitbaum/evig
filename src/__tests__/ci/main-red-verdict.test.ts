/**
 * The dispatched main-red alarm must wait on every other CI job.
 *
 * ci.yml's post-main `needs:` list drifted once: a job was added and the
 * alarm kept reporting green while that job was red. This test is the check
 * the workflow comment names.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const CI_YML = readFileSync(join(__dirname, '../../../.github/workflows/ci.yml'), 'utf8');

function jobIds(yaml: string): string[] {
  const jobsBlock = yaml.split(/^jobs:\s*$/m)[1];
  if (!jobsBlock) throw new Error('ci.yml has no jobs: block');
  return [...jobsBlock.matchAll(/^  ([a-z0-9-]+):\s*$/gm)].map((match) => match[1]);
}

function postMainNeeds(yaml: string): string[] {
  const match = yaml.match(/post-main:[\s\S]*?needs:\s*\[([^\]]+)\]/);
  if (!match) throw new Error('post-main needs: list missing');
  return match[1].split(',').map((name) => name.trim());
}

describe('main-red verdict', () => {
  it('lists every other CI job in post-main needs', () => {
    const jobs = jobIds(CI_YML).filter((id) => id !== 'post-main');
    expect(jobs.length).toBeGreaterThan(0);
    expect(postMainNeeds(CI_YML).sort()).toEqual([...jobs].sort());
  });
});
