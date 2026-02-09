
const groupsArea = document.getElementById('groupsArea');
const statusEl = document.getElementById('status');
const applyBtn = document.getElementById('applyBtn');

let currentGrouping = {}; // { groupName: [tab, tab] }
let draggedTabId = null;
let sourceGroupName = null;

const IGNORED_PREFIXES = ['chrome://', 'edge://', 'about:', 'view-source:'];

const GROUP_MAPPINGS = {
  // Development
  'github.com': 'Development',
  'stackoverflow.com': 'Development',
  'gitlab.com': 'Development',
  'npms.io': 'Development',
  'npmjs.com': 'Development',
  'localhost': 'Development',
  '127.0.0.1': 'Development',
  'dev.to': 'Development',
  'w3schools.com': 'Development',
  'mdn.io': 'Development',
  'developer.mozilla.org': 'Development',

  // Tech & Cloud
  'aws.amazon.com': 'Cloud',
  'console.aws.amazon.com': 'Cloud',
  'cloud.google.com': 'Cloud',
  'azure.microsoft.com': 'Cloud',
  'vercel.com': 'Cloud',
  'netlify.com': 'Cloud',
  'heroku.com': 'Cloud',
  'digitalocean.com': 'Cloud',

  // Search & AI Tools
  'google.com': 'Search',
  'bing.com': 'Search',
  'duckduckgo.com': 'Search',
  'chatgpt.com': 'AI Tools',
  'openai.com': 'AI Tools',
  'claude.ai': 'AI Tools',
  'gemini.google.com': 'AI Tools',
  'huggingface.co': 'AI Tools',

  // Media & Entertainment
  'youtube.com': 'Media',
  'netflix.com': 'Media',
  'spotify.com': 'Media',
  'twitch.tv': 'Media',
  'vimeo.com': 'Media',
  'hulu.com': 'Media',
  'disneyplus.com': 'Media',
  'primevideo.com': 'Media',

  // Social Media
  'twitter.com': 'Social',
  'x.com': 'Social',
  'facebook.com': 'Social',
  'instagram.com': 'Social',
  'linkedin.com': 'Social',
  'reddit.com': 'Social',
  'pinterest.com': 'Social',
  'tiktok.com': 'Social',
  'tumblr.com': 'Social',

  // Work & Productivity
  'docs.google.com': 'Work',
  'sheets.google.com': 'Work',
  'slides.google.com': 'Work',
  'drive.google.com': 'Work',
  'notion.so': 'Work',
  'trello.com': 'Work',
  'jira.atlassian.com': 'Work',
  'confluence.atlassian.com': 'Work',
  'slack.com': 'Work',
  'zoom.us': 'Work',
  'microsoft.com': 'Work',
  'office.com': 'Work',

  // Communication
  'discord.com': 'Chat',
  'whatsapp.com': 'Chat',
  'messenger.com': 'Chat',
  'telegram.org': 'Chat',
  'web.whatsapp.com': 'Chat',
  'mail.google.com': 'Mail',
  'outlook.live.com': 'Mail',

  // Shopping
  'amazon.com': 'Shopping',
  'ebay.com': 'Shopping',
  'walmart.com': 'Shopping',
  'aliexpress.com': 'Shopping',
  'etsy.com': 'Shopping',
  'target.com': 'Shopping',
  'bestbuy.com': 'Shopping',

  // Design & Creative
  'figma.com': 'Design',
  'canva.com': 'Design',
  'dribbble.com': 'Design',
  'behance.net': 'Design',
  'adobe.com': 'Design',
  'unsplash.com': 'Design',

  // Finance
  'paypal.com': 'Finance',
  'stripe.com': 'Finance',
  'wise.com': 'Finance',
  'chase.com': 'Finance',
  'bankofamerica.com': 'Finance',

  // News & Reading
  'cnn.com': 'News',
  'nytimes.com': 'News',
  'bbc.com': 'News',
  'forbes.com': 'News',
  'techcrunch.com': 'News',
  'medium.com': 'Reading',
  'en.wikipedia.org': 'Reading'
};

const categoryRenames = {}; // Local state for manual renaming

function getDomain(url) {
  if (!url || IGNORED_PREFIXES.some(prefix => url.startsWith(prefix))) {
    return null;
  }
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch (e) {
    console.warn("Invalid URL:", url);
    return null;
  }
}

