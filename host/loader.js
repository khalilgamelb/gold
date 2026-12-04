
(function () {
 var msg=document.getElementById('msgs');
 if (!omarGroup) { msg.textContent='هذا الإصدار غير مدرج. افتح الصفحة من PS4 بإصدار مطابق.'; return; }
 if (['13.02','13.04','13.50','13.52'].indexOf(omarFirmware)!==-1) { location.replace('ps4-13/index.html'); return; }
 var ac=window.applicationCache;
 var onlineMode=/(?:\?|&)online=1(?:&|$)/.test(location.search);
 if (!onlineMode && (!ac || ac.status === 0 || ac.status === 5)) {
   location.replace('cache-'+omarGroup+'.html'); return;
 }
 msg.textContent='جارٍ تحميل GoldHEN · '+omarFirmware;
 document.getElementById('hint').textContent='انتظر نتيجة التشغيل من الأداة. بقاء هذه العبارة لا يعني نجاح التفعيل.';
 var s=document.createElement('script');
 s.onerror=function(){msg.textContent='تعذّر تحميل ملفات التشغيل. أعد فتح الصفحة مع اتصال بالإنترنت.';};
 s.type='module';
 s.src=omarFirmware==='13.00'?'slopkit/chain_poops.js':'slopkit/jb.js?v=10';
 document.head.appendChild(s);
})();
