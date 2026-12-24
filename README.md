# YDS kutusu

Akademik fiiller (229), bağlaçlar (85) ve phrasal verb (126) için Leitner kutusu. Kurulum gerektirmez, düz HTML, CSS ve JavaScript.

## Yayın

Site GitHub Pages ile `main` dalından yayınlanır: https://mertcobn.github.io/YDS-LEITNER-4ME/

İlerleme GitHub'a gitmez, siteyi açtığın tarayıcıda (localStorage) kalır. Telefon ile bilgisayar arasında taşımak için Ayarlar bölümündeki yedeği kullan.

## Yeni sekme ekleme

**Siteden:** "Sekme ekle" de, kartları toplu yapıştır. Yalnızca o tarayıcıda durur, yedeğe girer.

**Dosyadan (kalıcı):** `desteler/edatlar.js` adında bir dosya oluştur:

```js
desteEkle({
  id: "edatlar",            // bir kez seç, sonra değiştirme: ilerleme buna bağlı
  ad: "Edatlar",
  renk: "#0b7a75",
  gruplar: [
    {
      ad: "Zaman",
      not: "İsteğe bağlı grup açıklaması",
      kartlar: [
        { en: "during", tr: "sırasında" },
        { en: "within", tr: "içinde", yildiz: true, ornek: "Results arrive **within** two days.", ceviri: "Sonuçlar iki gün içinde gelir.", not: "İsteğe bağlı" },
      ],
      // İsteğe bağlı mini test. cevap, havuzda ve kartlarda aynı yazılmalı.
      test: {
        havuz: ["during", "within"],
        sorular: [{ soru: "He slept ____ the film.", cevap: "during" }],
      },
    },
  ],
});
```

Sonra `index.html` içinde `desteler/edatlar.js` satırının başındaki `<!--` ve sonundaki `-->` işaretlerini kaldır.

Bir kartın ilerlemesi `id` ve `en` alanına bağlıdır. Anlamı, örneği, grubu değiştirebilirsin; `en` değişirse kart sıfırdan başlar.

## Dosyalar

| Dosya | İçinde ne var |
| --- | --- |
| `index.html` | Sayfa iskeleti ve deste listesi |
| `stil.css` | Görünüm |
| `uygulama.js` | Kutu mantığı, ekranlar, kayıt |
| `desteler/` | Kartlar, her sekme ayrı dosya |
