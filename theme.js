(function () {
  try {
    var t = localStorage.getItem('fp-theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
  } catch (e) { /* Speicher gesperrt: automatisch */ }
})();
