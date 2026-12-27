---
name: devir-ve-durum
description: Adım bitince ya da karar alınınca devir notu yazarken, DURUM.md güncellerken, belge yazarken/arşivlerken ve paket sonu temizliğinde kullan. Şablonu, güncelleme zamanını ve belge kurallarını verir.
---
# Devir notu ve DURUM.md
**DURUM.md** ("şu an neredeyiz"): adım bitince ve karar alınınca güncelle, hemen gönder. "Çalışan" satırı yok; alt işte yazma. İstisna: Eser "kota bitiyor, hesap değiştireceğim" derse her alt işte de yaz. Biten işleri sil (izi devir notunda ve git'te); kalıcı kararı sabit belgeye taşı. Projenin boyut sınırına uy.

**Devir notu** (projenin devir klasörüne, en çok 300 kelime; yalnız güncel durum, ara güncelleme eski satırın yerine yazılır): ne bitti, açık kararlar, sonraki oturumun bilmesi gerekenler, sonraya bırakılanlar, Haiku satırı. Projenin kendi şablonu varsa o kullanılır; proje yalnız ek başlık sayıyorsa bu şablona eklenir:
```
# Devir notu: <adım> (<tarih>)
**Durum:** bitti / yarım (neden) · **Dal / commit:** ...
## Yapılanlar
## Sabit dosyalarda değişen  (ne değişti ya da "yok")
## Bilerek yapılmayanlar / Sonraya bırakılanlar
## Test sonuçları  (sayılar, süre; "Test sayısı: önce → sonra", "Borç: önce → sonra")
**Haiku'ya verilen işler:** N  (0 ise nedeni; gece yöneticisi bitişte bu satıra bakar)
## Sonraki oturuma uyarılar ve açık kararlar
## Eser'in yapacakları  (madde madde)
```
Son mesaj Eser'e: ne değişti (3–5 madde), test sonucu, Eser'in yapacakları (madde madde).

**Sabit belgeler** yerinde güncellenir: sona günlük eklenmez, kalkan cümle silinir.
**Plan kutusu** (☐ → ☑) adımın kendi commit'indedir; DURUM.md yalnız "sıradaki" değiştiyse.
**Bekleyen işler tek listede** (`SONRAYA.md`), **en çok 10 madde**: 11. gelince Eser biri seçip çıkarır ya da ikisi birleşir. Paket planlanırken her madde pakete alınır ya silinir; kalıcı "Sonraya bırakılanlar" buraya da yazılır.
**Paket sonu temizliği paketin son oturumunun işidir:** biten paketin devir notları ve teslim dosyaları arşive, plan satırları silinir, bekleyen liste gözden geçirilir.
Kod sık gönderilir (makine kapanınca gönderilmemiş iş kaybolur).

## Belgeler
- **Üç katman:** çekirdek CLAUDE.md ≤ 5 KB (büyük belge `@` ile eklenmez) · başvuru belgeleri (başta bölüm listesi, `grep` ile bölüm okunur) · akış (DURUM ≤ 2 KB, plan tablosu ≤ 20 KB, SONRAYA ≤ 10 madde, devir ≤ 300 kelime). Belge yerinde güncellenir, günlük gibi eklenmez.
- **Tavan** projenin `.claude/belge-tavan.json` dosyasındadır; belge bekçisi hızlı testte denetler, aşınca kırmızı.
- **Tek arşiv** klasörü; aramaya girmez (`.ignore`), okuma/arama girişiminde Eser'e sorulur. Arşive taşıma serbest; erişim sayısı devir notuna yazılmaz.
- **Karar ve şüpheli kayıtları paketinde biter:** paket kapanınca arşive gider, sonraki oturuma taşınmaz.
- **Tasarım belgesi ekran kaydı tutmaz:** yeni ekran kararı devir notunda kalır, anayasaya yalnız genel kural girer.

**Bağlam tavanı:** eşik `ortak.md` "Oturum uzunluğu". Uyarı gelince commit + gönder, devir notunu yaz, yöneticiye tek satır bildir, kapan. (Claude'da: eşiği `baglam-uyarisi` kancası söyler, bildirim `send_message`.)

**Ne zaman kullanma:** adım ortasında ara not için (kesilme riski yoksa).
