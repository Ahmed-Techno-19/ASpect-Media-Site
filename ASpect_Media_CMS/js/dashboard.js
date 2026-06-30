// ============================================
// ASpect Media - Dashboard
// Edits JSON files and uploads to GitHub
// ============================================

// GitHub Configuration - USER MUST UPDATE THESE
const GITHUB_CONFIG = {
  owner: 'Ahmed-Techno-19',           // ← Your GitHub username
  repo: 'ASpect-Media-Site',            // ← Your repo name (e.g., "ASpect-Media-Site")
  token: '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',           // ← Your GitHub Personal Access Token
  branch: 'main'       // ← Your default branch
};

let currentFile = 'site-data.json';
let fileContents = {};

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', async () => {
  // Check auth first
  if (typeof checkAuth === 'function' && !checkAuth()) return;

  await loadAllFiles();
  initSidebar();
  initEditors();
  updateDashboardLang();
});

// ============================================
// LOAD ALL JSON FILES
// ============================================
async function loadAllFiles() {
  const files = ['site-data.json', 'portfolio.json', 'stats.json'];

  for (const file of files) {
    try {
      const response = await fetch(`data/${file}`);
      const data = await response.json();
      fileContents[file] = JSON.stringify(data, null, 2);
    } catch (error) {
      console.error(`Error loading ${file}:`, error);
      fileContents[file] = '{}';
    }
  }

  // Show first file
  showEditor('site-data.json');
}

// ============================================
// SIDEBAR NAVIGATION
// ============================================
function initSidebar() {
  const sidebarMenu = document.querySelector('.sidebar-menu');
  if (!sidebarMenu) return;

  sidebarMenu.innerHTML = `
    <li><button class="active" data-file="site-data.json" onclick="showEditor('site-data.json')">
      📄 site-data.json
    </button></li>
    <li><button data-file="portfolio.json" onclick="showEditor('portfolio.json')">
      🎨 portfolio.json
    </button></li>
    <li><button data-file="stats.json" onclick="showEditor('stats.json')">
      📊 stats.json
    </button></li>
  `;
}

function showEditor(filename) {
  currentFile = filename;

  // Update sidebar active state
  document.querySelectorAll('.sidebar-menu button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.file === filename);
  });

  // Show correct editor section
  document.querySelectorAll('.editor-section').forEach(section => {
    section.classList.remove('active');
  });

  const section = document.getElementById(`editor-${filename.replace('.json', '')}`);
  if (section) {
    section.classList.add('active');

    // Load content into textarea
    const textarea = section.querySelector('.json-editor');
    if (textarea && fileContents[filename]) {
      textarea.value = fileContents[filename];
    }
  }
}

// ============================================
// INIT EDITORS
// ============================================
function initEditors() {
  // Save buttons
  document.querySelectorAll('.save-btn').forEach(btn => {
    btn.addEventListener('click', handleSave);
  });

  // Reset buttons
  document.querySelectorAll('.reset-btn').forEach(btn => {
    btn.addEventListener('click', handleReset);
  });
}

// ============================================
// SAVE TO GITHUB
// ============================================
async function handleSave(e) {
  const btn = e.target;
  const section = btn.closest('.editor-section');
  const textarea = section.querySelector('.json-editor');
  const statusMsg = section.querySelector('.status-msg');

  // Validate JSON
  let jsonData;
  try {
    jsonData = JSON.parse(textarea.value);
  } catch (error) {
    showStatus(statusMsg, 'error', 'Invalid JSON format: ' + error.message);
    return;
  }

  // Check if GitHub is configured
  if (!GITHUB_CONFIG.owner || !GITHUB_CONFIG.repo || !GITHUB_CONFIG.token) {
    showStatus(statusMsg, 'error', 'Please configure GitHub settings in dashboard.js first!');
    return;
  }

  btn.disabled = true;
  btn.textContent = '⏳ Saving...';

  try {
    // Get current file SHA (needed for update)
    const sha = await getFileSha(currentFile);

    // Update file on GitHub
    const success = await updateGitHubFile(currentFile, textarea.value, sha);

    if (success) {
      fileContents[currentFile] = textarea.value;
      showStatus(statusMsg, 'success', '✅ File saved successfully! Netlify will update shortly.');
    } else {
      showStatus(statusMsg, 'error', '❌ Failed to save file. Check console for details.');
    }
  } catch (error) {
    console.error('Save error:', error);
    showStatus(statusMsg, 'error', '❌ Error: ' + error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '💾 Save Changes';
  }
}

// ============================================
// GITHUB API FUNCTIONS
// ============================================
async function getFileSha(filename) {
  const path = `data/${filename}`;
  const url = `https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/contents/${path}?ref=${GITHUB_CONFIG.branch}`;

  const response = await fetch(url, {
    headers: {
      'Authorization': `token ${GITHUB_CONFIG.token}`,
      'Accept': 'application/vnd.github.v3+json'
    }
  });

  if (response.ok) {
    const data = await response.json();
    return data.sha;
  }
  return null;
}

async function updateGitHubFile(filename, content, sha) {
  const path = `data/${filename}`;
  const url = `https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/contents/${path}`;

  const body = {
    message: `Update ${filename} via ASpect Media Dashboard`,
    content: btoa(unescape(encodeURIComponent(content))), // Base64 encode
    branch: GITHUB_CONFIG.branch
  };

  if (sha) {
    body.sha = sha;
  }

  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${GITHUB_CONFIG.token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  return response.ok;
}

// ============================================
// RESET
// ============================================
async function handleReset(e) {
  const section = e.target.closest('.editor-section');
  const textarea = section.querySelector('.json-editor');

  if (fileContents[currentFile]) {
    textarea.value = fileContents[currentFile];
    showStatus(section.querySelector('.status-msg'), 'success', '✅ Reset to last saved version');
  }
}

// ============================================
// STATUS MESSAGES
// ============================================
function showStatus(element, type, message) {
  if (!element) return;
  element.className = 'status-msg ' + type;
  element.textContent = message;

  setTimeout(() => {
    element.className = 'status-msg';
  }, 5000);
}

// ============================================
// LANGUAGE
// ============================================
function updateDashboardLang() {
  const lang = localStorage.getItem('aspect-lang') || 'ar';
  document.body.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  document.documentElement.lang = lang;
}
