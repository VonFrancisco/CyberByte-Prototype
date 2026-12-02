/* Local prototype identity only. No passwords are stored or verified. */
window.FlashAuth = (() => {
  const routes = { student: 'studentdashboard.html', professor: 'professordashboard.html', director: 'directordashboard.html' };
  function nameFromEmail(email) {
    return email.split('@')[0].split(/[._+-]+/).filter(Boolean)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
  }
  function read() {
    const email = sessionStorage.getItem('flashUser');
    const role = sessionStorage.getItem('flashRole');
    if (!routes[role] || !email || !/^[\w.+-]+@(student\.)?apc\.edu\.ph$/i.test(email)) return null;
    return { email, role, name: nameFromEmail(email) };
  }
  function logout() {
    if (window.FlashCamera) FlashCamera.stop();
    ['flashUser', 'flashRole'].forEach(key => sessionStorage.removeItem(key));
    location.replace('index.html');
  }
  function requireRole(role) {
    const account = read();
    if (!account) { location.replace('index.html'); return null; }
    if (account.role !== role) { location.replace(routes[account.role]); return null; }
    return account;
  }
  document.addEventListener('click', event => {
    if (event.target.closest('.logout-menu a')) { event.preventDefault(); logout(); }
  });
  window.addEventListener('pageshow', () => {
    const expected = Object.keys(routes).find(role => location.pathname.endsWith(routes[role]));
    if (expected) requireRole(expected);
  });
  return { read, requireRole, logout };
})();
