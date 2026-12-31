'use strict';
/* رقم النسخة وسجل التحديثات
   Before every publish: raise VERSION and add a line to NOTES in words the customer will understand. He sees it after the update.
   SCHEMA is the shape of the saved data. If a new version needs the data changed, raise SCHEMA and add the step to UPGRADE.
   UPGRADE[n] changes saved data from shape n-1 to shape n. A step that has shipped is never edited again. */
const VERSION = '1.0.0', SCHEMA = 1;
const NOTES = [
  { v: '1.0.0', d: '2026-12-31', t: ['النسخة الأولى: المحاسبة المركزية، التربية، البيع، القطيع والإنتاج، مزرعة الأعلاف، والتقارير الموحدة.'] },
];
const UPGRADE = {};
if (typeof module !== 'undefined') module.exports = { VERSION, SCHEMA, NOTES, UPGRADE };
