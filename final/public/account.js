const Account = (() => {
  let currentUser = null;

  async function request(path, options = {}) {
    const response = await fetch(path, {
      credentials: 'same-origin', ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers }
    });
    const data = await response.json();
    if (!response.ok) {
      const error = new Error(data.error || 'The request failed. Please try again.');
      error.status = response.status;
      throw error;
    }
    return data;
  }

  function render() {
    const nav = document.querySelector('#account-nav');
    if (!currentUser) return;
    nav.replaceChildren();
    const name = document.createElement('span');
    name.textContent = currentUser.name;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'logout-button';
    button.textContent = 'Log out';
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await request('/api/auth/logout', { method: 'POST', body: '{}' });
        location.href = 'index.html';
      } catch {
        Store.announce('Could not log out. Please try again.');
        button.disabled = false;
      }
    });
    nav.append(name, button);
  }

  const ready = request('/api/auth/me').then(data => {
    currentUser = data.user;
    render();
    return currentUser;
  }).catch(() => {
    Store.announce('Account status could not be loaded. Check your connection and reload.');
    return null;
  });
  return { ready, request };
})();
