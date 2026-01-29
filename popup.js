
document.addEventListener('DOMContentLoaded', () => {
    // 1. Get current tab info
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const activeTab = tabs[0];
        if (activeTab) {
            document.getElementById('title').value = activeTab.title || '';
            document.getElementById('url').value = activeTab.url || '';
        }
    });

    // 2. Open Options page handler
    document.getElementById('openOptions').addEventListener('click', (e) => {
        e.preventDefault();
        if (chrome.runtime.openOptionsPage) {
            chrome.runtime.openOptionsPage();
        } else {
            window.open(chrome.runtime.getURL('options.html'));
        }
    });

    // 3. Save Logic
    document.getElementById('saveBtn').addEventListener('click', () => {
        const title = document.getElementById('title').value;
        const url = document.getElementById('url').value;
        const note = document.getElementById('note').value;

        if (!title || !url) {
            alert('Missing title or URL');
            return;
        }

        // Load settings defaults
        chrome.storage.sync.get(
            { favoriteVault: 'Obsidian Vault', favoriteFilepath: 'Inbox/Links.md' },
            (items) => {
                const vault = items.favoriteVault;
                const filepath = items.favoriteFilepath;

                // Construct Data payload
                // Format: \n- [Title](URL) - Note
                const lineContent = `\n- [${title}](${url}) - ${note}`;

                // Construct Obsidian URI
                // obsidian://advanced-uri?vault=MyVault&filepath=Inbox/Links.md&mode=append&data=...
                const uri = `obsidian://advanced-uri?vault=${encodeURIComponent(vault)}&filepath=${encodeURIComponent(filepath)}&mode=append&data=${encodeURIComponent(lineContent)}`;

                // Try to open the URI
                // Using window.open allows the browser to handle the protocol handler
                // Note: The popup might close immediately if not handled carefully, 
                // but typically valid custom protocol launches work fine from extensions.

                // We create a temporary hidden tab effectively or just trigger the open.
                // For extensions, changing the current tab or opening a new tab/window often resolves protocol handling best.
                // However, standard window.open should work if CSP allows it (extensions usually do).

                try {
                    chrome.tabs.create({ url: uri, active: false }, (tab) => {
                        // Optional: Close the tab after a short delay if it remains open (though protocols often don't leave a tab open)
                        // Usually for protocol handlers, chrome.tabs.create is robust.
                        // We can close the popup manually or let user do it.
                        setTimeout(() => {
                            if (tab && tab.id) {
                                chrome.tabs.remove(tab.id);
                            }
                            window.close(); // Close extension popup on success
                        }, 1000);
                    });
                } catch (e) {
                    console.error(e);
                    alert('Failed to launch Obsidian URI');
                }
            }
        );
    });
});
