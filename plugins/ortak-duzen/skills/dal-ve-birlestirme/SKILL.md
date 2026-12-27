---
name: dal-ve-birlestirme
description: Dal, birleştirme (pull request) ve yayın işlerinde kullan: hangi dala yazılır (tek dal kuralı), "birleştir"/"yayınla" için hangi onay gerekir, birleşen dal kuralı.
---
# Dal, birleştirme, yayın
- **Tek dal kuralı (10 Aralık, Eser; çiğnenmez):** proje `.claude/settings.json` → `"env": { "TEK_DAL": "claude/paket-*" }` ile açar. Her an tek etkin dal = GitHub'da desene uyan tek dal; paket dışı oturumlar da ona yazar, sistemin verdiği dal kullanılmaz (Eser'in kalıcı izni). Oturum başında etkin dala geçilir, başka dala commit/push yapılmaz (Claude'da: `hooks/tek-dal.mjs` kancası geçirir `gecis`, durdurur `bekci`; yalnız proje deposunda; başka araçta elle denetle: `git ls-remote --heads origin "claude/paket-*"`). Yanlış dalda iş varsa taşınmaz, Eser'e sorulur. Etkin dal yoksa planlayan oturum `main`'den desene uyan dalı açar; birden çok aday varsa Eser'e sorulur; acil dal (`claude/acil-*`) yalnız Eser'in sözüyle.
- Kural açık değilse oturum yalnız kendi dalına (`claude/...`) yazar ve gönderir. Her iki durumda `main` ve `yayin` bulut oturumundan değişmez.
- **Birleştirme ve yayın yalnız Eser'in o anki açık sözüyle** ("birleştir", "yayınla"); önceki onay sonrakine, bir paketin onayı başka pakete geçmez. Şüphede sor.
- Birleştirme paket sonu (z) test oturumunda yapılır, ayrı "Yayın" oturumu açılmaz.
- **Birleşen dala yazılmaz:** DURUM.md "birleşmiş" hâliyle birleştirmeden **önce** dala yazılır; birleştirmeden sonra o dala commit atılmaz (atılırsa dal birleşmemiş görünür). GitHub "Automatically delete head branches" açıktır; dalı kendisi siler.
- Pull request: başlık "Paket N: ad"; açıklamada devir özeti ve test özeti; depoda şablon varsa başlıklarını izle. Aynı dala iki oturum yazıyorsa göndermeden önce `git fetch` + `git rebase origin/<dal>`; çakışmada dur, Eser'e yaz.
- Yasak: `git push --force`, geçmişi yeniden yazma, `git branch -D`, `git stash`, başkasının dalını silme. Dal ve etiket her zaman tam yolla yazılır (`refs/heads/...`).
- Üretilmiş dosya commit'e girmez; commit'ten önce `git status` temiz.
- Yayın sonrası canlı sürümü ve yayın iş akışının sonucunu denetle, Eser'e rapor yaz.

**Ne zaman kullanma:** projeye özgü yayın adımları (derleme, site, Firebase) projenin kendi yayın becerisindedir; burası yalnız dal ve birleştirme kuralıdır.
