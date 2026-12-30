const origin = 'https://www.factsmack.com';
const metricsParams = new URLSearchParams(location.search);
const locale = document.documentElement.lang.split('-')[0];
const source = metricsParams.get('src');
const channel = ['threads', 'tumblr', 'pinterest', 'github', 'bluesky', 'medium', 'reddit'].includes(source)
  ? source : 'github';

const pending = new Set();
let frame;
let ready = false;
if (!metricsParams.has('qa') && location.hostname === 'joonq-ducatist.github.io') {
  frame = document.createElement('iframe');
  frame.hidden = true;
  frame.title = 'FACt.Smack';
  frame.referrerPolicy = 'origin';
  frame.src = origin + '/profile-metrics.html';
  window.addEventListener('message', event => {
    if (event.origin !== origin || event.source !== frame.contentWindow || event.data !== 'profile-metrics-ready') return;
    ready = true;
    for (const step of pending) trackStep(step);
    pending.clear();
  });
  document.body.append(frame);
}

function trackStep(step) {
  if (!frame) return;
  if (!ready) pending.add(step);
  else frame.contentWindow.postMessage({ step, channel, locale }, origin);
}

window.trackProfileStep = trackStep;
const practiceLink = document.querySelector('.cta');
const destination = new URL(practiceLink.href);
if (source === 'freenosignup') {
  destination.searchParams.set('utm_source', source);
  destination.searchParams.set('utm_medium', 'directory');
  destination.searchParams.set('utm_campaign', 'profile_tools_20261230');
} else if (source === channel) {
  destination.searchParams.set('utm_source', channel);
  destination.searchParams.set('utm_campaign', 'profile_friend_20261225');
}
if (metricsParams.has('qa')) destination.searchParams.set('qa', '1');
practiceLink.href = destination.href;
practiceLink.addEventListener('click', () => trackStep('site_clicked'));
trackStep('opened');
