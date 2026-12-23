const choices = document.querySelectorAll('.choice');
const result = document.getElementById('result');
const challenge = document.getElementById('friend-challenge');
const share = document.getElementById('share-challenge');
const shareStatus = document.getElementById('share-status');
const shareMessage = document.getElementById('share-message');

choices.forEach(choice => {
  choice.addEventListener('click', () => {
    choices.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
    result.textContent = choice.dataset.feedback;
    if (challenge) challenge.hidden = false;
  });
});

share?.addEventListener('click', async () => {
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  const url = new URL(canonical.href);
  url.searchParams.set('via', 'friend');
  const message = `${share.dataset.message}\n${url.href}`;
  shareStatus.textContent = '';
  shareMessage.hidden = true;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: share.dataset.title, text: share.dataset.message, url: url.href });
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(message);
      shareStatus.textContent = share.dataset.copied;
      return;
    } catch { /* The selectable message also works with clipboard restrictions. */ }
  }
  shareMessage.value = message;
  shareMessage.hidden = false;
  shareMessage.focus();
  shareMessage.select();
  shareStatus.textContent = share.dataset.manual;
});
