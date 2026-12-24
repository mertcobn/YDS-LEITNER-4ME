// YDS kutusu. Kartlar desteler/ klasöründe, ilerleme tarayıcıda (localStorage) durur.

const ANAHTAR = 'yds-kutusu-v1';
const RENKLER = ['#0b7a75', '#b3541e', '#a3246b', '#4b6b1f', '#5a4fcf', '#7a5c00'];
const OGRENILDI = 6;            // 0 sırada, 1..5 kutular, 6 öğrenildi
const DESTELER = [];

// Deste dosyaları bunu çağırır.
function desteEkle(d) { DESTELER.push(d); }

/* ---------- kayıt ---------- */
const BOS = () => ({
  v: 1,
  ilerleme: {},                 // kart id -> {b: kutu, n: sıradaki gün, s: son gün, d: doğru, y: yanlış}
  eklenen: [],                  // elle eklenen kartlar
  duzenlenen: {},               // hazır kartlarda yapılan değişiklikler
  silinen: [],                  // silinen hazır kartlar
  sekmeler: [],                 // elle açılan sekmeler
  haric: [],                    // "Hepsi" çalışmasına katılmayan sekmeler
  testler: {},                  // mini test son sonuçları
  gun: { no: 0, yeni: 0, bakilan: 0 },
  ayar: { yon: 'en', gunlukYeni: 20, aralik: [1, 2, 4, 8, 16], sekme: 'hepsi', yildizli: false, aciklama: true },
  yedek: 0,
});
let S = BOS();

function birlestir(x) {
  const b = BOS();
  const nesne = o => o && typeof o === 'object' && !Array.isArray(o);
  if (!nesne(x)) return b;
  for (const a in b) {
    if (nesne(b[a]) && nesne(x[a])) Object.assign(b[a], x[a]);
    else if (Array.isArray(b[a]) ? Array.isArray(x[a]) : typeof x[a] === typeof b[a]) if (!nesne(b[a])) b[a] = x[a];
  }
  b.eklenen = b.eklenen.filter(k => k && k.id && k.d && k.en && k.tr);
  b.sekmeler = b.sekmeler.filter(k => k && k.id && k.ad);
  for (const id in b.ilerleme) { const p = b.ilerleme[id]; if (!p || !(p.b >= 1 && p.b <= 6)) delete b.ilerleme[id]; }
  b.ayar.aralik = BOS().ayar.aralik.map((v, i) => Math.max(1, parseInt((b.ayar.aralik || [])[i]) || v));
  b.ayar.gunlukYeni = Math.max(0, parseInt(b.ayar.gunlukYeni) || 0);
  return b;
}
function oku() {
  try { const t = localStorage.getItem(ANAHTAR); S = birlestir(t ? JSON.parse(t) : null); }
  catch (e) { uyar('Tarayıcıdaki kayıt okunamadı. Ayarlar bölümünden yedeğini geri yükleyebilirsin.'); }
}
function yaz() {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); }
  catch (e) { uyar('İlerleme kaydedilemiyor. Gizli sekmedeysen normal sekmede aç ya da tarayıcının site verisi iznini kontrol et.'); }
}

/* ---------- yardımcılar ---------- */
const $ = (s, k = document) => k.querySelector(s);
const kac = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const kalin = s => kac(s).replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>');
const bugun = () => { const t = new Date(); return Math.floor((t - t.getTimezoneOffset() * 6e4) / 864e5); };
const karistir = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kucult = s => String(s).toLocaleLowerCase('tr');
const kimlik = (d, en) => d + ':' + en.trim().toLowerCase().replace(/\s+/g, ' ');
const kutuAdi = b => b === 0 ? 'Sırada' : b === OGRENILDI ? 'Öğrenildi' : b + '. kutu';
const kutuya = b => b === OGRENILDI ? 'öğrenildi' : b + '. kutuya';
const ANLAM = ['Henüz hiç bakmadığın kartlar', 'Bilmediğin kelimeler', 'Bir kez bildiklerin', 'Aklında kalmaya başlayanlar', 'İyi bildiklerin', 'Neredeyse ezberin', '5. kutuda da bildiklerin'];
const siklik = g => g === 1 ? 'her gün' : g + ' günde bir';
const neZaman = b => { const g = S.ayar.aralik[b - 1]; return b === OGRENILDI ? 'artık sorulmaz' : g === 1 ? 'yarın yine gelir' : g + ' gün sonra gelir'; };
const renkli = r => /^#[0-9a-f]{3,8}$/i.test(r) ? r : '#0b7a75';
function uyar(t) { const u = $('#uyari'); u.textContent = t; u.hidden = false; }
let bz; function bildir(t) { const b = $('#bildirim'); b.textContent = t; b.classList.add('ac'); clearTimeout(bz); bz = setTimeout(() => b.classList.remove('ac'), 2600); }

/* ---------- veri ---------- */
let KARTLAR = [], SEKMELER = [], KART = new Map(), ES = new Map();
function kur() {
  SEKMELER = [...DESTELER.map(d => ({ id: d.id, ad: d.ad, renk: renkli(d.renk), gruplar: d.gruplar })),
    ...S.sekmeler.filter(s => !DESTELER.some(d => d.id === s.id)).map(s => ({ ...s, renk: renkli(s.renk), gruplar: [], benim: true }))];
  KART = new Map();
  const sil = new Set(S.silinen);
  for (const d of DESTELER) for (const g of d.gruplar) for (const k of g.kartlar) {
    const id = kimlik(d.id, k.en);
    if (!sil.has(id) && !KART.has(id)) KART.set(id, { ...k, id, d: d.id, g: g.ad, ...S.duzenlenen[id] });
  }
  for (const k of S.eklenen) if (!KART.has(k.id) && SEKMELER.some(s => s.id === k.d)) KART.set(k.id, { ...k, benim: true });
  KARTLAR = [...KART.values()];
  ES = new Map();
  for (const k of KARTLAR) { const a = kucult(k.tr); ES.has(a) ? ES.get(a).push(k) : ES.set(a, [k]); }
  if (S.ayar.sekme !== 'hepsi' && !sekme(S.ayar.sekme)) S.ayar.sekme = 'hepsi';
}
const sekme = id => SEKMELER.find(s => s.id === id);
const kutu = k => S.ilerleme[k.id]?.b || 0;
const zamani = k => { const p = S.ilerleme[k.id]; return p && p.b < OGRENILDI && p.n <= bugun(); };
const esler = k => (ES.get(kucult(k.tr)) || []).filter(x => x.id !== k.id && x.en !== k.en);
function kapsam(grup) {
  const a = S.ayar.sekme;
  return KARTLAR.filter(k => (a === 'hepsi' ? !S.haric.includes(k.d) : k.d === a) && (!grup || k.g === grup) && (!S.ayar.yildizli || k.yildiz));
}
function gun() { if (S.gun.no !== bugun()) S.gun = { no: bugun(), yeni: 0, bakilan: 0 }; return S.gun; }
// Yeni kartlar: önce yıldızlılar, sekmeler arasında dönüşümlü.
function yeniler(kartlar, adet) {
  const y = {};
  for (const k of kartlar) if (!kutu(k)) (y[k.d] ||= []).push(k);
  const sut = Object.values(y).map(a => a.sort((p, q) => !!q.yildiz - !!p.yildiz));
  const son = [];
  for (let i = 0; son.length < adet && sut.some(a => i < a.length); i++) for (const a of sut) if (i < a.length && son.length < adet) son.push(a[i]);
  return son;
}
const kalanYeni = () => Math.max(0, S.ayar.gunlukYeni - gun().yeni);

