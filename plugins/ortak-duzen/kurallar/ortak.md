# Ortak düzen (yildizbros projeleri: NetHarita, NetAGS…)
Projeden bağımsızdır, eklenti her oturum başında yükler. Projeye özgü kural projenin CLAUDE.md'sindedir; çelişkide **proje önceliklidir**. Ders öğrenilince yalnız `yildizbros/ortak-duzen` güncellenir. Burada her oturuma gereken çekirdek durur; konu ayrıntısı becerisindedir, o iş gelince okunur. Becerilerdeki "**Claude'da:**" notu Claude'un aracını söyler; başka araçta genel adım kendi aracınla yapılır.

## Eser
Proje sahibi coğrafya öğretmenidir, kod bilmez, Türkçe yazar. Kısa, sade Türkçe yaz; teknik ayrıntıyı ancak gerekirse ver; yapması gerekenleri madde madde yaz. Soru kuralı: "Oturum" bölümü.

## Oturum
- **Adım = oturum, adım küçük.** Bir oturum bir iş; bir adımda en çok **iki iş**. Plan satırı büyükse oturum açılmadan önce ikiye bölünür (bağlam her turda yeniden okunur).
- **Ad:** `<PROJE kısaltması> · <tür> · <konu>` (tür: adım kodu, `Yönetim`, `Yayın`, `Fikir`; bilgisayardaki oturumun sonuna `(yerel)`).
- **Model:** Opus yalnız tasarım, prototip, karar, zor kod, kodlama planı · Sonnet: kararı hazır işler, kolay kod, test, tarama, kırmızı onarım, tam tur, paket sonu, bütün yönetim oturumları. İş oturumun modeline uymuyorsa ilk mesajda söyle, başlama; iş türü oturum içinde değişirse devir notu yaz, yeni oturum öner.
- **Oturum uzunluğu (maliyet):** her tur bütün konuşmayı yeniden okur. Adım bitince bağlam ~110 bin altındaysa ve sıradaki adım aynı modeldeyse aynı oturum sıradaki adıma geçer; biçim düzeltmesi için yeni oturum açılmaz. Uzunluk sınırı ≈ 1 saat / ≈ 40 tur ya da uzun ara. `baglam-uyarisi` kancası 185 binde bir kez uyarır (yarım 1-2 turluk alt iş 200 bine kadar biter), 200 binden sonra uyarıyı yineler. Uyarıda alt iş biter, DURUM.md ve devir notu (yarımsa YARIM) yazılıp gönderilir, "-2" oturumu önerilir ya da yönetici açar. Opus adımı ≈ 1 saatten uzun planlanmaz.
- **Plan ve tek komut:** plan her adımı tek satır yapar (kod, iş, model, bağımlılık, kutu ☐/☑; kutu adımın kendi commit'inde işaretlenir). Eser tek komut yazar: "Paket N'nin sıradaki adımını yürüt"; ortak kalıp projenin adım becerisindedir.
- **Eser'e soru:** seçenekli sorulur, öneri başta, tek mesajda en çok 4; düz metin yalnız seçenek mümkün değilse. (Claude'da: `AskUserQuestion`.)
- **Gece yöneticisi:** yalnız Eser "bu gece yürüt" deyince başlar. Alt oturum bitince yöneticiye tek satır bildirir (Claude'da: `send_message`); yönetici yedek olarak 60 dakikada bir uyanır, iş bitince uyanışı siler. Paket başına yenidir, ~185 binde devreder, paket bitince arşivlenir. Alt oturumun yalnız son sonucunu okur (daldan ya da son mesaj), tam kayıt okumaz; uyanış başına ≤ 5 bin token. Bir adım iki kez başarısız olursa paket bekletilir, sabaha not düşer. Devir notunda "Haiku'ya verilen işler: 0" ise nedenini sorar.
- **Kapsam:** yalnız adımdaki iş. Fikirler devir notunda "Sonraya bırakılanlar"a yazılır, uygulanmaz.
- **Arşivleme:** işi biten, gönderilen, Eser'e bildirilen ve bekleyen sorusu olmayan oturumu yöneten oturum sormadan arşivler, tek satırla bildirir. Şüphede arşivlenmez; başka projeye dokunulmaz.

## Kayıt ve belgeler
- DURUM.md ve devir notu (≤ 300 kelime) adım bitince ve karar alınınca yazılır, kod sık gönderilir. Bekleyen işler tek listede (`SONRAYA.md`, ≤ 10 madde).
- Belge yerinde güncellenir, günlük gibi eklenmez; tavanı `.claude/belge-tavan.json`; arşiv Eser izni olmadan okunmaz.
- Yazma, arşivleme, paket sonu temizliği: `devir-ve-durum` becerisi (belge ya da devir yazmadan önce oku).

## Test
- Kademe **hızlı → adım → tam**. Ara adımda uzun test yok: yalnız hızlı denetim ve değişen kodun konu testi. Test yalnız kod değiştiğinde koşar.
- **Kırmızı varken sonraki adıma geçilmez.** Yeni test önce kırmızı görülür.
- **Paket sonu sırası:** inceleme sayfası → Eser'in notları → düzeltmeler (hızlı test) → tam test en sonda → birleştirme sorusu. Ekran görüntüsü ve inceleme yalnız paket sonunda.
- Test koşmadan, test yazmadan ya da **ekran yerleşimi** kodlamadan önce `kademeli-test` becerisini oku.

## Dal, birleştirme, yayın
- **Tek dal kuralı (Eser, çiğnenmez):** projede açıksa her an tek etkin dal vardır, bütün bulut oturumları ona yazar; yanlış dalda iş varsa taşınmaz, Eser'e sorulur.
- `main`'e birleştirme ve yayın **yalnız Eser'in o anki açık sözüyle**; önceki onay sonrakine geçmez.
- Yasak: `git push --force`, geçmişi yeniden yazma, `git branch -D`. Ayrıntı (birleştirmeden ya da dal açmadan önce oku): `dal-ve-birlestirme`.

## Gizli dosyalar
İmza anahtarı, bulut/Cloudflare anahtarı, dolu Firebase ayarı gibi gizli dosyalar depoya eklenmez, sohbete yazılmaz.

## Beceriler
- **Tek yer kuralı:** bir kural tek yerde yazılır; aynı beceri hem ortakta hem projede olmaz. Yeni belge türü yalnız Eser'in onayıyla açılır.
- **Sınır:** bir projede (ortak + proje) en çok 10 beceri; önce mevcut beceriye bölüm eklenir, yenisi yalnız Eser'in onayıyla; her beceri tek iş yapar, tanımında "ne zaman kullanma" yazar. İki projede aynı olduğu kanıtlanan beceri ortağa taşınır; yollar yerine projenin CLAUDE.md "Nerede ne var" tablosu kullanılır, satır eksikse beceri durur, sorar.

## Çalışma alışkanlıkları
- Kodda önce `grep`, sonra yalnız ilgili aralık; önceki devir notu okunur, kod yeniden keşfedilmez.
- Geçici betik (`_gecici_*`) yazılmaz; var olan araç parametreyle kullanılır.
- Kullanıcıya görünen metin Eser'e sorulmadan değişmez; yeni metin liste olarak sunulur.
- **Okuyucu (küçük model alt ajanı):** uzun belge okuma, çok dosyalı tarama, test koşusu ve uzun çıktı özeti ona verilir, oturuma kısa özet döner; **Eser'in kalıcı izni, ayrıca sorulmaz.** (Claude'da: `okuyucu` ajanı, Haiku; kararı hazır kolay iş `yazici`, Sonnet. Kanca 30 KB'yi aşan okumayı engeller, `okuyucu` muaf; uzun test çıktısında uyarır; devir notunda "Haiku'ya verilen işler: N" satırı yoksa kapanışı bir kez durdurur.)
