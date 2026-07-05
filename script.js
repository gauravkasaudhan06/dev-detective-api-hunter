/**
 * DEV-DETECTIVE: Core JavaScript Logic
 * Interfaces with GitHub REST API for profile search & Battle Mode calculations.
 */

// ==========================================
// 1. Selector Cache & State
// ==========================================
const DOM = {
  // Mode switcher
  btnModeSingle: document.getElementById('btn-mode-single'),
  btnModeBattle: document.getElementById('btn-mode-battle'),
  singleSearchView: document.getElementById('single-search-view'),
  battleView: document.getElementById('battle-view'),
  
  // PAT Config
  btnToggleConfig: document.getElementById('btn-toggle-config'),
  configPanel: document.getElementById('config-panel'),
  inputPat: document.getElementById('input-pat'),
  btnSaveConfig: document.getElementById('btn-save-config'),
  tokenStatusMsg: document.getElementById('token-status-msg'),

  // Single Search
  singleForm: document.getElementById('single-search-form'),
  singleInput: document.getElementById('single-username-input'),
  singleClearBtn: document.getElementById('single-clear-btn'),
  singleResults: document.getElementById('single-results-container'),

  // Battle Arena
  battleForm: document.getElementById('battle-search-form'),
  battleUser1Input: document.getElementById('battle-user1-input'),
  battleUser2Input: document.getElementById('battle-user2-input'),
  battleResults: document.getElementById('battle-results-container'),
};

const STATE = {
  mode: 'single', // 'single' | 'battle'
  pat: localStorage.getItem('github_pat') || '',
};

// ==========================================
// 2. Initialization & Global Listeners
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Restore PAT if available
  if (STATE.pat) {
    DOM.inputPat.value = STATE.pat;
    showTokenStatus('Saved token loaded.', 'success');
  }

  // Bind Switchers
  DOM.btnModeSingle.addEventListener('click', () => switchMode('single'));
  DOM.btnModeBattle.addEventListener('click', () => switchMode('battle'));

  // Bind PAT Panel
  DOM.btnToggleConfig.addEventListener('click', toggleConfigPanel);
  DOM.btnSaveConfig.addEventListener('click', saveConfigToken);

  // Bind Single Search Form
  DOM.singleForm.addEventListener('submit', handleSingleSearchSubmit);
  DOM.singleInput.addEventListener('input', handleSingleInputEvent);
  DOM.singleClearBtn.addEventListener('click', clearSingleInput);

  // Bind Battle Form
  DOM.battleForm.addEventListener('submit', handleBattleSubmit);
});

// ==========================================
// 3. UI Helpers (Toggle & Clear)
// ==========================================
function switchMode(newMode) {
  if (STATE.mode === newMode) return;
  STATE.mode = newMode;

  if (newMode === 'single') {
    DOM.btnModeSingle.classList.add('active');
    DOM.btnModeBattle.classList.remove('active');
    DOM.singleSearchView.classList.remove('hidden');
    DOM.battleView.classList.add('hidden');
  } else {
    DOM.btnModeSingle.classList.remove('active');
    DOM.btnModeBattle.classList.add('active');
    DOM.singleSearchView.classList.add('hidden');
    DOM.battleView.classList.remove('hidden');
  }
}

function toggleConfigPanel() {
  DOM.configPanel.classList.toggle('collapsed');
}

function saveConfigToken() {
  const token = DOM.inputPat.value.trim();
  STATE.pat = token;
  localStorage.setItem('github_pat', token);
  
  if (token) {
    showTokenStatus('Token saved. Header authorization enabled.', 'success');
  } else {
    showTokenStatus('Token cleared. Operating under public rate limits.', 'error');
  }
  
  // Collapse panel after saving
  setTimeout(() => {
    DOM.configPanel.classList.add('collapsed');
  }, 1200);
}

function showTokenStatus(message, type) {
  DOM.tokenStatusMsg.textContent = message;
  DOM.tokenStatusMsg.className = `token-status ${type}`;
}

