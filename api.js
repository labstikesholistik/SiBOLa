// Pengganti google.script.run: meneruskan panggilan ke web app Apps Script lewat fetch (POST text/plain agar tanpa preflight CORS).
(function () {
  if (window.google && window.google.script) return;   // sedang berjalan di dalam Apps Script
  function run(fn, args, ok, no) {
    var url = window.SIBOLA_API;
    if (!url || /GANTI/.test(url)) { no && no({ message: 'Alamat backend belum diisi di config.js.' }); return; }
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }), redirect: 'follow' })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var j; try { j = JSON.parse(t); } catch (e) { throw new Error('Server tidak mengembalikan data yang valid. Pastikan akses web app diatur "Siapa saja" dan sudah di-deploy ulang.'); }
        if (j && j.ok) { ok && ok(j.data); } else { no && no({ message: (j && j.error) || 'Terjadi kesalahan.' }); }
      })
      .catch(function (e) { no && no({ message: (e && e.message && !/Failed to fetch|NetworkError|Load failed/i.test(e.message)) ? e.message : 'Tidak bisa terhubung ke server. Periksa koneksi internet lalu coba lagi.' }); });
  }
  function chain() {
    var h = {};
    var p = new Proxy({}, { get: function (t, k) {
      if (k === 'withSuccessHandler') return function (f) { h.ok = f; return p; };
      if (k === 'withFailureHandler') return function (f) { h.no = f; return p; };
      return function () { run(String(k), Array.prototype.slice.call(arguments), h.ok, h.no); };
    } });
    return p;
  }
  window.google = { script: { run: new Proxy({}, { get: function (t, k) { return chain()[k]; } }) } };
})();
