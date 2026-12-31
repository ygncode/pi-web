// The steps on the piremotecontrol website. It knows only the shape of the answers
// of /auth/code, /auth/verify, /auth/second and /auth/start-over; what they mean is
// decided there.
var byId = function (id) {
  return document.getElementById(id);
};
var pending = false;
var requestedEmail = '';

function show(step, focus) {
  ['email', 'code', 'second', 'over'].forEach(function (name) {
    byId(name + '-step').hidden = name !== step;
  });
  byId('new-here').hidden = step === 'second' || step === 'over';
  byId(focus).focus();
}

function dayOf(at) {
  var options = { day: 'numeric', month: 'long', year: 'numeric' };
  return new Date(at).toLocaleDateString(document.documentElement.lang, options);
}

/** What is asked for the account; `deletion.mine` when this browser asked. */
function showDeletion(deletion) {
  var mine = Boolean(deletion && deletion.mine);
  var text = textOf('signIn.over.date') || 'Your account will be deleted on {date}';
  var line = deletion ? text.replace('{date}', dayOf(deletion.at)) : '';
  byId('second-deletion').textContent = line;
  byId('over-date').textContent = line;
  byId('over-ask').hidden = mine;
  byId('over-asked').hidden = !mine;
  byId('over-others').hidden = !(mine && deletion.others);
  byId('over-submit').hidden = mine;
  byId('over-withdraw').hidden = !mine;
}

async function showSecond() {
  show('second', 'second-code');
  try {
    var res = await fetch('/auth/start-over');
    // An older website does not have it: then nothing is offered.
    if (!res.ok) return;
    showDeletion((await res.json()).deletion);
    byId('lost-both').hidden = false;
  } catch {
    // Signing in works without it.
  }
}

function startAgain() {
  ['code', 'second-code'].forEach(function (id) {
    byId(id).value = '';
  });
  ['email-error', 'code-error', 'second-error', 'over-error', 'resend-status'].forEach(function (id) {
    byId(id).textContent = '';
  });
  show('email', 'email');
}

/** The answer when it is a good one, else null with the reason on the page. */
async function post(button, busyKey, step, path, body) {
  if (pending) return null;
  pending = true;
  var error = byId(step + '-error');
  var label = button.textContent;
  var controls = button.form.querySelectorAll('button');
  error.textContent = '';
  byId('resend-status').textContent = '';
  controls.forEach(function (control) {
    control.disabled = true;
  });
  button.textContent = textOf(busyKey) || label;
  try {
    var res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    var answer = await res.json().catch(function () {
      return {};
    });
    if (res.ok) return answer;
    if (answer.code === 'second_expired') {
      startAgain();
      error = byId('email-error');
    }
    // A code this page does not know: the website's own words, in English.
    error.textContent =
      textOf('signIn.' + step + '.error.' + answer.code) ||
      answer.error ||
      textOf('signIn.email.failed') ||
      'That did not work. Try again.';
  } catch {
    error.textContent = textOf('signIn.email.offline') || 'Could not connect. Try again.';
  } finally {
    controls.forEach(function (control) {
      control.disabled = false;
    });
    button.textContent = label;
    if (document.activeElement === document.body && !button.form.hidden) button.focus();
    pending = false;
  }
  return null;
}

function onSubmit(step, handle) {
  var form = byId(step + '-step');
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    handle(form.querySelector('[type="submit"]'));
  });
}

onSubmit('email', async function (button) {
  var email = byId('email').value;
  if (!(await post(button, 'signIn.email.sending', 'email', '/auth/code', { email: email }))) return;
  requestedEmail = email;
  byId('recipient').textContent = email.trim();
  show('code', 'code');
});

onSubmit('code', async function (button) {
  var answer = await post(button, 'signIn.code.checking', 'code', '/auth/verify', {
    code: byId('code').value,
  });
  if (!answer) return;
  if (answer.second) showSecond();
  else location.replace('/');
});

onSubmit('second', async function (button) {
  var body = { code: byId('second-code').value };
  if (await post(button, 'signIn.code.checking', 'second', '/auth/second', body)) location.replace('/');
});

onSubmit('over', async function (button) {
  var answer = await post(button, 'signIn.over.asking', 'over', '/auth/start-over', {});
  if (!answer) return;
  showDeletion(answer.deletion);
  byId('over-withdraw').focus();
});
byId('over-withdraw').addEventListener('click', async function (event) {
  var path = '/auth/start-over/withdraw';
  if (!(await post(event.currentTarget, 'signIn.over.withdrawing', 'over', path, {}))) return;
  await showSecond();
});
byId('lost-both').addEventListener('click', function () {
  show('over', 'over-back');
});
byId('over-back').addEventListener('click', function () {
  byId('over-error').textContent = '';
  show('second', 'second-code');
});

byId('resend').addEventListener('click', async function (event) {
  var body = { email: requestedEmail };
  if (await post(event.currentTarget, 'signIn.email.sending', 'code', '/auth/code', body)) {
    byId('resend-status').textContent = textOf('signIn.code.resent');
  }
});
byId('again').addEventListener('click', startAgain);
byId('restart').addEventListener('click', startAgain);

// This browser gave a right email code before, and its second one is missing.
if (document.querySelector('main').dataset.step === 'second') showSecond();
else byId('email').focus();