/* ---------- görünüm ---------- */
let oturum = null, sinav = null;
const ana = $('#ana');
const bolum = () => ['kartlar', 'test', 'ayarlar'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'calis';
function ciz() {
  const b = bolum();
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + b ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const mesgul = (b === 'calis' && oturum) || (b === 'test' && sinav);
  $('#sekmeler').hidden = mesgul || b === 'ayarlar';
  document.body.classList.toggle('mesgul', !!mesgul);
  sekmeCiz();
  if (b === 'calis') oturum ? calismaCiz() : kutuCiz();
  if (b === 'kartlar') kartlarCiz();
  if (b === 'test') sinav ? sinavCiz() : testCiz();
  if (b === 'ayarlar') ayarCiz();
}
function sekmeCiz() {
  const dugme = (id, ad, n, r) => `<button data-is="sekme" data-id="${kac(id)}" aria-pressed="${S.ayar.sekme === id}" ${r ? `style="--r:${r}"` : ''}>${kac(ad)} <small>${n}</small></button>`;
  $('#sekmeler').innerHTML = dugme('hepsi', 'Hepsi', KARTLAR.length) +
    SEKMELER.map(s => dugme(s.id, s.ad, KARTLAR.filter(k => k.d === s.id).length, s.renk)).join('') +
    '<button class="yeni" data-is="sekmeEkle">Sekme ekle</button>';
  const kap = $('#sekmeler'), sec = $('[aria-pressed=true]', kap);      // telefonda seçili sekme görünür kalsın
  if (sec && kap.scrollWidth > kap.clientWidth) kap.scrollLeft = sec.offsetLeft - kap.offsetLeft - 16;
}
// Kart kenarları: kutudaki her kart bir çizgi, renk sekmenin rengi.
function kenarlar(kartlar, en) {
  const adim = Math.max(1, kartlar.length / en);
  let h = '';
  for (let i = 0; i < kartlar.length; i += adim) {
    const k = kartlar[i | 0];
    h += `<i style="--r:${sekme(k.d).renk};height:${70 + (k.en.length * 7 + k.tr.length * 3) % 22}%"></i>`;
  }
  return `<span class="ic" style="min-height:0" aria-hidden="true">${h}</span>`;
}
const cubuk = kartlar => {
  const n = kartlar.length || 1, ust = kartlar.filter(k => kutu(k) >= 4).length, alt = kartlar.filter(k => kutu(k) > 0 && kutu(k) < 4).length;
  return `<div class="cubuk" role="img" aria-label="${ust} kart 4. kutu ve üstünde, ${alt} kart ilk kutularda"><i style="width:${ust / n * 100}%"></i><i style="width:${alt / n * 100}%"></i></div>`;
};
function kutuCiz() {
  const K = kapsam(), tekrar = K.filter(zamani), sirada = K.filter(k => !kutu(k)), yeni = Math.min(kalanYeni(), sirada.length), top = tekrar.length + yeni;
  const a = S.ayar, sk = sekme(a.sekme), gorulen = K.filter(k => kutu(k));
  let baslik, alt, dugme;
  if (!K.length) {
    baslik = a.yildizli ? 'Yıldızlı kart yok' : 'Burada kart yok';
    alt = a.yildizli ? 'Bu sekmede yıldızlı kart bulunmuyor. Aşağıdaki seçimi kaldır.' : 'Kart ekle ya da aşağıdan en az bir sekmeyi işaretle.';
    dugme = '<button class="d ana buyuk" data-is="topluEkle">Kart ekle</button>';
  } else if (top) {
    baslik = `Bugün ${top} kart var`;
    alt = [tekrar.length && `${tekrar.length} tekrar`, yeni && `${yeni} yeni`].filter(Boolean).join(', ') + '.';
    dugme = '<button class="d ana buyuk" data-is="bugun">Çalışmaya başla</button>';
  } else {
    baslik = gorulen.length ? 'Bugünlük bitti' : `${sirada.length} kart sırada`;
    alt = sirada.length ? `Günlük ${a.gunlukYeni} yeni kartın doldu. Devam etmek istersen yeni kart açabilirsin.` : `Tekrar zamanı gelen kart yok. Bugün ${gun().bakilan} cevap verdin.`;
    dugme = sirada.length ? `<button class="d ana buyuk" data-is="dahaYeni">${Math.min(10, sirada.length)} yeni kart daha aç</button>`
      : gorulen.length ? '<button class="d ana buyuk" data-is="karisik">Karışık 20 kart çek</button>' : '';
  }
  const goz = b => {
    const ks = K.filter(k => kutu(k) === b), z = ks.filter(zamani).length, g = a.aralik[b - 1];
    return `<button class="goz" data-is="kutudan" data-b="${b}" aria-label="${b}. kutu, ${ANLAM[b]}, ${ks.length} kart, ${z} tanesi bugün. Bu kutudan çek">
      ${kenarlar(ks, 26 + b * 10)}<b>${ks.length}</b><span>${b}. kutu<br>${siklik(g)}${z ? `<br><em class="bugun" style="font-style:normal">${z} bugün</em>` : ''}</span></button>`;
  };
  const ogr = K.filter(k => kutu(k) === OGRENILDI);
  ana.innerHTML = `
  <div class="bas"><div><h1>${baslik}</h1><p>${alt}</p></div>${dugme}</div>
  <div class="ne"><h2>Kutular ne kadar iyi bildiğini gösterir</h2><p>Bildiğin kart sağdaki kutuya geçer ve daha seyrek sorulur. Bilemediğin kart 1. kutuya döner.</p></div>
  <div class="cekmece">${[1, 2, 3, 4, 5].map(goz).join('')}</div>
  <div class="tepsiler">
    <button class="tepsi" data-is="siradan">${kenarlar(sirada, 150)}<span><strong>Sırada ${sirada.length}</strong><br><span class="kucuk">${ANLAM[0]}</span></span></button>
    <button class="tepsi" data-is="kutudan" data-b="6">${kenarlar(ogr, 60)}<span><strong>Öğrenildi ${ogr.length}</strong><br><span class="kucuk">Artık sorulmaz</span></span></button>
  </div>
  <details class="nasil" ${a.aciklama ? 'open' : ''}><summary>Nasıl çalışır?</summary>
    <ol>
      <li><strong>Çalışmaya başla</strong> de. Karttaki kelimeyi oku, anlamını aklından söyle.</li>
      <li><strong>Çevir</strong> ve kontrol et.</li>
      <li>Doğruysa <strong>Bildim</strong>, değilse <strong>Bilemedim</strong> de. Kartın kutusunu ve bir daha ne zaman geleceğini site ayarlar.</li>
      <li>Ertesi gün gel. Sayfa o gün bakman gereken kartları kendisi hazırlar.</li>
    </ol>
    <dl>${[1, 2, 3, 4, 5].map(b => `<div><dt>${b}. kutu</dt><dd>${ANLAM[b]}. ${a.aralik[b - 1] === 1 ? 'Her gün' : a.aralik[b - 1] + ' günde bir'} sorulur.</dd></div>`).join('')}
      <div><dt>Öğrenildi</dt><dd>${ANLAM[6]}. Artık sorulmaz.</dd></div>
      <div><dt>Sırada</dt><dd>${ANLAM[0]}. Her gün ${a.gunlukYeni} tanesi açılır, sayıyı Ayarlar bölümünden değiştirebilirsin.</dd></div></dl>
    <p>Bir kutuya dokunursan, zamanı gelmemiş olsa da o kutudaki kartları karışık sırayla çalışırsın. Bir kartı aynı gün ikinci kez bilirsen kutusu değişmez.</p>
  </details>
  <div class="araclar"><div><p class="etiket">Kartın ön yüzünde ne yazsın?</p>
    <div class="dilim" role="group" aria-label="Kartın hangi yüzü gelsin">${[['en', 'İngilizcesi'], ['tr', 'Türkçesi'], ['karisik', 'Karışık']].map(([v, t]) => `<button data-is="yon" data-v="${v}" aria-pressed="${a.yon === v}">${t}</button>`).join('')}</div></div>
    <label class="secim"><input type="checkbox" id="yildizli" ${a.yildizli ? 'checked' : ''}><span>Sadece yıldızlı kartlar<br><span class="kucuk">YDS sorularında karşına çıkan ya da takıldığın fiiller</span></span></label>
  </div>
  ${sk ? grupListesi(sk) : sekmeListesi()}`;
}
function sekmeListesi() {
  return `<h2>"Hepsi" ile birlikte çalışılan sekmeler</h2><p>İşaretini kaldırdığın sekme toplu çalışmaya girmez.</p><p class="kucuk soluk">Çubukta koyu kısım 4. kutu ve üstündeki, açık kısım ilk üç kutudaki kartlar. Boş kısım sırada bekliyor.</p><ul class="liste">${SEKMELER.map(s => {
    const ks = KARTLAR.filter(k => k.d === s.id);
    return `<li style="--r:${s.renk}"><label class="secim"><input type="checkbox" data-haric="${kac(s.id)}" ${S.haric.includes(s.id) ? '' : 'checked'}><span><strong>${kac(s.ad)}</strong> <span class="kucuk">${ks.filter(kutu).length} / ${ks.length} kutuda</span></span></label>${cubuk(ks)}<button class="duz" data-is="sekme" data-id="${kac(s.id)}">Ayrı çalış</button></li>`;
  }).join('')}</ul>`;
}
function grupListesi(s) {
  const adlar = [...new Set(KARTLAR.filter(k => k.d === s.id).map(k => k.g || 'Diğer'))];
  const notu = ad => s.gruplar.find(g => g.ad === ad)?.not;
  return `<h2>${kac(s.ad)} grupları</h2><p class="kucuk soluk">Çubukta koyu kısım 4. kutu ve üstündeki, açık kısım ilk üç kutudaki kartlar. Boş kısım sırada bekliyor.</p><ul class="liste">${adlar.map(ad => {
    const ks = KARTLAR.filter(k => k.d === s.id && (k.g || 'Diğer') === ad);
    return `<li style="--r:${s.renk}"><div><strong>${kac(ad)}</strong> <span class="kucuk">${ks.filter(kutu).length} / ${ks.length} kutuda</span>${notu(ad) ? `<div class="kucuk soluk">${kac(notu(ad))}</div>` : ''}</div>${cubuk(ks)}<button class="duz" data-is="grup" data-g="${kac(ad)}">Bu grubu çalış</button></li>`;
  }).join('')}</ul>
  <div class="sira" style="margin-top:18px"><button class="d" data-is="topluEkle">Bu sekmeye kart ekle</button>${s.benim ? '<button class="d sil" data-is="sekmeSil">Sekmeyi sil</button>' : ''}</div>`;
}

/* ---------- çalışma ---------- */
function basla(kartlar) {
  if (!kartlar.length) return bildir('Burada çekilecek kart yok.');
  oturum = { sira: kartlar.map(k => ({ id: k.id, yon: S.ayar.yon === 'karisik' ? (Math.random() < .5 ? 'en' : 'tr') : S.ayar.yon })), i: 0, ters: false, ilk: {}, gecmis: [] };
  if (bolum() !== 'calis') location.hash = 'calis'; else ciz();
  scrollTo(0, 0); ana.focus();
}
const simdiki = () => KART.get(oturum.sira[oturum.i]?.id);
// Bilinen kart bir ileri gider. Aynı gün ikinci kez bilinirse yerinde kalır ki kutular bir günde dolmasın.
function hedef(k, bildi) {
  if (!bildi) return 1;
  const p = S.ilerleme[k.id];
  if (!p) return 2;
  return p.s === bugun() ? p.b : Math.min(OGRENILDI, p.b + 1);
}
function kutuyaKoy(k, b) {
  const p = S.ilerleme[k.id] || { d: 0, y: 0, s: 0 };
  S.ilerleme[k.id] = { ...p, b, n: bugun() + (S.ayar.aralik[b - 1] || 0) };
}
function cevapla(bildi, zorla) {
  const k = simdiki(), o = oturum, oge = o.sira[o.i];
  if (!k) return;
  const g = gun();
  o.gecmis.push({ id: k.id, p: S.ilerleme[k.id], gun: { ...g }, sira: [...o.sira], ilk: { ...o.ilk } });
  const b = zorla || hedef(k, bildi);
  if (!S.ilerleme[k.id]) g.yeni++;
  g.bakilan++;
  kutuyaKoy(k, b);
  const p = S.ilerleme[k.id];
  p.s = bugun(); bildi ? p.d++ : p.y++;
  if (!(k.id in o.ilk)) o.ilk[k.id] = bildi;
  if (!bildi && !zorla) o.sira.splice(Math.min(o.sira.length, o.i + 6), 0, oge);   // biraz sonra yine sor
  o.i++; o.ters = false;
  yaz(); ciz();
}
function geriAl() {
  const o = oturum, x = o?.gecmis.pop();
  if (!x) return;
  if (x.p) S.ilerleme[x.id] = x.p; else delete S.ilerleme[x.id];
  S.gun = x.gun; o.sira = x.sira; o.ilk = x.ilk; o.i--; o.ters = false;
  yaz(); ciz();
}
function cevir() { if (!simdiki()) return; oturum.ters = !oturum.ters; $('.kart').classList.toggle('ters', oturum.ters); yuzAyarla(); dugmeCiz(); }
function yuzAyarla() { const [o, a] = document.querySelectorAll('.yuz'); o.inert = oturum.ters; a.inert = !oturum.ters; }
function calismaCiz() {
  while (oturum.i < oturum.sira.length && !simdiki()) oturum.sira.splice(oturum.i, 1);
  const k = simdiki(), o = oturum;
  if (!k) return ozetCiz();
  const s = sekme(k.d), yon = o.sira[o.i].yon, es = esler(k);
  const kafa = g => `<header><b>${kac(s.ad)}</b><span>${kac(g)}</span></header>`;   // grup adı anlamı ele verir, yalnızca arkada
  const dinle = '<button class="duz" data-is="dinle" style="align-self:start">Dinle</button>';
  const on = yon === 'en'
    ? `<div class="soz" lang="en">${kac(k.en)}</div>${dinle}`
    : `<div class="soz tr">${kac(k.tr)}</div>${es.length ? `<p class="es">Bu anlama gelen ${es.length + 1} kart var, aklına geleni say.</p>` : ''}`;
  const arka = `${yon === 'en' ? `<div class="soz tr">${kac(k.tr)}</div>` : `<div class="soz" lang="en">${kac(k.en)}</div>${dinle}`}
    ${k.ornek ? `<p class="ornek" lang="en">${kalin(k.ornek)}</p>${k.ceviri ? `<p>${kac(k.ceviri)}</p>` : ''}` : ''}
    ${k.not ? `<p class="es">${kac(k.not)}</p>` : ''}
    ${es.length ? `<p class="es"><strong>Aynı anlamda:</strong> <span lang="en">${es.map(e => kac(e.en)).join(', ')}</span></p>` : ''}`;
  ana.innerHTML = `<div class="calisma" style="--r:${s.renk}">
    <div class="ilerleme"><span>${o.i + 1} / ${o.sira.length}, ${kutu(k) ? 'şu an ' + (kutu(k) === OGRENILDI ? 'öğrenildi' : kutu(k) + '. kutuda') : 'yeni kart'}</span><button class="duz" data-is="bitir">Bitir</button></div>
    <div class="yol"><i style="width:${o.i / o.sira.length * 100}%"></i></div>
    <div class="kart ${o.ters ? 'ters' : ''}" data-is="cevir"><div>
      <div class="yuz">${kafa('')}<div class="govde">${on}</div></div>
      <div class="yuz arka">${kafa(k.g || '')}<div class="govde">${arka}</div></div>
    </div></div>
    <div id="dugmeler"></div></div>`;
  yuzAyarla(); dugmeCiz();
}
function dugmeCiz() {
  const k = simdiki(), h = hedef(k, true);
  $('#dugmeler').innerHTML = `<div class="cevap">${oturum.ters
    ? `<button class="h" data-is="bilemedim">Bilemedim<small>1. kutuya, birazdan yine sorulur</small></button><button class="e" data-is="bildim">Bildim<small>${h === kutu(k) ? (h === OGRENILDI ? 'öğrenildi olarak kalır' : h + '. kutuda kalır') : kutuya(h) + ', ' + neZaman(h)}</small></button>`
    : '<button class="c" data-is="cevir">Çevir</button>'}</div>
  <div class="alt"><button class="duz" data-is="geri" ${oturum.gecmis.length ? '' : 'disabled style="opacity:.4"'}>Geri al</button>
  <label>Elle kutuya koy <select id="kutuSec"><option value="">Seç</option>${[1, 2, 3, 4, 5, 6].map(b => `<option value="${b}">${kutuAdi(b)}</option>`).join('')}</select></label></div>
  <p class="kucuk soluk ipucu">Çevirdikten sonra sağa kaydır bildin, sola kaydır bilemedin.</p><p class="kucuk soluk klavye">Klavye: boşluk çevirir, 1 bilemedim, 2 bildim, Z geri alır, S okur.</p>`;
  $('.ipucu').hidden = !matchMedia('(pointer:coarse)').matches || !oturum.ters || Object.keys(S.ilerleme).length > 30;
  $('.klavye').hidden = !matchMedia('(hover:hover) and (pointer:fine)').matches;
}
function ozetCiz() {
  const ids = Object.keys(oturum.ilk), yan = ids.filter(i => !oturum.ilk[i]).map(i => KART.get(i)).filter(Boolean);
  ana.innerHTML = `<div class="calisma"><h1>${ids.length} kartın ${ids.length - yan.length} tanesini bildin</h1>
  <div class="sira" style="margin:20px 0 32px"><button class="d ana" data-is="bitir">Kutuya dön</button>${yan.length ? '<button class="d" data-is="yanlislar">Bilemediklerini tekrar çalış</button>' : ''}<button class="duz" data-is="geri">Son cevabı geri al</button></div>
  ${yan.length ? `<h2>Bilemediklerin</h2><ul class="liste ozet">${yan.map(k => `<li><strong lang="en">${kac(k.en)}</strong><span>${kac(k.tr)}</span></li>`).join('')}</ul>` : ''}</div>`;
}
function dinle(t) {
  if (!('speechSynthesis' in window)) return bildir('Bu tarayıcı sesli okumayı desteklemiyor.');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t.replace(/\.\.\./g, ',').replace(/[()]/g, ''));
  u.lang = 'en-GB'; u.rate = .9; speechSynthesis.speak(u);
}

