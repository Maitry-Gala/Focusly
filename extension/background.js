function isInstagram(url) {
  if (!url) return false;
  const { protocol, hostname } = new URL(url);
  return protocol === "https:" &&
    (hostname === "instagram.com" || hostname.endsWith(".instagram.com"));
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  const id = sender.tab?.id;
  if (message?.type !== "close-instagram-tab" || sender.frameId !== 0 ||
      id == null || !isInstagram(sender.url)) return;

  async function closeIfStillOnInstagram() {
    const tab = await chrome.tabs.get(id);
    if (!tab.url) return { retry: true };
    if (!isInstagram(tab.url) || (tab.pendingUrl && !isInstagram(tab.pendingUrl))) {
      return { retry: false };
    }
    await chrome.tabs.remove(id);
    return { closed: true };
  }

  closeIfStillOnInstagram().then(respond, () => respond({ retry: true }));
  return true;
});
