import * as core from '@actions/core';
import * as github from '@actions/github';
import fs from 'node:fs';
import {parseNeedle, pickLatestTag} from './lib.js';

async function getLatestTag(octokit, owner, repo, prefix) {
  // Server-side prefix filter + pagination: listTags caps at 100 and is not version-sorted.
  const refs = await octokit.paginate(octokit.rest.git.listMatchingRefs, {
    owner,
    repo,
    ref: `tags/${prefix}`,
    per_page: 100,
  });
  return pickLatestTag(refs.map((r) => r.ref.replace(/^refs\/tags\//, '')), prefix);
}

async function run() {
  const inputs = {
    token: core.getInput('token') || process.env.GITHUB_TOKEN,
    needle: core.getInput('needle', {required: true}),
    haystack: core.getInput('haystack', {required: true}),
    key: core.getInput('key') || 'service',
    repository: core.getInput('repository') || process.env.GITHUB_REPOSITORY || '',
    tag: core.getInput('tag') || null,
  };

  core.info(`needle: ${inputs.needle}`);
  core.info(`haystack: ${inputs.haystack}`);
  core.info(`key: ${inputs.key}`);

  const haystackList = JSON.parse(await fs.promises.readFile(inputs.haystack, 'utf8'));
  if (!Array.isArray(haystackList)) {
    core.setFailed('Haystack must be a JSON array');
    return;
  }

  const needles = new Set(parseNeedle(inputs.needle));
  const filteredMatrix = haystackList.filter((item) => needles.has(String(item[inputs.key])));

  if (inputs.tag !== null) {
    // Override tag applies to every item.
    for (const item of filteredMatrix) item.latest_tag = inputs.tag;
  } else {
    const [owner, repo, ...rest] = inputs.repository.split('/');
    if (!owner || !repo || rest.length) {
      core.setFailed(`Invalid repository: "${inputs.repository}"`);
      return;
    }
    if (!inputs.token) {
      core.setFailed('A token is required to look up tags');
      return;
    }

    const octokit = github.getOctokit(inputs.token);
    for (const item of filteredMatrix) {
      const prefix = String(item[inputs.key]);
      let tag = await getLatestTag(octokit, owner, repo, prefix);
      if (!tag) {
        core.warning(`No tags found for ${prefix}, retrying in 1s`);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        tag = await getLatestTag(octokit, owner, repo, prefix);
      }
      if (!tag) {
        core.setFailed(`No tags found for ${prefix}`);
        return;
      }
      item.latest_tag = tag;
    }
  }

  core.setOutput('filtered', JSON.stringify(filteredMatrix));
}

run().catch((error) => core.setFailed(error.message));
