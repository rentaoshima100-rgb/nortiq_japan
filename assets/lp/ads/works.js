/* /lp/system の「作ったもの」カード。押すと、template の中身を dialog に入れて開く (2026-12)。
 * Clarity で、カードを押しても何も起きずに離脱する人がいたため。 */
(function () {
  'use strict';
  var dlg = document.getElementById('work-dialog');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var body = dlg.querySelector('.workdlg__body');
  document.documentElement.classList.add('has-workdlg');
  document.addEventListener('click', function (e) {
    var t = e.target;
    var open = t.closest && t.closest('[data-work-open]');
    if (open) {
      var tpl = document.getElementById('work-' + open.getAttribute('data-work-open'));
      if (!tpl || !tpl.content) return;
      body.innerHTML = '';
      body.appendChild(tpl.content.cloneNode(true));
      dlg.showModal();
      body.scrollTop = 0;
      return;
    }
    if (!dlg.open) return;
    if (t === dlg || (t.closest && t.closest('[data-work-close]'))) { dlg.close(); return; }
    // ダイアログの中の「相談する」は、閉じてからフォームへ移動する
    if (t.closest && t.closest('.workdlg a[href^="#"]')) dlg.close();
  });
})();
