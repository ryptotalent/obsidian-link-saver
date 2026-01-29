// Saves options to chrome.storage
const saveOptions = () => {
  const vault = document.getElementById('vault').value;
  const filepath = document.getElementById('filepath').value;

  chrome.storage.sync.set(
    { favoriteVault: vault, favoriteFilepath: filepath },
    () => {
      const status = document.getElementById('status');
      status.textContent = 'Options saved.';
      setTimeout(() => {
        status.textContent = '';
      }, 750);
    }
  );
};

// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
const restoreOptions = () => {
  chrome.storage.sync.get(
    { favoriteVault: 'Obsidian Vault', favoriteFilepath: 'Inbox/Links.md' },
    (items) => {
      document.getElementById('vault').value = items.favoriteVault;
      document.getElementById('filepath').value = items.favoriteFilepath;
    }
  );
};

document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('saveSettings').addEventListener('click', saveOptions);
