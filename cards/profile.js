const choices = document.querySelectorAll('.choice');
const result = document.getElementById('result');
const challenge = document.getElementById('friend-challenge');
const share = document.getElementById('share-challenge');
const shareStatus = document.getElementById('share-status');
const shareMessage = document.getElementById('share-message');

const practice = document.querySelector('.cta');
const comparison = document.getElementById('comparison');

const params = new URLSearchParams(location.search);
const pick = new URLSearchParams(location.hash.slice(1)).get('pick');
const fromFriend = params.get('via') === 'friend' && ['A','B'].includes(pick);
let selected;

if (fromFriend) {
  window.trackProfileStep?.('friend_opened');
  document.getElementById('friend-intro').hidden = false;
  const target = new URL(practice.href);
  target.searchParams.set('via', 'friend');
  practice.href = target.href;
  for (const link of document.querySelectorAll('nav a')) {
    const translated = new URL(link.href);
    translated.searchParams.set('via', 'friend');
    if (params.has('qa')) translated.searchParams.set('qa', '1');
    translated.hash = 'pick=' + pick;
    link.href = translated.href;
  }
}

const preview = document.getElementById('preview');
if (location.hash === '#preview') preview.open = true;

choices.forEach((choice, index) => {
  choice.addEventListener('click', () => {
    choices.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
    window.trackProfileStep?.('selected');
    selected = index === 0 ? 'A' : 'B';
    result.textContent = choice.dataset.feedback;
    const destination = new URL(practice.href);
    destination.searchParams.set('crop', index === 0 ? 'wide' : 'close');
    practice.href = destination.href;
    practice.textContent = choice.dataset.next;
    shareMessage.hidden = true;
    shareStatus.textContent = '';
    if (fromFriend) {
      const labels = comparison.dataset;
      const outcome = pick === selected ? labels.same : labels.different;
      comparison.textContent = outcome + ' ' + labels.friend + ' ' + pick + ' · ' + labels.me + ' ' + selected;
      comparison.hidden = false;
    }
    if (challenge) challenge.hidden = false;
  });
});

share?.addEventListener('click', async () => {
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical || !selected) return;
  const url = new URL(canonical.href);
  url.searchParams.set('via', 'friend');
  if (params.has('qa')) url.searchParams.set('qa', '1');
  url.hash = 'pick=' + selected;
  window.trackProfileStep?.('share_requested');
  const message = `${share.dataset.message}\n${url.href}`;
  shareStatus.textContent = '';
  shareMessage.hidden = true;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: share.dataset.title, text: share.dataset.message, url: url.href });
      window.trackProfileStep?.('share_handoff');
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(message);
      window.trackProfileStep?.('share_handoff');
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
