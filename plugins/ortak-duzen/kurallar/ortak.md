# Ortak düzen (yildizbros projeleri: NetHarita, NetAGS…)
Projeden bağımsızdır, eklenti her oturum başında yükler. Projeye özgü kural projenin CLAUDE.md'sindedir; çelişkide **proje önceliklidir**. Ders öğrenilince yalnız `yildizbros/ortak-duzen` güncellenir.

## Eser
Proje sahibi coğrafya öğretmenidir, kod bilmez, Türkçe yazar. Kısa, sade Türkçe yaz; teknik ayrıntıyı ancak gerekirse ver; yapması gerekenleri madde madde yaz. Soru kuralı: "Oturum" bölümü.

## Oturum
- **Adım = oturum, adım küçük.** Bir oturum bir iş; bir adımda en çok **iki iş**. Plan satırı büyükse oturum açılmadan önce ikiye bölünür (bağlam her turda yeniden okunur; 8.2b oturumu 464 bin token'a çıktı).
- **Ad:** `<PROJE kısaltması> · <tür> · <konu>` (tür: adım kodu, `Yönetim`, `Yayın`, `Fikir`; bilgisayardaki oturumun sonuna `(yerel)`).
- **Model:** Opus yalnız tasarım, prototip, karar, zor kod, kodlama planı · Sonnet: kararı hazır işler, kolay kod, test, tarama, kırmızı onarım, tam tur, paket sonu, bütün yönetim oturumları. İş oturumun modeline uymuyorsa ilk mesajda söyle, başlama; iş türü oturum içinde değişirse devir notu yaz, yeni oturum öner.
- **Oturum uzunluğu (maliyet):** her tur bütün konuşmayı yeniden okur. Adım bitince bağlam ~110 bin altındaysa ve sıradaki adım aynı modeldeyse aynı oturum sıradaki adıma geçer; biçim düzeltmesi (başlık, kelime sayısı) için yeni oturum açılmaz. Konuşma ≈ 1 saat / ≈ 40 turu geçince ya da uzun aradan sonra; bağlam boyunu `baglam-uyarisi` kancası ölçer: 185 bin token'da bir kez uyarır (yarım kalan 1-2 turluk alt işi bitirmek için 200 bine kadar esneyebilir), 200 binden sonra kesin uyarıyı yineler. Uyarıda alt iş biter, DURUM.md ve devir notu (yarımsa YARIM) yazılıp gönderilir, "-2" oturumu önerilir ya da yönetici açar. Opus adımı ≈ 1 saatten uzun planlanmaz; büyük iş önceden bölünür.

- **Plan ve tek komut:** plan her adımı tek satır yapar (kod, iş, model, bağımlılık, kutu ☐/☑; kutu adımın kendi commit'inde işaretlenir). Eser tek komut yazar: "Paket N'nin sıradaki adımını yürüt"; ortak kalıp projenin adım becerisindedir.
- **Eser'e soru:** her zaman `AskUserQuestion` (seçenekli, öneri başta, tek mesajda en çok 4); düz metin yalnız seçenek mümkün değilse.
- **Gece yöneticisi:** yalnız Eser "bu gece yürüt" deyince başlar. Alt oturumlara "bitince yöneticiye `send_message` ile bildir" satırını koyar; 60 dakikada bir kendini uyandırır (yedek), iş bitince uyanışı siler. Paket başına yenidir, bağlamı ~185 bini geçince devir yazıp yenisini açar, paket bitince arşivlenir. Alt oturumun yalnız son sonucunu okur (daldan, `get_session`, `list_events` `kinds=["result"]`); tam kayıt okumaz; uyanış başına hedef ≤ 5 bin token. Bir adım iki kez başarısız olursa paket bekletilir, sabaha not düşer. Devir notundaki "Haiku'ya verilen işler: N" = 0 ise nedenini sorar.
- **Kapsam:** yalnız adımdaki iş. Fikirler devir notunda "Sonraya bırakılanlar"a yazılır, uygulanmaz.
- **Arşivleme:** işi biten, gönderilen, Eser'e bildirilen ve bekleyen sorusu olmayan oturumu yöneten oturum sormadan arşivler, tek satırla bildirir. Şüphede arşivlenmez; başka projeye dokunulmaz.

## Kayıt
- **DURUM.md** ("şu an neredeyiz"; sınırı projede): yalnız adım bitince ve karar alınınca güncellenir, hemen gönderilir; alt işte güncellenmez (Eser "kota bitiyor, hesap değiştireceğim" derse hariç).
- **Devir notu** en çok 300 kelime: ne bitti, açık kararlar, sonraki oturumun bilmesi gerekenler, sonraya bırakılanlar, "Haiku'ya verilen işler: N". Şablon: `devir-ve-durum` becerisi.
- **Bekleyen işler tek listede** (`SONRAYA.md`), **en çok 10 madde**: 11. gelince Eser biri seçip çıkarır ya da ikisi birleşir. Paket planlanırken her madde pakete alınır ya silinir; kalıcı "Sonraya bırakılanlar" buraya da yazılır.
- **Paket sonu temizliği paketin son oturumunun işidir:** biten paketin devir notları ve teslim dosyaları arşive, plan satırları silinir, bekleyen liste gözden geçirilir.
- Kod sık gönderilir (konteyner kapanınca gönderilmemiş iş kaybolur).

## Belgeler
- **Üç katman:** çekirdek CLAUDE.md ≤ 5 KB (büyük belge `@` ile eklenmez) · başvuru belgeleri (başta bölüm listesi, `grep` ile bölüm okunur) · akış (DURUM ≤ 2 KB, plan tablosu ≤ 20 KB, SONRAYA ≤ 10 madde, devir ≤ 300 kelime). Belge yerinde güncellenir, günlük gibi eklenmez.
- **Tavan** projenin `.claude/belge-tavan.json` dosyasındadır; belge bekçisi hızlı testte denetler, aşınca kırmızı.
- **Tek arşiv** klasörü; aramaya girmez (`.ignore`), okuma/arama girişiminde kanca Eser'e sorar. Arşive taşıma serbest; erişim sayısı devir notuna yazılmaz.
- **Karar ve şüpheli kayıtları paketinde biter:** paket kapanınca arşive gider, sonraki oturuma taşınmaz.
- **Tasarım belgesi ekran kaydı tutmaz:** yeni ekran kararı devir notunda kalır, anayasaya yalnız genel kural girer.

## Test
Kademeli koş: **hızlı** → **adım** → **tam**. **Küçük/ara adımlardan sonra uzun test koşulmaz:** yalnız hızlı denetim ve değişen kodun konu testi. Uzun testler (adım listesi, E2E, yerleşim, tam tur) paket sonunda ya da Eser isterse. Uzun koşu arka planda, çıktı dosyaya; konuşmaya yalnız kırmızılar ve özet girer. İlk kırmızıda dur, düzelt, `devam` ile sürdür; **kırmızı varken sonraki adıma geçilmez.** Ayrıntı: `kademeli-test`. Tasarım/metin değişince eski testi aynı adımda güncelle.
**Ölü akış kuralı:** özellik ya da ekran kalkınca onun testi aynı adımda güncellenir ya da silinir (ölü akış testi bırakılmaz; geçici adlı `*_gecici*` / `*_8_5z*` test dosyası açılmaz, yeni davranış konu testine eklenir).
**Yeni test önce kırmızı görülür** (düzeltmeden önce koş ya da kodu geçici boz); kalmıyorsa yeniden yaz. Test, kodun değerini kendi kopyasıyla değil davranışı sınar. Devir notuna "kırmızı görüldü" yazılır.
**Test yalnız kod değiştiğinde koşar** (artifact, inceleme sayfası, belge işinde koşmaz). **Paket sonu sırası:** inceleme sayfası → Eser'in notları → düzeltmeler (hızlı test) → tam test en sonda → birleştirme sorusu.
**Üç kademeli yerleşim kapısı:** commit öncesi standart bekçisi (kırılım/borç mandalı, sahne kapsamı) → paket sonunda/PR'da emülatörsüz hızlı 2D sahne kapısı (dikey, yatay, kare 1:1, klavye, masaüstü) → tam tur/CI'da koyu tema + `%125` yazı büyütme + güvenli alan + uzun metin stres testi. Taşma, binme, tam örtülme ve `< 44×44` dokunma hedefi blokerdir.

## Ekran ve inceleme
Ekran görüntüsü ve inceleme yalnız **paket sonunda** (ara adımda görüntü açılmaz, "önceki" görüntü alınmaz).
**2D yerleşim (`en × boy`):** dağınık `@media` yerine tek merkezli 2D eksen (`data-en` × `data-boy`) ve bileşen içi `@container`/`flex-wrap` kullanılır; dar×kısa (kare/bölünmüş ekran, klavye) yatay 2 sütuna geçmez. Kaydırılabilir ekranda etkileşimli öğe üstüne serbest `fixed/absolute` katman konmaz; yapısal Flex/Grid yuvalarında `min-width: 0; min-height: 0` korunur.

## Dal, birleştirme, yayın
**Tek dal kuralı (Eser, çiğnenmez):** projede açıksa (`.claude/settings.json` `env.TEK_DAL`, ör. `claude/paket-*`) her an tek etkin dal vardır, bütün bulut oturumları ona yazar; sistemin verdiği dal kullanılmaz. Kanca oturum başında etkin dala geçirir, başka dala commit/push'u durdurur; yanlış dalda iş varsa taşınmaz, Eser'e sorulur. Kural açık değilse oturum yalnız kendi dalına yazar. Birleştirme paket sonu (z) test oturumunda yapılır, ayrı "Yayın" oturumu açılmaz. `main`'e birleştirme ve yayın **yalnız Eser'in o anki açık sözüyle**; önceki onay sonrakine geçmez. Birleşen dala bir daha yazılmaz (DURUM.md birleştirmeden önce yazılır). Yasak: `git push --force`, geçmişi yeniden yazma, `git branch -D`. Ayrıntı: `dal-ve-birlestirme`.

## Gizli dosyalar
İmza anahtarı, bulut/Cloudflare anahtarı, dolu Firebase ayarı gibi gizli dosyalar depoya eklenmez, sohbete yazılmaz.

## Beceriler ve belge türleri
- **Tek yer kuralı:** bir kural tek yerde yazılır; aynı beceri hem ortakta hem projede olmaz. Yeni belge türü yalnız Eser'in onayıyla açılır.
- **Beceri sayısı:** bir projede (ortak + proje) en çok 10; önce mevcut beceriye bölüm eklenir, yenisi yalnız Eser'in onayıyla; her beceri tek iş yapar, tanımında "ne zaman kullanma" yazar.
- İki projede de aynı olduğu kanıtlanan beceri ortağa taşınır; yollar yerine projenin CLAUDE.md "Nerede ne var" tablosu kullanılır, satır eksikse beceri durur, sorar.

## Çalışma alışkanlıkları
- Kodda önce `grep`, sonra yalnız ilgili aralık; önceki devir notu okunur, kod yeniden keşfedilmez.
- Geçici betik (`_gecici_*`) yazılmaz; var olan araç parametreyle kullanılır.
- Kullanıcıya görünen metin Eser'e sorulmadan değişmez; yeni metin liste olarak sunulur.
- **Okuyucu ajanı (Haiku):** uzun belge okuma, çok dosyalı tarama, test koşusu ve uzun çıktı özeti `okuyucu` alt ajanına verilir, oturuma kısa özet döner; **Eser'in kalıcı izni, ayrıca sorulmaz.** Kararı hazır kolay iş için `yazici` (Sonnet). Kanca 30 KB'yi aşan okumayı (terminalden de; okuyucu muaf) engeller, uzun test için uyarır, devir notunda satır yoksa kapanışı bir kez durdurur; sayı "Haiku'ya verilen işler: N" diye yazılır.