/* ---------- kartlar ---------- */
const suz = { q: '', b: '', n: 100 };
function kartlarCiz() {
  ana.innerHTML = `<div class="bas"><h1>Kartlar</h1><div class="sira"><button class="d ana" data-is="kartEkle">Kart ekle</button><button class="d" data-is="topluEkle">Toplu ekle</button></div></div>
  <div class="suz"><input id="ara" type="search" placeholder="İngilizce ya da Türkçe ara" aria-label="Kart ara" value="${kac(suz.q)}">
  <select id="kutuSuz" aria-label="Kutuya göre süz"><option value="">Bütün kutular</option>${[0, 1, 2, 3, 4, 5, 6].map(b => `<option value="${b}" ${suz.b === String(b) ? 'selected' : ''}>${kutuAdi(b)}</option>`).join('')}</select></div>
  <div id="kl"></div>`;
  klCiz();
}
function klCiz() {
  const q = kucult(suz.q.trim()), q2 = suz.q.trim().toLowerCase(), a = S.ayar.sekme;
  const ks = KARTLAR.filter(k => (a === 'hepsi' || k.d === a) && (suz.b === '' || kutu(k) === +suz.b) && (!q || k.en.toLowerCase().includes(q2) || kucult(k.tr).includes(q)));
  $('#kl').innerHTML = `<p class="kucuk soluk">${ks.length} kart. Düzenlemek için karta dokun.</p><ul class="kl">${ks.slice(0, suz.n).map(k =>
    `<li><button data-is="duzenle" data-id="${kac(k.id)}" style="--r:${sekme(k.d).renk}"><b lang="en">${kac(k.en)}${k.yildiz ? ' <span role="img" aria-label="yıldızlı">★</span>' : ''}</b><span>${kac(k.tr)}</span><span class="kucuk">${kutuAdi(kutu(k))}</span></button></li>`).join('')}</ul>
  ${ks.length > suz.n ? '<button class="d" data-is="dahaCok">Daha fazla göster</button>' : ''}`;
}