function handleSingleInputEvent() {
  if (DOM.singleInput.value.length > 0) {
    DOM.singleClearBtn.classList.remove('hidden');
  } else {
    DOM.singleClearBtn.classList.add('hidden');
  }
}

function clearSingleInput() {
  DOM.singleInput.value = '';
  DOM.singleClearBtn.classList.add('hidden');
  DOM.singleInput.focus();
}

// ==========================================
// 4. Utility Functions (Formatting)
// ==========================================
/**
 * Formats ISO timestamps (e.g. 2023-01-25T12:00:00Z) to human-readable strings (e.g. "25 Jan 2023")
 */
function formatJoinDate(isoString) {
  if (!isoString) return 'Joined unknown';
  const date = new Date(isoString);
  const day = date.getUTCDate();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return `Joined ${day} ${month} ${year}`;
}

// ==========================================
// 5. GitHub API Communication Service
// ==========================================
/**
 * Generates options object with Auth headers if PAT is present.
 */
function getRequestHeaders() {
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
  };
  if (STATE.pat) {
    headers['Authorization'] = `token ${STATE.pat}`;
  }
  return { headers };
}

/**
 * Fetch raw profiles from GitHub API
 */
async function fetchUserData(username) {
  const response = await fetch(`https://api.github.com/users/${username}`, getRequestHeaders());
  
  if (response.status === 404) {
    throw new Error(`UserNotExists:${username}`);
  }
  
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.message || `API error: ${response.status}`);
  }
  
  return await response.json();
}

/**
 * Fetch list of repositories for a user
 */
async function fetchUserRepos(reposUrl) {
  // Append query parameters to get up to 100 repositories
  const response = await fetch(`${reposUrl}?per_page=100`, getRequestHeaders());
  if (!response.ok) {
    throw new Error(`Failed to load repositories`);
  }
  return await response.json();
}

// ==========================================
// 6. Template Render Helpers (Skeletons & Data)
// ==========================================
function getSkeletonLoaderHTML() {
  return `
    <div class="skeleton-card">
      <div class="skeleton-avatar"></div>
      <div class="profile-details">
        <div class="skeleton-block skeleton-name"></div>
        <div class="skeleton-block skeleton-username"></div>
        <div class="skeleton-block skeleton-text"></div>
        <div class="skeleton-block skeleton-text short"></div>
      </div>
      <div class="skeleton-stats"></div>
      <div class="skeleton-links">
        <div class="skeleton-block skeleton-link"></div>
        <div class="skeleton-block skeleton-link"></div>
        <div class="skeleton-block skeleton-link"></div>
        <div class="skeleton-block skeleton-link"></div>
      </div>
      <div class="skeleton-repos">
        <div class="skeleton-block skeleton-name"></div>
        <div class="skeleton-block skeleton-repo"></div>
        <div class="skeleton-block skeleton-repo"></div>
        <div class="skeleton-block skeleton-repo"></div>
      </div>
    </div>
  `;
}

function getErrorCardHTML(message) {
  return `
    <div class="error-card">
      <div class="error-icon">⚠️</div>
      <h2>User Not Found</h2>
      <p>${message}</p>
    </div>
  `;
}