function getGroupTitle(domain) {
  if (GROUP_MAPPINGS[domain]) {
    return GROUP_MAPPINGS[domain];
  }
  const cleanDomain = domain.replace(/^www\./, '');
  const parts = cleanDomain.split('.');
  if (parts.length >= 2) {
    const name = parts[0];
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
  return cleanDomain.charAt(0).toUpperCase() + cleanDomain.slice(1);
}

document.addEventListener('DOMContentLoaded', loadPreview);
applyBtn.addEventListener('click', onApplyClick);

async function loadPreview() {
  try {
    // Generate grouping directly in Popup
    currentGrouping = await getProposedGrouping();
    renderGroups();
  } catch (e) {
    statusEl.textContent = "Error: " + e.message;
  }
}

async function getProposedGrouping() {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const currentGroups = await chrome.tabGroups.query({ windowId: chrome.windows.WINDOW_ID_CURRENT });
  const groupIdToTitle = new Map();

  for (const group of currentGroups) {
    groupIdToTitle.set(group.id, group.title || "Uncategorized");
  }

  const grouping = {};

  for (const tab of tabs) {
    if (tab.pinned) continue;

    let groupTitle = null;

    if (tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE && groupIdToTitle.has(tab.groupId)) {
      groupTitle = groupIdToTitle.get(tab.groupId);
    }

    if (!groupTitle) {
      groupTitle = "Uncategorized";
      if (tab.url) {
        const domain = getDomain(tab.url);
        if (domain) {
          let defaultTitle = getGroupTitle(domain);
          groupTitle = categoryRenames[defaultTitle] || defaultTitle;
        }
      }
    }

    if (!grouping[groupTitle]) {
      grouping[groupTitle] = [];
    }
    grouping[groupTitle].push(tab);
  }

  return grouping;
}

function renderGroups() {
  groupsArea.innerHTML = '';

  // Sort groups alphabetically
  const sortedKeys = Object.keys(currentGrouping).sort();

  sortedKeys.forEach(groupName => {
    const tabs = currentGrouping[groupName];
    if (tabs.length === 0) return;

    const groupDiv = document.createElement('div');
    groupDiv.className = 'group-container';
    // Store original name to track consistency if needed, but we rely on UI input for final read
    groupDiv.dataset.originalName = groupName;

    const header = document.createElement('div');
    header.className = 'group-header';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'group-name-input';
    nameInput.value = groupName;
    // Prevent Drag propagation
    nameInput.addEventListener('mousedown', e => e.stopPropagation());

    const countSpan = document.createElement('span');
    countSpan.className = 'group-count';
    countSpan.textContent = `(${tabs.length})`;

    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'button-group';

    // 1. Group Button (Always show first as per request)
    const groupBtn = document.createElement('button');
    groupBtn.className = 'group-action-btn';
    groupBtn.textContent = 'Group';
    groupBtn.title = 'Group these tabs';
    groupBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      applySingleGroup(groupDiv, groupBtn);
    });
    buttonContainer.appendChild(groupBtn);

    // 2. Ungroup Button (Show second if applicable)
    const hasGroupedTabs = tabs.some(t => t.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE);
    if (hasGroupedTabs) {
      const ungroupBtn = document.createElement('button');
      ungroupBtn.className = 'group-action-btn ungroup';
      ungroupBtn.textContent = 'Ungroup';
      ungroupBtn.title = 'Ungroup tabs in this category';
      ungroupBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        ungroupSingleGroup(groupDiv, ungroupBtn);
      });
      buttonContainer.appendChild(ungroupBtn);
    }

    header.appendChild(nameInput);
    header.appendChild(countSpan);
    header.appendChild(buttonContainer);

    const list = document.createElement('div');
    list.className = 'tab-list';
    list.dataset.groupName = groupName;

    // Add Drop Listeners
    list.addEventListener('dragover', handleDragOver);
    list.addEventListener('dragleave', handleDragLeave);
    list.addEventListener('drop', handleDrop);

    tabs.forEach(tab => {
      const tabDiv = createTabElement(tab, groupName);
      list.appendChild(tabDiv);
    });

    groupDiv.appendChild(header);
    groupDiv.appendChild(list);
    groupsArea.appendChild(groupDiv);
  });
}

function createTabElement(tab, groupName) {
  const el = document.createElement('div');
  el.className = 'tab-item';
  el.draggable = true;
  el.dataset.tabId = tab.id;
  el.dataset.groupName = groupName;

  // Drag Start
  el.addEventListener('dragstart', (e) => {
    draggedTabId = tab.id;
    sourceGroupName = groupName;
    el.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });

  // Drag End
  el.addEventListener('dragend', () => {
    el.classList.remove('dragging');
    draggedTabId = null;
    sourceGroupName = null;
    // Clean up any drag-over classes
    document.querySelectorAll('.tab-list').forEach(l => l.classList.remove('drag-over'));
  });

  if (tab.favIconUrl) {
    const img = document.createElement('img');
    img.className = 'tab-favicon';
    img.src = tab.favIconUrl;
    el.appendChild(img);
  }

  const span = document.createElement('span');
  span.className = 'tab-title';
  span.textContent = tab.title;
  el.appendChild(span);

  return el;
}

