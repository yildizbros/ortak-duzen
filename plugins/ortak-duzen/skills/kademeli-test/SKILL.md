---
name: kademeli-test
description: Test koşarken ya da yazarken (adım sonu, değişiklik sonrası, "testleri koş") ve ekran yerleşimi (CSS) kodlamadan önce kullan. Kademeli düzeni uygular: hızlı, adım, tam; uzun testi arka planda koşma; ilk kırmızıda durup `devam` ile sürdürme. Projenin test koşucusu varsa onu kullanır.
---
# Kademeli test
1. **Hızlı:** hızlı denetim (standart bekçi + tip denetimi) ve değişen kodun konu testi.
2. **Adım:** hızlı + adımın kendi listesi.
3. **Tam:** bütün testler. Bütün ekranı gezen uzun testler yalnız burada.
**Ne zaman:** küçük/ara adımlardan sonra uzun test koşulmaz: yalnız hızlı denetim ve değişen kodun konu testi. Uzun testler (adım listesi, E2E, yerleşim, tam tur) paket sonunda ya da Eser isterse. Test yalnız kod değiştiğinde koşar (artifact, inceleme sayfası, belge işinde koşmaz). Paket sonu sırası `ortak.md` "Test". Projenin kendi test zamanı kuralı varsa o geçerlidir.
Kurallar:
- Projenin koşucusunu kullan (NetHarita: `kaynak/araclar/test_calistir.mjs hizli|adim <NN>|konu <ad>|devam|tam`); yoksa `package.json` betikleri.
- **Uzun koşuyu arka planda başlat**; beklerken devir notunu ve belgeleri yaz. Çıktıyı dosyaya yönlendir, `tail` ile yalnız son ~20 satırı göster; hata varsa yalnız hatalı testin ayrıntısına bak (test koşusunu ve uzun günlük okumayı küçük model alt ajanına ver, kısa özet dönsün).
- **Konuşmaya yalnız kırmızılar ve tek satır özet girer;** uzun günlük dosyada kalır.
- **İlk yeni kırmızıda dur,** nedenini düzelt, baştan değil `devam` ile sürdür (geçen, dosyası değişmeyen testler tekrar koşmaz).
- **Kırmızı varken sonraki adıma geçme.** Düzeltilemezse dur, Eser'e sor. Bilinen-kırmızı listesine yalnız Eser'in kararıyla, düzeltileceği adım yazılarak eklenir.
- Davranış, kimlik ya da metin değişince onu arayan testleri (`grep`) bul ve aynı adımda güncelle.
- **Yeni test önce kırmızı görülür** (düzeltmeden önce koş ya da kodu geçici boz); kalmıyorsa yeniden yaz. Test, kodun değerini kendi kopyasıyla değil davranışı sınar. Devir notuna "kırmızı görüldü" yazılır.
- Tasarım/metin değişince eski testi aynı adımda güncelle.
- **Ölü akış bırakma:** özellik ya da ekran kalkınca onun testi aynı adımda güncellenir/silinir; kodda kalmayan `data-testid` arayan test bırakılmaz; geçici adlı (`*_gecici*`, `*_8_5z*`) test dosyası açılmaz.
- **Testte veriden gelen sayı** (harita, yer, kilit sayısı) sabit yazılmaz; veriden okunur.
- **Yeni test dosyası açma;** yeni davranış konu testine bölüm olur (geçici/adım adlı test dosyası açılmaz), sığmazsa Eser'e sor.
- **Adım yalnız kendi davranışını sınar;** bütün ekranı gezen taramalar yalnız tam turda.
- **Aynı konudaki küçük maddeler tek dalda;** aralarında yalnız hızlı denetim, uzun test sonda bir kez.
- **Borç ve bilinen-kırmızı listesi yalnız kısalır;** ekleme yalnız Eser'in onayıyla.
- Koşudan sonra üretilmiş dosyaları geri al; `git status` temiz olmalı.
- Devir notuna sayı özetini yaz (kaç test, süre) ve "Haiku'ya verilen işler: N" satırını doldur.

## Yerleşim (ekran kodu)
- **Üç kademeli yerleşim kapısı:** commit öncesi standart bekçisi (kırılım/borç mandalı, sahne kapsamı) → paket sonunda/PR'da emülatörsüz hızlı 2D sahne kapısı (dikey, yatay, kare 1:1, klavye, masaüstü) → tam tur/CI'da koyu tema + `%125` yazı büyütme + güvenli alan + uzun metin stres testi. Taşma, binme, tam örtülme ve `< 44×44` dokunma hedefi blokerdir.
- **2D yerleşim (`en × boy`):** dağınık `@media` yerine tek merkezli 2D eksen (`data-en` × `data-boy`) ve bileşen içi `@container`/`flex-wrap` kullanılır; dar×kısa (kare/bölünmüş ekran, klavye) yatay 2 sütuna geçmez. Kaydırılabilir ekranda etkileşimli öğe üstüne serbest `fixed/absolute` katman konmaz; yapısal Flex/Grid yuvalarında `min-width: 0; min-height: 0` korunur.

(Claude'da: uzun koşu arka planda `run_in_background`, günlük okuma `okuyucu` ajanına.)

**Ne zaman kullanma:** test koşmayan ve yerleşim kodlamayan işte (belge, devir notu) ve proje kendi koşucusunu şart koşmuşsa onun kuralı önceliklidir.