function renderProfileCard(user, repos, totalStars = null, battleStatus = null) {
  // Handle empty or missing values elegantly
  const avatarUrl = user.avatar_url || 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png';
  const name = user.name || user.login;
  const bio = user.bio ? user.bio : 'This profile has no bio';
  const bioClass = user.bio ? 'profile-bio' : 'profile-bio italic';
  const location = user.location || 'Not Available';
  const locationClass = user.location ? 'link-item active-link' : 'link-item empty';
  
  const twitter = user.twitter_username ? `@${user.twitter_username}` : 'Not Available';
  const twitterLink = user.twitter_username ? `https://twitter.com/${user.twitter_username}` : '#';
  const twitterClass = user.twitter_username ? 'link-item active-link' : 'link-item empty';
  
  const blog = user.blog || 'Not Available';
  const blogLink = user.blog ? (user.blog.startsWith('http') ? user.blog : `https://${user.blog}`) : '#';
  const blogClass = user.blog ? 'link-item active-link' : 'link-item empty';
  
  const company = user.company || 'Not Available';
  const companyClass = user.company ? 'link-item active-link' : 'link-item empty';

  // Sort repos by updated_at descending to get latest, and filter out forks if needed (or keep all)
  const sortedRepos = [...repos]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5);

  let reposListHTML = '';
  if (sortedRepos.length > 0) {
    reposListHTML = sortedRepos.map(repo => {
      const starSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
      const forkSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="3" x2="6" y2="15"></line><circle cx="18" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M18 9a9 9 0 0 1-9 9"></path></svg>`;
      
      const langDot = repo.language ? `<span class="repo-lang-dot"></span><span>${repo.language}</span>` : '';
      const description = repo.description || 'No description available.';
      
      return `
        <div class="repo-card">
          <div class="repo-info">
            <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="repo-name-link">${repo.name}</a>
            <p class="repo-description" title="${description}">${description}</p>
          </div>
          <div class="repo-metrics">
            ${langDot}
            <span class="repo-metric">${starSvg} ${repo.stargazers_count}</span>
            <span class="repo-metric forks">${forkSvg} ${repo.forks_count}</span>
          </div>
        </div>
      `;
    }).join('');
  } else {
    reposListHTML = `<p class="profile-bio italic">This user has no public repositories.</p>`;
  }

  // Battle Badges
  let cardClass = 'profile-card';
  let badgeHTML = '';
  let starsBadgeHTML = '';

  if (battleStatus) {
    if (battleStatus === 'winner') {
      cardClass += ' card-winner';
      badgeHTML = `<span class="battle-badge">🏆 Winner</span>`;
    } else if (battleStatus === 'loser') {
      cardClass += ' card-loser';
      badgeHTML = `<span class="battle-badge">💀 Loser</span>`;
    } else {
      cardClass += ' card-tie';
      badgeHTML = `<span class="battle-badge">🤝 Draw</span>`;
    }

    starsBadgeHTML = `
      <div class="battle-stars-summary">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
        <span>Total Stars: ${totalStars}</span>
      </div>
    `;
  }

  return `
    <article class="${cardClass}">
      ${badgeHTML}
      <!-- Left / Top Column: Avatar & Date -->
      <div class="profile-avatar-container">
        <img class="profile-avatar" src="${avatarUrl}" alt="${user.login}'s Avatar">
      </div>

      <!-- Right Column: Info & Details -->
      <div class="profile-details">
        <div class="profile-header-info">
          <div>
            <h2 class="profile-name">${name}</h2>
            <a class="profile-username" href="${user.html_url}" target="_blank" rel="noopener noreferrer">@${user.login}</a>
          </div>
          <span class="profile-joined">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            ${formatJoinDate(user.created_at)}
          </span>
        </div>
        <p class="${bioClass}">${bio}</p>
        ${starsBadgeHTML}
      </div>

      <!-- Stats Block Row -->
      <div class="profile-stats-container">
        <div class="stat-item">
          <span class="stat-label">Repos</span>
          <span class="stat-value">${user.public_repos}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Followers</span>
          <span class="stat-value">${user.followers}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Following</span>
          <span class="stat-value">${user.following}</span>
        </div>
      </div>

      <!-- Links Grid -->
      <div class="profile-links">
        <div class="${locationClass}">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          <span>${location}</span>
        </div>
        <div class="${blogClass}">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
          ${user.blog ? `<a href="${blogLink}" target="_blank" rel="noopener noreferrer">${blog}</a>` : `<span>${blog}</span>`}
        </div>
        <div class="${twitterClass}">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path></svg>
          ${user.twitter_username ? `<a href="${twitterLink}" target="_blank" rel="noopener noreferrer">${twitter}</a>` : `<span>${twitter}</span>`}
        </div>
        <div class="${companyClass}">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
          <span>${company}</span>
        </div>
      </div>

      <!-- Repos Area -->
      <div class="profile-repos">
        <h3 class="repos-title">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
          Latest Public Repositories (Top 5)
        </h3>
        <div class="repos-list">
          ${reposListHTML}
        </div>
      </div>
    </article>
  `;
}