function handleDragOver(e) {
  e.preventDefault();
  e.currentTarget.classList.add('drag-over');

  // Auto-scroll logic
  const clientY = e.clientY;
  const viewportHeight = window.innerHeight;

  if (clientY < SCROLL_THRESHOLD) {
    window.scrollBy(0, -SCROLL_SPEED);
  } else if (clientY > viewportHeight - SCROLL_THRESHOLD) {
    window.scrollBy(0, SCROLL_SPEED);
  }

  return false;
}

function handleDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
  e.stopPropagation(); // stops the browser from redirecting.
  e.currentTarget.classList.remove('drag-over');

  const targetGroupName = e.currentTarget.dataset.groupName;

  if (draggedTabId && sourceGroupName && targetGroupName !== sourceGroupName) {
    // Move logic
    moveTab(draggedTabId, sourceGroupName, targetGroupName);
  }
  return false;
}

function moveTab(tabId, fromGroup, toGroup) {
  // Find tab object
  const tabIndex = currentGrouping[fromGroup].findIndex(t => t.id == tabId);
  if (tabIndex === -1) return;

  const tab = currentGrouping[fromGroup][tabIndex];

  // Remove from source
  currentGrouping[fromGroup].splice(tabIndex, 1);

  // Add to target
  currentGrouping[toGroup].push(tab);

  // Re-render
  renderGroups();
}

async function ungroupSingleGroup(container, btn) {
  const tabItems = container.querySelectorAll('.tab-item');
  const tabIds = Array.from(tabItems).map(item => parseInt(item.dataset.tabId));

  if (tabIds.length === 0) return;

  const originalText = btn.textContent;
  try {
    btn.textContent = '...';
    btn.disabled = true;

    await chrome.tabs.ungroup(tabIds);

    btn.textContent = 'Done';

    // Refresh to show updated state (e.g. Ungroup button might disappear)
    setTimeout(() => {
      loadPreview();
    }, 500);

  } catch (e) {
    statusEl.textContent = "Error: " + e.message;
    btn.textContent = originalText;
    btn.disabled = false;
  }
}

async function applySingleGroup(container, btn) {
  const nameInput = container.querySelector('.group-name-input');
  const finalGroupName = nameInput.value.trim() || "Uncategorized";

  const tabItems = container.querySelectorAll('.tab-item');
  const tabIds = Array.from(tabItems).map(item => parseInt(item.dataset.tabId));

  if (tabIds.length === 0) return;

  const payload = { [finalGroupName]: tabIds };

  const originalText = btn.textContent;
  try {
    btn.textContent = '...';
    btn.disabled = true;

    await applyGroupPayload(payload);

    btn.textContent = 'Done';

    // Refresh to show updated state
    setTimeout(() => {
      loadPreview();
    }, 500);

  } catch (e) {
    statusEl.textContent = "Error: " + e.message;
    btn.textContent = originalText; // Revert on error
    btn.disabled = false;
  }
}

async function onApplyClick() {
  statusEl.textContent = "Applying...";

  const payload = {};
  const groupContainers = document.querySelectorAll('.group-container');

  groupContainers.forEach(container => {
    const nameInput = container.querySelector('.group-name-input');
    // Default to "Uncategorized" if empty, though unlikely given initial value
    const finalGroupName = nameInput.value.trim() || "Uncategorized";

    const tabItems = container.querySelectorAll('.tab-item');
    const tabIds = Array.from(tabItems).map(item => parseInt(item.dataset.tabId));

    if (tabIds.length > 0) {
      if (!payload[finalGroupName]) {
        payload[finalGroupName] = [];
      }
      payload[finalGroupName].push(...tabIds);
    }
  });

  try {
    await applyGroupPayload(payload);
    statusEl.textContent = "Done!";
    setTimeout(() => window.close(), 1000);
  } catch (e) {
    statusEl.textContent = "Error: " + e.message;
  }
}

async function applyGroupPayload(grouping) {
  for (const [title, tabIds] of Object.entries(grouping)) {
    if (!tabIds || tabIds.length === 0) continue;

    // Learn Renames Logic (simplified for popup)
    // In popup context, we trust the user's input as the source of truth for the group name.

    try {
      const existingGroups = await chrome.tabGroups.query({ title: title, windowId: chrome.windows.WINDOW_ID_CURRENT });
      let groupId;

      if (existingGroups.length > 0) {
        groupId = existingGroups[0].id;
        await chrome.tabs.group({ tabIds: tabIds, groupId: groupId });
      } else {
        groupId = await chrome.tabs.group({ tabIds: tabIds });
        await chrome.tabGroups.update(groupId, { title: title });
      }
    } catch (e) {
      console.error(`Failed to group '${title}':`, e);
    }
  }
}
