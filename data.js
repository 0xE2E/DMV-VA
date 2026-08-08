/* data.js — load the English + Arabic question banks over HTTPS (GitHub Pages).
   Banks are fetched (not embedded) so the source JSON stays canonical. */
(function () {
  var banks = { en: null, ar: null };

  function load(url) {
    return fetch(url, { credentials: 'same-origin', cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' -> HTTP ' + r.status);
      return r.json();
    });
  }

  window.DATA_READY = Promise.all([load('questions.json'), load('questions-ar.json')]).then(
    function (arr) {
      banks.en = arr[0];
      banks.ar = arr[1];
      return banks;
    }
  ).catch(function (err) {
    console.error('DATA_READY failed:', err);
    throw err;
  });

  window.DATA_BANKS = banks;
})();