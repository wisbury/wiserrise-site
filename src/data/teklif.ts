/**
 * E-posta teklif sayfası (WR-20261221-005, Padişah 21.12).
 * Yalnız olumlu e-posta cevabından ve video analizden sonra, e-postayla gönderilir; WhatsApp'ta kullanılmaz.
 * Metin yayımlanmış yerel SEO sayfalarından (12 haftalık program) ve onaylı teklif cümlelerinden (bölge tekeli,
 * 90 gün sözü) gelir.
 *
 * ONAY KAPISI: fiyat, randevu ve ödeme bağlantısı Padişah onayı bekliyor. null olan her alan sayfada görünür yer
 * tutucu olur. Yer tutucu varken ÜRETİM DERLEMESİ bu sayfaları hiç üretmez (getStaticPaths boş döner), yalnız
 * `astro dev` önizlemesinde görünür. Değerler onaylanınca buraya yazılır.
 */
export type TeklifDil = 'tr' | 'de';
export type TeklifVaryant = 'ilk3' | 'ilksayfa';

export const TEKLIF_ONAY: Record<'fiyat' | 'randevu' | 'odeme', Record<TeklifDil, string | null>> = {
  fiyat: { tr: 'Aylık 12.900 TL', de: '790 € pro Monat' }, // Padişah 22.12
  randevu: { tr: 'https://calendar.app.google/bXk4yvNyTGU8BE2w6', de: 'https://calendar.app.google/bXk4yvNyTGU8BE2w6' }, // Padişah 22.12, iki dilde aynı
  odeme: { tr: 'https://buy.stripe.com/9B6cN42Ss4CgclT9og4ow05', de: 'https://buy.stripe.com/28EfZgakU0m00Db7g84ow06' }, // Kâtib 22.12 (canlı Wiserrise Stripe): TR ₺12.900/ay, DE 790 €/ay; KDV ibaresi yok (Padişah 22.12)
};

export const VARYANT_SLUG: Record<TeklifDil, Record<TeklifVaryant, string>> = {
  tr: { ilk3: 'ilk-3', ilksayfa: 'ilk-sayfa' },
  de: { ilk3: 'top-3', ilksayfa: 'erste-seite' },
};

