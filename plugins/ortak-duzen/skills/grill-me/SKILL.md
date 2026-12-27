---
name: grill-me
description: Bir planı, kararı ya da fikri uygulamadan önce Eser'e tur tur soru sorarak netleştirir; belirsiz hiçbir şey kalmayınca durur. Eser "grill me", "grill-me", "beni sorgula", "planı sıkıştır", "eksik bir şey var mı, sor" dediğinde kullan.
---
# Grill me (Matt Pocock'un `grilling` becerisinden uyarlandı, MIT, github.com/mattpocock/skills)
Amaç: Eser'le ortak bir anlayışa varana dek soru sormak. Kararları bir **karar ağacı** olarak düşün: her karar, ona bağlı kararları doğurur.

1. **Tur tur ilerle.** Bir turda yalnız **şimdi sorulabilecek** kararları sor: ön koşulu henüz cevaplanmamış bir soruya bağlı olan soru sonraki tura kalır.
2. **Seçenekli sor** (ortak kural; Claude'da: `AskUserQuestion`): her soruda seçenekler, önerin ilk seçenek ve sonunda "(Önerilen)"; tek mesajda en çok 4 soru. Sade Türkçe, teknik terim yok. Şimdi sorulabilecek soru 4'ten fazlaysa en çok şeyi açanları önce sor.
3. **Bilgiyi Eser'e sorma, kendin bul.** Dosyada, depoda, belgede bulunabilecek bir şey gerekiyorsa bak (geniş taramayı alt ajana ver, kısa özet dönsün). Eser'e yalnız **kararları** sor.
4. Her turdan sonra ağacı yeniden düşün: verilen cevaplar yeni soruların önünü açar ya da bazılarını gereksiz kılar.
5. **Bitiş:** sorulacak karar kalmadığında kararları 3–8 maddelik kısa bir özetle yaz ve Eser "tamam" demeden uygulamaya geçme. Özeti, kalıcı olacaksa ilgili belgeye (devir notu, adım dosyası ya da projenin karar yeri) işle.
