/* Settings dialog (native <dialog>: focus trap, Esc to close, restores focus). */
(function (FP) {
  function $(id) { return document.getElementById(id); }

  function sync() {
    var p = FP.prefs.get();
    var t = $('planned-toggle');
    t.setAttribute('aria-pressed', String(p.showPlanned));
    t.textContent = 'Planned apps: ' + (p.showPlanned ? 'shown' : 'hidden');
  }

  function init() {
    var dlg = $('settings');
    var openBtn = $('open-settings');
    var resetBtn = $('set-reset');
    var resetTimer;

    function open() {
      sync();
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    }
    function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

    openBtn.addEventListener('click', open);
    $('settings-close').addEventListener('click', close);
    // Click on the backdrop closes.
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });

    $('planned-toggle').addEventListener('click', function () { FP.prefs.set({ showPlanned: !FP.prefs.get().showPlanned }); });

    $('set-arrange').addEventListener('click', function () { close(); FP.ui.setArranging(true); });
    $('arrange-done').addEventListener('click', function () { FP.ui.setArranging(false); });
    $('arrange-reset').addEventListener('click', function () { FP.prefs.set({ order: [] }); });

    // Two-step restore so a stray click never wipes anything.
    resetBtn.addEventListener('click', function () {
      if (resetBtn.dataset.armed) {
        FP.prefs.reset();
        disarm();
        FP.ui.toast('Everything is back to how it started.');
      } else {
        resetBtn.dataset.armed = '1';
        resetBtn.textContent = 'Click again to confirm';
        resetTimer = setTimeout(disarm, 4000);
      }
    });
    function disarm() {
      clearTimeout(resetTimer);
      delete resetBtn.dataset.armed;
      resetBtn.textContent = 'Restore defaults';
    }
    dlg.addEventListener('close', disarm);

    FP.prefs.subscribe(sync);
    sync();
  }

  FP.settings = { init: init };
})((window.FrontPorch = window.FrontPorch || {}));