// ==========================================
// 7. Event Handlers (Submit & Async Orchestration)
// ==========================================

/**
 * Single Search Handler
 */
async function handleSingleSearchSubmit(e) {
  e.preventDefault();
  const username = DOM.singleInput.value.trim();
  if (!username) return;

  // Show Skeleton Loader
  DOM.singleResults.innerHTML = getSkeletonLoaderHTML();

  try {
    // 1. Fetch User profile info
    const userProfile = await fetchUserData(username);
    
    // 2. Fetch User repos info using endpoint chaining
    const userRepos = await fetchUserRepos(userProfile.repos_url);

    // 3. Render complete Profile Card with Repo Lists
    DOM.singleResults.innerHTML = renderProfileCard(userProfile, userRepos);
  } catch (error) {
    console.error(error);
    if (error.message.startsWith('UserNotExists:')) {
      const missingUser = error.message.split(':')[1];
      DOM.singleResults.innerHTML = getErrorCardHTML(`Developer profile "@${missingUser}" was not found. Double check their handle and try again.`);
    } else {
      DOM.singleResults.innerHTML = getErrorCardHTML(`An unexpected diagnostic error occurred: ${error.message}`);
    }
  }
}

/**
 * Developer Battle Arena Handler
 */
async function handleBattleSubmit(e) {
  e.preventDefault();
  const user1 = DOM.battleUser1Input.value.trim();
  const user2 = DOM.battleUser2Input.value.trim();

  if (!user1 || !user2) return;

  // Show side-by-side skeleton loaders in the battle container
  DOM.battleResults.innerHTML = `
    ${getSkeletonLoaderHTML()}
    ${getSkeletonLoaderHTML()}
  `;

  try {
    // 1. Fetch BOTH profiles simultaneously via Promise.all()
    const profiles = await Promise.all([
      fetchUserData(user1).catch(err => {
        if (err.message.startsWith('UserNotExists:')) {
          throw new Error(`BattleUserMissing:${user1}`);
        }
        throw err;
      }),
      fetchUserData(user2).catch(err => {
        if (err.message.startsWith('UserNotExists:')) {
          throw new Error(`BattleUserMissing:${user2}`);
        }
        throw err;
      })
    ]);

    const [profile1, profile2] = profiles;

    // 2. Fetch repos arrays for both profiles
    const [repos1, repos2] = await Promise.all([
      fetchUserRepos(profile1.repos_url),
      fetchUserRepos(profile2.repos_url)
    ]);

    // 3. Calculate Total Stars via reduce on stargazers_count
    const totalStars1 = repos1.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const totalStars2 = repos2.reduce((sum, repo) => sum + repo.stargazers_count, 0);

    // 4. Compare stars and assign Winner/Loser status
    let status1 = 'tie';
    let status2 = 'tie';

    if (totalStars1 > totalStars2) {
      status1 = 'winner';
      status2 = 'loser';
    } else if (totalStars2 > totalStars1) {
      status1 = 'loser';
      status2 = 'winner';
    }

    // 5. Render side-by-side battle card structures
    const card1HTML = renderProfileCard(profile1, repos1, totalStars1, status1);
    const card2HTML = renderProfileCard(profile2, repos2, totalStars2, status2);

    DOM.battleResults.innerHTML = card1HTML + card2HTML;

  } catch (error) {
    console.error(error);
    if (error.message.startsWith('BattleUserMissing:')) {
      const missingUser = error.message.split(':')[1];
      DOM.battleResults.innerHTML = getErrorCardHTML(`Developer profile "@${missingUser}" in the arena was not found. Please verify the usernames and try again.`);
    } else {
      DOM.battleResults.innerHTML = getErrorCardHTML(`Failed to complete Battle diagnostics: ${error.message}`);
    }
  }
}
