// Shared GitHub data helpers.
// Used by the Vercel function (api/github.mjs) and the snapshot script (scripts/snapshot.mjs).

export const USER = 'Shado-Maple';
const API = 'https://api.github.com';

async function gh(path) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ascii-portfolio'
  };
  // Optional: raises the rate limit from 60 to 5000 requests/hour when set.
  // (This module is also imported in the browser, where process is undefined.)
  if (typeof process !== 'undefined' && process.env && process.env.GITHUB_TOKEN) {
    headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  }
  const r = await fetch(API + path, { headers });
  if (!r.ok) throw new Error('GitHub API responded ' + r.status + ' for ' + path);
  return r.json();
}

// Keep only the fields the page renders so the payload stays small.
function trimUser(u) {
  return {
    login: u.login,
    name: u.name,
    bio: u.bio,
    public_repos: u.public_repos,
    followers: u.followers
  };
}

function trimRepo(r) {
  return {
    name: r.name,
    html_url: r.html_url,
    description: r.description,
    language: r.language,
    default_branch: r.default_branch,
    stargazers_count: r.stargazers_count,
    forks_count: r.forks_count,
    pushed_at: r.pushed_at
  };
}

// The page only renders profile and repository cards, so commits are not fetched:
// that keeps each refresh to 2 GitHub requests instead of 5.
export async function fetchState() {
  const [user, repos] = await Promise.all([
    gh('/users/' + USER),
    gh('/users/' + USER + '/repos?per_page=100&sort=pushed')
  ]);
  return {
    user: trimUser(user),
    repos: repos.map(trimRepo),
    fetchedAt: Date.now()
  };
}