/* ---------- pencereler ---------- */
const pen = $('#pencere');
function pencere(html) { pen.innerHTML = html; if (!pen.open) pen.showModal(); }
const sekmeSec = sec => `<label>Sekme<select id="fSekme">${SEKMELER.map(s => `<option value="${kac(s.id)}" ${s.id === sec ? 'selected' : ''}>${kac(s.ad)}</option>`).join('')}</select></label>`;
function kartPenceresi(k) {
  const d = k?.d || (S.ayar.sekme !== 'hepsi' ? S.ayar.sekme : SEKMELER[0]?.id);
  const al = (id, ad, v, zor) => `<label>${ad}<input id="${id}" value="${kac(v)}" ${zor ? 'required' : ''} autocomplete="off"></label>`;
  pencere(`<form class="form" id="kartForm" data-id="${kac(k?.id || '')}"><h2>${k ? 'Kartı düzenle' : 'Kart ekle'}</h2>
  ${k ? '' : sekmeSec(d)}
  <div class="iki">${al('fEn', 'İngilizce', k?.en, 1)}${al('fTr', 'Türkçe', k?.tr, 1)}</div>
  ${al('fOrnek', 'Örnek cümle', k?.ornek)}${al('fCeviri', 'Cümlenin çevirisi', k?.ceviri)}
  <div class="iki">${al('fGrup', 'Grup', k?.g)}${al('fNot', 'Not', k?.not)}</div>
  <div class="iki"><label>Kutu<select id="fKutu">${[0, 1, 2, 3, 4, 5, 6].map(b => `<option value="${b}" ${k && kutu(k) === b ? 'selected' : ''}>${kutuAdi(b)}</option>`).join('')}</select></label>
  <label class="secim" style="align-self:end"><input type="checkbox" id="fYildiz" ${k?.yildiz ? 'checked' : ''}> Yıldızlı, önce gelsin</label></div>
  <div class="sira"><button class="d ana">Kaydet</button><button type="button" class="d" data-is="kapat">Vazgeç</button>${k ? '<button type="button" class="d sil" data-is="kartSil">Kartı sil</button>' : ''}</div></form>`);
}
function kartKaydet(f) {
  const v = id => $('#' + id).value.trim(), eski = KART.get(f.dataset.id);
  const al = { en: v('fEn'), tr: v('fTr'), ornek: v('fOrnek'), ceviri: v('fCeviri'), g: v('fGrup') || 'Diğer', not: v('fNot'), yildiz: $('#fYildiz').checked };
  if (!al.en || !al.tr) return bildir('İngilizce ve Türkçe alanlarını doldur.');
  let k = eski;
  if (eski) {
    if (eski.benim) Object.assign(S.eklenen.find(x => x.id === eski.id), al); else S.duzenlenen[eski.id] = al;
  } else if (!(k = yeniKart(v('fSekme'), al))) return bildir('Bu sekmede bu kelime zaten var.');
  const b = +v('fKutu');
  if (b !== kutu(k)) b ? kutuyaKoy(k, b) : delete S.ilerleme[k.id];
  pen.close(); yaz(); kur(); ciz(); bildir('Kart kaydedildi.');
}
function yeniKart(d, al) {
  const id = kimlik(d, al.en);
  if (KART.has(id)) return null;
  const k = { ...al, id, d };
  if (S.silinen.includes(id)) { S.silinen = S.silinen.filter(x => x !== id); S.duzenlenen[id] = al; }
  else S.eklenen.push(k);
  KART.set(id, k);
  return k;
}
const TASLAK = ANAHTAR + '-taslak';
function topluPencere() {
  let t = ''; try { t = localStorage.getItem(TASLAK) || ''; } catch (e) { }
  pencere(`<form class="form" id="topluForm"><h2>Toplu kart ekle</h2>${sekmeSec(S.ayar.sekme)}
  <label for="fToplu">Her satıra bir kart: <strong>İngilizce = Türkçe</strong>. İstersen sonuna <strong>= örnek cümle = çevirisi</strong> ekle. Grup başlığı için satıra # ile başla.</label>
  <textarea id="fToplu" rows="9" placeholder="# Zaman edatları&#10;during = sırasında&#10;within = içinde = Results arrive within two days. = Sonuçlar iki gün içinde gelir.">${kac(t)}</textarea>
  <div class="sira"><button class="d ana">Kartları ekle</button><button type="button" class="d" data-is="kapat">Vazgeç</button></div></form>`);
}
function topluKaydet() {
  const d = $('#fSekme').value; let g = 'Diğer', n = 0, ayni = 0; const kalan = [];
  for (const satir of $('#fToplu').value.split('\n')) {
    const s = satir.trim(); if (!s) continue;
    if (s[0] === '#') { g = s.replace(/^#+\s*/, '') || 'Diğer'; continue; }
    const [en, tr, ornek = '', ceviri = ''] = s.split(/\s*[=\t]\s*/);
    if (!en || !tr) { kalan.push(satir); continue; }
    yeniKart(d, { en, tr, ornek, ceviri, g, not: '', yildiz: false }) ? n++ : ayni++;
  }
  yaz(); kur();
  try { kalan.length ? localStorage.setItem(TASLAK, kalan.join('\n')) : localStorage.removeItem(TASLAK); } catch (e) { }
  if (kalan.length) { $('#fToplu').value = kalan.join('\n'); bildir(`${n} kart eklendi. Kalan ${kalan.length} satırda = işareti ya da anlam eksik.`); }
  else { pen.close(); bildir(`${n} kart eklendi.${ayni ? ` ${ayni} kelime zaten vardı.` : ''}`); }
  ciz();
}
let onayIsi;
function onayla(baslik, metin, dugme, is) { onayIsi = is; pencere(`<div class="form"><h2>${kac(baslik)}</h2><p>${kac(metin)}</p><div class="sira"><button class="d sil" data-is="onay">${dugme}</button><button class="d" data-is="kapat">Vazgeç</button></div></div>`); }

/* ---------- mini test ---------- */
const testler = () => SEKMELER.filter(s => S.ayar.sekme === 'hepsi' || s.id === S.ayar.sekme).flatMap(s => s.gruplar.filter(g => g.test).map(g => ({ s, g, ad: s.id + ':' + g.ad })));
function testCiz() {
  const T = testler();
  ana.innerHTML = `<div class="bas"><div><h1>Mini test</h1><p>Boşluğa uyanı kutudan seç. Fiiller yalın halde, zamanı sen düşün.</p></div>${T.length > 1 ? '<button class="d ana buyuk" data-is="test" data-t="hepsi">Hepsini karışık çöz</button>' : ''}</div>
  ${T.length ? `<ul class="liste testler">${T.map(({ s, g, ad }) => { const r = S.testler[ad]; return `<li style="--r:${s.renk}"><div><strong>${kac(g.ad)}</strong> <span class="kucuk">${g.test.sorular.length} soru</span></div><span class="kucuk">${r ? `Son: ${r[0]} / ${r[1]} doğru` : 'Çözülmedi'}</span><button class="duz" data-is="test" data-t="${kac(ad)}">Çöz</button></li>`; }).join('')}</ul>` : '<p>Bu sekmede boşluk doldurma sorusu yok. Şimdilik Phrasal verb sekmesinde var.</p>'}`;
}
function testBasla(ad) {
  const T = testler().filter(t => ad === 'hepsi' || t.ad === ad);
  sinav = { ad, i: 0, sec: null, sonuc: [], sorular: T.flatMap(t => t.g.test.sorular.map(q => ({ ...q, s: t.s, havuz: karistir(t.g.test.havuz) }))) };
  if (ad === 'hepsi') sinav.sorular = karistir(sinav.sorular);
  ciz(); scrollTo(0, 0);
}
function sinavCiz() {
  const x = sinav, q = x.sorular[x.i];
  if (!q) {
    const y = x.sonuc.filter(r => !r.dogru);
    ana.innerHTML = `<div class="calisma"><h1>${x.sonuc.length} sorunun ${x.sonuc.length - y.length} tanesi doğru</h1>
    <div class="sira" style="margin:20px 0 32px"><button class="d ana" data-is="testBitir">Testlere dön</button>${y.some(r => r.k) ? '<button class="d" data-is="testKutu">Yanlışları 1. kutuya al</button>' : ''}</div>
    ${y.length ? `<h2>Yanlışların</h2><ul class="liste ozet">${y.map(r => `<li><strong lang="en">${kac(r.cevap)}</strong><span>${kac(r.k?.tr)}</span></li>`).join('')}</ul>` : ''}</div>`;
    return;
  }
  const k = KART.get(kimlik(q.s.id, q.cevap)), bitti = x.sec !== null;
  const [a, b] = q.soru.split('____');
  ana.innerHTML = `<div class="calisma" style="--r:${q.s.renk}"><div class="ilerleme"><span>${x.i + 1} / ${x.sorular.length}</span><button class="duz" data-is="testBitir">Bitir</button></div>
  <div class="yol"><i style="width:${x.i / x.sorular.length * 100}%"></i></div>
  <p class="soru" lang="en">${kac(a)}<span class="bos">${bitti ? kac(q.cevap) : '&nbsp;'}</span>${kac(b)}</p>
  <div class="havuz" lang="en">${q.havuz.map(h => `<button data-is="sec" data-h="${kac(h)}" ${bitti ? 'disabled' : ''} class="${bitti && h === q.cevap ? 'dogru' : bitti && h === x.sec ? 'yanlis' : ''}">${kac(h)}</button>`).join('')}</div>
  ${bitti ? `<div class="sonuc" role="status"><strong>${x.sec === q.cevap ? 'Doğru.' : 'Yanlış.'}</strong> <b lang="en">${kac(q.cevap)}</b>: ${kac(k?.tr)}${k?.ornek ? `<p class="ornek" lang="en">${kalin(k.ornek)}</p><p>${kac(k.ceviri)}</p>` : ''}</div>
  <div class="cevap"><button class="c" data-is="sonraki">${x.i + 1 < x.sorular.length ? 'Sonraki soru' : 'Sonucu gör'}</button></div>` : ''}</div>`;
  if (bitti) $('[data-is=sonraki]').focus({ preventScroll: true });
}

/* ---------- ayarlar ve yedek ---------- */
const cerceve = (() => { try { return self !== top; } catch (e) { return true; } })();
function ayarCiz() {
  const a = S.ayar;
  ana.innerHTML = `<h1>Ayarlar</h1><div class="ayar">
  <section><h2>Tempo</h2><label>Sıradan her gün kaç yeni kart açılsın<input id="aYeni" type="number" min="0" max="500" inputmode="numeric" value="${a.gunlukYeni}" style="max-width:140px;display:block"></label>
  <p>Kutudaki kartlar kaç gün sonra yeniden sorulsun</p><div class="araliklar">${a.aralik.map((v, i) => `<label class="kucuk">${i + 1}. kutu<input data-aralik="${i}" type="number" min="1" max="365" inputmode="numeric" value="${v}"></label>`).join('')}</div>
  <p class="kucuk soluk">Yeni aralıklar, kart bir sonraki cevabında uygulanır.</p></section>
  <section><h2>Yedek</h2><p>İlerlemen yalnızca bu tarayıcıda durur. Başka cihaza geçerken ya da tarayıcı verisini silmeden önce yedek al. ${S.yedek ? `Son yedek: ${new Date(S.yedek).toLocaleDateString('tr')}.` : 'Henüz yedek almadın.'}</p>
  <div class="sira">${cerceve ? '' : '<button class="d ana" data-is="yedekIndir">Yedeği indir</button>'}<button class="d" data-is="yedekKopya">Yedeği kopyala</button></div>
  <label>Yedek dosyasından geri yükle<input id="yDosya" type="file" accept=".json,application/json" style="display:block;margin-top:8px"></label>
  <label>Ya da kopyaladığın yedeği yapıştır<textarea id="yMetin"></textarea></label><div><button class="d" data-is="yedekYukle">Geri yükle</button></div></section>
  <section><h2>Temizlik</h2><div class="sira">${S.silinen.length ? `<button class="d" data-is="silineniGetir">Sildiğin ${S.silinen.length} hazır kartı geri getir</button>` : ''}<button class="d sil" data-is="sifirla">İlerlemeyi sıfırla</button></div></section></div>`;
}
function yedekAlindi() { S.yedek = Date.now(); yaz(); return JSON.stringify(S); }
function geriYukle(t) {
  let x; try { x = JSON.parse(t); } catch (e) { }
  if (!x || x.v !== 1 || !x.ilerleme) return bildir('Bu bir YDS kutusu yedeği değil.');
  onayla('Yedek geri yüklensin mi?', `Yedekte kutulara dağılmış ${Object.keys(x.ilerleme).length} kart var. Bu tarayıcıdaki ilerlemenin yerine geçer.`, 'Geri yükle', () => { S = birlestir(x); oturum = null; yaz(); kur(); ciz(); bildir('Yedek geri yüklendi.'); });
}

/* ---------- olaylar ---------- */
const IS = {
  sekme: e => { S.ayar.sekme = e.dataset.id; suz.n = 100; yaz(); ciz(); },
  sekmeEkle: () => pencere('<form class="form" id="sekmeForm"><h2>Sekme ekle</h2><label>Sekmenin adı<input id="fAd" required maxlength="40" placeholder="Edatlar" autocomplete="off"></label><div class="sira"><button class="d ana">Sekmeyi ekle</button><button type="button" class="d" data-is="kapat">Vazgeç</button></div></form>'),
  sekmeSil: () => { const s = sekme(S.ayar.sekme); onayla(`${s.ad} silinsin mi?`, 'Sekmedeki kartlar ve ilerlemeleri de silinir. Geri alınamaz.', 'Sekmeyi sil', () => {
    for (const k of S.eklenen) if (k.d === s.id) delete S.ilerleme[k.id];
    S.eklenen = S.eklenen.filter(k => k.d !== s.id); S.sekmeler = S.sekmeler.filter(x => x.id !== s.id); S.haric = S.haric.filter(x => x !== s.id);
    S.ayar.sekme = 'hepsi'; yaz(); kur(); ciz(); }); },
  yon: e => { S.ayar.yon = e.dataset.v; yaz(); ciz(); },
  bugun: () => { const K = kapsam(); basla([...karistir(K.filter(zamani)), ...yeniler(K, kalanYeni())]); },
  dahaYeni: () => basla(yeniler(kapsam(), 10)),
  siradan: () => basla(yeniler(kapsam(), 10)),
  karisik: () => basla(karistir(kapsam().filter(k => kutu(k))).slice(0, 20)),
  kutudan: e => basla(karistir(kapsam().filter(k => kutu(k) === +e.dataset.b))),
  grup: e => { const K = KARTLAR.filter(k => k.d === S.ayar.sekme && (k.g || 'Diğer') === e.dataset.g && (!S.ayar.yildizli || k.yildiz)); basla([...karistir(K.filter(k => kutu(k))), ...yeniler(K, 999)]); },
  cevir, bildim: () => cevapla(true), bilemedim: () => cevapla(false), geri: geriAl,
  dinle: () => dinle(simdiki().en),
  bitir: () => { oturum = null; ciz(); scrollTo(0, 0); },
  yanlislar: () => basla(Object.keys(oturum.ilk).filter(i => !oturum.ilk[i]).map(i => KART.get(i)).filter(Boolean)),
  kartEkle: () => kartPenceresi(), duzenle: e => kartPenceresi(KART.get(e.dataset.id)), topluEkle: topluPencere,
  kartSil: () => { const k = KART.get($('#kartForm').dataset.id); onayla(`${k.en} silinsin mi?`, k.benim ? 'Kart ve ilerlemesi silinir.' : 'Hazır kartları Ayarlar bölümünden geri getirebilirsin. İlerlemesi silinir.', 'Kartı sil', () => {
    if (k.benim) S.eklenen = S.eklenen.filter(x => x.id !== k.id); else { S.silinen.push(k.id); delete S.duzenlenen[k.id]; }
    delete S.ilerleme[k.id]; yaz(); kur(); ciz(); }); },
  dahaCok: () => { suz.n += 100; klCiz(); },
  kapat: () => pen.close(),
  onay: () => { pen.close(); onayIsi?.(); onayIsi = null; },
  test: e => testBasla(e.dataset.t),
  sec: e => { const q = sinav.sorular[sinav.i]; sinav.sec = e.dataset.h; sinav.sonuc.push({ cevap: q.cevap, dogru: q.cevap === e.dataset.h, k: KART.get(kimlik(q.s.id, q.cevap)) }); ciz(); },
  sonraki: () => { sinav.i++; sinav.sec = null; if (sinav.i >= sinav.sorular.length && sinav.ad !== 'hepsi') { S.testler[sinav.ad] = [sinav.sonuc.filter(r => r.dogru).length, sinav.sonuc.length]; yaz(); } ciz(); },
  testBitir: () => { sinav = null; ciz(); },
  testKutu: e => { let n = 0; for (const r of sinav.sonuc) if (!r.dogru && r.k) { kutuyaKoy(r.k, 1); S.ilerleme[r.k.id].n = bugun(); n++; } yaz(); e.disabled = true; bildir(`${n} kart 1. kutuda, bugün gelecek.`); },
  yedekIndir: () => { const u = URL.createObjectURL(new Blob([yedekAlindi()], { type: 'application/json' })), t = new Date(); const a = Object.assign(document.createElement('a'), { href: u, download: `yds-kutusu-yedek-${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, 0)}-${String(t.getDate()).padStart(2, 0)}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 1e3); ayarCiz(); },
  yedekKopya: () => navigator.clipboard.writeText(JSON.stringify(S)).then(() => { yedekAlindi(); ayarCiz(); bildir('Yedek kopyalandı. Bir nota yapıştırıp sakla.'); }).catch(() => bildir('Tarayıcı kopyalamaya izin vermedi.')),
  yedekYukle: () => geriYukle($('#yMetin').value),
  silineniGetir: () => { S.silinen = []; yaz(); kur(); ciz(); bildir('Kartlar geri geldi.'); },
  sifirla: () => onayla('İlerleme sıfırlansın mı?', 'Bütün kartlar sıraya döner. Eklediğin kartlar ve sekmeler kalır.', 'Sıfırla', () => { S.ilerleme = {}; S.testler = {}; S.gun = BOS().gun; oturum = null; yaz(); ciz(); bildir('İlerleme sıfırlandı.'); }),
};
document.addEventListener('click', e => { const d = e.target.closest('[data-is]'); if (d && !d.disabled && !(d.dataset.is === 'cevir' && Date.now() - kaydi < 400)) IS[d.dataset.is](d); });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'kartForm') kartKaydet(f);
  if (f.id === 'topluForm') topluKaydet();
  if (f.id === 'sekmeForm') {
    const ad = $('#fAd').value.trim(); if (!ad) return;
    if (SEKMELER.some(s => kucult(s.ad) === kucult(ad))) return bildir('Bu adda bir sekme var.');
    const id = 's' + Date.now().toString(36);
    S.sekmeler.push({ id, ad, renk: RENKLER[S.sekmeler.length % RENKLER.length] }); S.ayar.sekme = id; yaz(); kur(); ciz(); topluPencere();
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'ara') { suz.q = e.target.value; suz.n = 100; klCiz(); }
  if (e.target.id === 'fToplu') try { localStorage.setItem(TASLAK, e.target.value); } catch (x) { }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'yildizli') { S.ayar.yildizli = t.checked; yaz(); ciz(); }
  if (t.dataset.haric) { S.haric = S.haric.filter(x => x !== t.dataset.haric); if (!t.checked) S.haric.push(t.dataset.haric); yaz(); ciz(); }
  if (t.id === 'kutuSuz') { suz.b = t.value; klCiz(); }
  if (t.id === 'kutuSec' && t.value) cevapla(+t.value > 1, +t.value);
  if (t.id === 'aYeni') { S.ayar.gunlukYeni = Math.min(500, Math.max(0, parseInt(t.value) || 0)); t.value = S.ayar.gunlukYeni; yaz(); bildir('Kaydedildi.'); }
  if (t.dataset.aralik) { const v = Math.min(365, Math.max(1, parseInt(t.value) || 1)); S.ayar.aralik[t.dataset.aralik] = v; t.value = v; yaz(); bildir('Kaydedildi.'); }
  if (t.id === 'yDosya' && t.files[0]) t.files[0].text().then(geriYukle);
});
document.addEventListener('keydown', e => {
  if (!oturum || bolum() !== 'calis' || pen.open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || !simdiki()) return;
  const bas = e.key.toLowerCase(), dugmede = e.target.closest?.('button');
  if (bas === ' ' || bas === 'enter') { if (dugmede) return; e.preventDefault(); cevir(); }
  else if (bas === '1' && oturum.ters) cevapla(false);
  else if (bas === '2' && oturum.ters) cevapla(true);
  else if (bas === 'z') geriAl();
  else if (bas === 's' && (oturum.ters || oturum.sira[oturum.i].yon === 'en')) dinle(simdiki().en);
});
// Telefonda kaydırma: çevrilmiş kartı sağa at bildin, sola at bilemedin.
let dokun = null, kaydi = 0;
const kartiEgit = x => { const k = $('.kart'); if (k) k.style.transform = x ? `translateX(${x}px) rotate(${x / 40}deg)` : ''; };
ana.addEventListener('touchstart', e => { dokun = oturum?.ters && e.touches.length === 1 && e.target.closest('.kart') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
ana.addEventListener('touchmove', e => {
  if (!dokun) return;
  const x = e.touches[0].clientX - dokun.x, y = e.touches[0].clientY - dokun.y;
  if (!dokun.yatay && Math.abs(y) > 10 && Math.abs(y) > Math.abs(x)) { dokun = null; return kartiEgit(0); }
  if (Math.abs(x) > 10) dokun.yatay = true;
  if (dokun.yatay) { dokun.dx = x; kartiEgit(x); }
}, { passive: true });
ana.addEventListener('touchend', () => {
  const x = dokun?.dx || 0; if (dokun?.yatay) kaydi = Date.now();
  dokun = null; kartiEgit(0);
  if (Math.abs(x) > 90 && oturum?.ters) cevapla(x > 0);
});
ana.addEventListener('touchcancel', () => { dokun = null; kartiEgit(0); });
addEventListener('hashchange', () => { ciz(); scrollTo(0, 0); });
addEventListener('storage', e => { if (e.key === ANAHTAR) { oku(); kur(); if (!pen.open) ciz(); } });          // başka sekmede açıksa eşitle
document.addEventListener('toggle', e => { if (e.target.classList?.contains('nasil') && e.target.open !== S.ayar.aciklama) { S.ayar.aciklama = e.target.open; yaz(); } }, true);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !oturum && !sinav && !pen.open && bolum() === 'calis') ciz(); });   // gün değiştiyse tazele

function baslat() { oku(); kur(); navigator.storage?.persist?.().catch(() => { }); ciz(); }
