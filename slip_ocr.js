// Slip reading in the browser (iPhone web app): tesseract.js = the same
// Tesseract 5 (LSTM) as the Android app, compiled to WebAssembly, with the
// same Thai + English models the app bundles (assets/tessdata, served by
// Flutter at assets/assets/tessdata). Loaded only on the first slip; the
// files are then in the service-worker cache and IndexedDB (offline).
// Dart calls window.wrOcr.recognize(pngBytes, psm, hocr) → Promise<text>.
(function () {
  var base = document.baseURI;
  var url = function (p) { return new URL(p, base).href; };
  var worker = null;   // Promise<Worker>
  var queue = Promise.resolve();
  var lastPsm = null;

  function loadScript(src) {
    return new Promise(function (ok, fail) {
      if (window.Tesseract) return ok();
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { ok(); };
      s.onerror = function () { fail(new Error('ocr script failed to load')); };
      document.head.appendChild(s);
    });
  }

  function getWorker() {
    if (!worker) {
      worker = loadScript(url('tesseract/tesseract.min.js')).then(function () {
        return Tesseract.createWorker('tha+eng', 1, {
          workerPath: url('tesseract/worker.min.js'),
          corePath: url('tesseract/'),
          langPath: url('assets/assets/tessdata'),
          gzip: false,
          workerBlobURL: false,
        });
      });
      worker.catch(function () { worker = null; lastPsm = null; });
    }
    return worker;
  }

  function run(bytes, psm, hocr) {
    return getWorker().then(function (w) {
      var p = lastPsm === psm ? Promise.resolve() : w.setParameters({
        tessedit_pageseg_mode: String(psm),
        preserve_interword_spaces: '1',
      }).then(function () { lastPsm = psm; });
      return p.then(function () {
        var blob = new Blob([bytes], { type: 'image/png' });
        return w.recognize(blob, {}, { text: !hocr, hocr: !!hocr });
      }).then(function (r) { return (hocr ? r.data.hocr : r.data.text) || ''; });
    });
  }

  window.wrOcr = {
    recognize: function (bytes, psm, hocr) {
      // One picture at a time (one worker; parameters are per worker).
      var job = queue.then(function () { return run(bytes, psm, hocr); });
      queue = job.catch(function () {});
      return job;
    },
  };
})();
