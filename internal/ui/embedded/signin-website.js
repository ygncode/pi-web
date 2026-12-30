// The steps on the piremotecontrol website. It knows only the shape of the answers
// of /auth/code, /auth/verify and /auth/second; what they mean is decided there.
var byId = function (id) {
  return document.getElementById(id);
};
var pending = false;
var requestedEmail = '';

function show(step, focus) {
  ['email', 'code', 'second'].forEach(function (name) {
    byId(name + '-step').hidden = name !== step;
  });
  byId('new-here').hidden = step === 'second';
  byId(focus).focus();
}

function startAgain() {
  ['code', 'second-code'].forEach(function (id) {
    byId(id).value = '';
  });
  ['email-error', 'code-error', 'second-error', 'resend-status'].forEach(function (id) {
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
  if (answer.second) show('second', 'second-code');
  else location.replace('/');
});

onSubmit('second', async function (button) {
  var body = { code: byId('second-code').value };
  if (await post(button, 'signIn.code.checking', 'second', '/auth/second', body)) location.replace('/');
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
if (document.querySelector('main').dataset.step === 'second') show('second', 'second-code');
else byId('email').focus();