export function eksikler(dil: TeklifDil): string[] {
  return (['fiyat', 'randevu', 'odeme'] as const).filter((k) => {
    const v = TEKLIF_ONAY[k][dil];
    return !v || (k !== 'fiyat' && !/^https:\/\//.test(v));
  });
}

/** Üretimde yalnız eksiksizse sayfa üretilir; geliştirmede yer tutucuyla önizlenir. */
export function sayfalar(dil: TeklifDil, gelistirme: boolean) {
  if (!gelistirme && eksikler(dil).length) return [];
  return (Object.keys(VARYANT_SLUG[dil]) as TeklifVaryant[]).map((v) => ({
    params: { varyant: VARYANT_SLUG[dil][v] },
    props: { varyant: v },
  }));
}

type Metin = {
  title: string;
  description: string;
  eyebrow: string;
  h1: Record<TeklifVaryant, string>;
  soz: Record<TeklifVaryant, string>;
  ilkeler: { baslik: string; metin: string | null }[];
  programBaslik: string;
  programGiris: string;
  program: { hafta: string; metin: string }[];
  programSon: string;
  fiyatBaslik: string;
  randevu: string;
  odeme: string;
  not: string;
  yerTutucu: Record<'fiyat' | 'randevu' | 'odeme', string>;
  onayBekliyor: string;
};

export const METIN: Record<TeklifDil, Metin> = {
  tr: {
    title: 'Teklif | Wiserrise',
    description: 'Bölgenizde yalnız sizinle çalışıyoruz. Hedefe ulaşana kadar ödeme durur.',
    eyebrow: 'TEKLİF',
    h1: {
      ilk3: "Bölgenizde yalnız sizinle çalışıp sizi Google Haritalar'da ilk 3'e taşıyoruz.",
      ilksayfa: "Bölgenizde yalnız sizinle çalışıp sizi Google'da ilk sayfaya taşıyoruz.",
    },
    soz: {
      ilk3: "90 günde ilk 3'e girmezseniz, girene kadar ödeme durur.",
      ilksayfa: '90 günde ilk sayfaya çıkmazsanız, çıkana kadar ödeme durur.',
    },
    ilkeler: [
      { baslik: 'Bölgede tek işletme', metin: 'Aynı bölgede ve aynı sektörde yalnız bir işletmeyle çalışırız. Rakibinizle çalışmayız.' },
      { baslik: 'Hedefe kadar ödeme durur', metin: null }, // soz[varyant]
      { baslik: 'Bölgenizden ölçüm', metin: 'Sırayı tek noktadan değil, çevrenizin farklı noktalarından ölçeriz. Yaptığımız işleri her hafta raporda görürsünüz.' },
    ],
    programBaslik: 'İlk 12 hafta',
    programGiris: 'Her işletmede aynı sırayla ilerliyoruz. Ölçmeden hiçbir şeye dokunmuyoruz.',
    program: [
      { hafta: '1-2. hafta, ölçüm.', metin: 'Bölgenizden başlangıç ölçümünü alırız. Profilinizi, rakiplerinizle kategori ve yorum farkınızı, sitenizin teknik durumunu ve adınızın geçtiği dizinleri çıkarırız.' },
      { hafta: '3-4. hafta, kök düzeltmeler.', metin: 'Kategori ve hizmet yapısını düzeltir, sitenin Google’a açılmasını engelleyen hataları ve dizinlerdeki tutarsız yazımları temizleriz.' },
      { hafta: '5-8. hafta, üretim.', metin: 'Eksik hizmet sayfalarını yazarız. Profil gönderi takvimi ve yorum isteme akışı devreye girer.' },
      { hafta: '9-12. hafta, sıkılaştırma.', metin: 'Ölçümde geride kalan bölgelere yükleniriz. Site içi linkleri toparlar, rakiplerin hamlelerine cevap veririz.' },
    ],
    programSon: 'Program bitince iş bitmez. Rakipleriniz de çalışıyor, yorum ve gönderi akışı durursa sıra geri kayar.',
    fiyatBaslik: 'Paket ve fiyat',
    randevu: 'Uygun bir saat seçin',
    odeme: 'Ödemeye geçin',
    not: 'Sorunuz olursa e-postamıza cevap yazmanız yeterli.',
    yerTutucu: { fiyat: '[FİYAT: Padişah onayı]', randevu: '[RANDEVU BAĞLANTISI]', odeme: '[ÖDEME BAĞLANTISI]' },
    onayBekliyor: 'Önizleme: yer tutucular onaydan sonra dolar, bu haliyle yayına çıkmaz.',
  },
  de: {
    title: 'Angebot | Wiserrise',
    description: 'In Ihrer Gegend arbeiten wir nur mit Ihnen. Bis zum Ziel pausiert die Zahlung.',
    eyebrow: 'ANGEBOT',
    h1: {
      ilk3: 'In Ihrer Gegend arbeiten wir nur mit Ihnen und bringen Sie in die Google-Maps-Top-3.',
      ilksayfa: 'In Ihrer Gegend arbeiten wir nur mit Ihnen und bringen Sie auf Googles erste Seite.',
    },
    soz: {
      ilk3: 'Ab Tag 90 ohne Top 3 pausiert die Zahlung bis zum Ziel.',
      ilksayfa: 'Ab Tag 90 ohne Ergebnis pausiert die Zahlung bis zum Ziel.',
    },
    ilkeler: [
      { baslik: 'Nur ein Betrieb pro Gegend', metin: 'In Ihrer Gegend und Branche arbeiten wir nur mit einem Unternehmen. Mit Ihren Wettbewerbern arbeiten wir nicht.' },
      { baslik: 'Zahlung pausiert bis zum Ziel', metin: null },
      { baslik: 'Messung in Ihrem Umkreis', metin: 'Wir messen nicht an einem Punkt, sondern an vielen Punkten in Ihrem Umkreis. Was wir tun, sehen Sie jede Woche im Bericht.' },
    ],
    programBaslik: 'Die ersten 12 Wochen',
    programGiris: 'Wir gehen bei jedem Unternehmen in derselben Reihenfolge vor. Bevor wir gemessen haben, ändern wir nichts.',
    program: [
      { hafta: 'Woche 1-2, Messung.', metin: 'Wir nehmen die Ausgangsmessung in Ihrem Umkreis auf. Wir erfassen Ihr Profil, den Abstand zu Ihren Wettbewerbern bei Kategorien und Rezensionen, den technischen Zustand Ihrer Website und die Verzeichnisse, in denen Ihr Unternehmen steht.' },
      { hafta: 'Woche 3-4, Grundprobleme beheben.', metin: 'Wir korrigieren Kategorien und Leistungen im Profil und beseitigen Fehler, die Google den Zugang zur Website versperren, sowie uneinheitliche Schreibweisen in Verzeichnissen.' },
      { hafta: 'Woche 5-8, Inhalte.', metin: 'Wir schreiben die fehlenden Leistungsseiten. Der Beitragsplan für das Profil und die Routine für Bewertungsanfragen laufen an.' },
      { hafta: 'Woche 9-12, Nachschärfen.', metin: 'Wir konzentrieren uns auf die Gegenden, in denen die Messung noch schwach ist, ordnen die internen Links und reagieren auf das, was Ihre Wettbewerber tun.' },
    ],
    programSon: 'Nach den 12 Wochen ist die Arbeit nicht vorbei. Ihre Wettbewerber bleiben auch nicht stehen, und wenn keine neuen Rezensionen und Beiträge mehr dazukommen, rutschen Sie wieder ab.',
    fiyatBaslik: 'Paket und Preis',
    randevu: 'Termin wählen',
    odeme: 'Zur Zahlung',
    not: 'Bei Fragen antworten Sie einfach auf unsere E-Mail.',
    yerTutucu: { fiyat: '[PREIS: Freigabe ausstehend]', randevu: '[TERMIN-LINK]', odeme: '[ZAHLUNGS-LINK]' },
    onayBekliyor: 'Vorschau: Platzhalter werden nach der Freigabe gefüllt, so geht die Seite nicht online.',
  },
};
