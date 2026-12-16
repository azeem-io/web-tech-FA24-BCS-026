const email = document.querySelector('#email');
const message = document.querySelector('#email-message');
// A basic format check, not a check that the mailbox exists.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

email.addEventListener('input', () => {
  const value = email.value.trim();

  if (value === '') {
    message.textContent = 'Enter an email address to check its format.';
    message.className = 'hint';
    email.removeAttribute('aria-invalid');
    return;
  }

  const valid = emailPattern.test(value);
  email.setAttribute('aria-invalid', String(!valid));
  message.className = valid ? 'valid' : 'invalid';
  message.textContent = valid
    ? '✓ Valid email format.'
    : 'Invalid email format. Try you@example.com.';
});
