# /siteforge

Mevcut siteforge projesinde eksik bölümleri tamamla veya yeni bölüm ekle.

## Adımlar

1. **Konfigürasyonu oku:**
   - `.siteforge.json` (proje seçimleri)
   - `CLAUDE.md` (design tokens ve build direktifleri)
   - `.siteforge/brainstorm.json` (varsa — content hints için)

2. **Mevcut durumu analiz et:**
   - `components/sections/` klasörünü tara
   - Hangi bölümler var, hangileri eksik?
   - `app/page.tsx` (veya `app/[locale]/page.tsx`) içindeki import'ları kontrol et

3. **Eksik bölümleri oluştur:**
   - CLAUDE.md'deki "Sections to Build" listesine göre eksikleri tamamla
   - Her bölüm için Design Tokens bölümündeki Tailwind class'larını aynen kullan
   - i18n mesaj dosyalarını güncelle (varsa): `messages/*.json`
   - brainstorm.json varsa `contentHints`'i kullanarak gerçekçi içerik yaz

4. **Ana sayfayı güncelle:**
   - Yeni component'leri `app/page.tsx` içine import et
   - CLAUDE.md'deki sıraya göre yerleştir

5. **Doğrulama:**
   - TypeScript hata var mı kontrol et
   - Tüm i18n anahtarları tüm dillerde var mı?
   - Responsive class'lar eksiksiz mi?

## Kurallar

- **Design tokens'a sadık kal** — CLAUDE.md'deki `rounded-xl`, `py-24`, `shadow-lg shadow-primary/10` gibi değerleri değiştirme
- **Lorem ipsum yasak** — brainstorm.json varsa oradan, yoksa gerçekçi placeholder yaz
- **TypeScript strict** — `any` kullanma
- **Accessibility** — semantic HTML, ARIA labels, alt text
- **i18n** — hardcoded string bırakma, tümü messages dosyalarından gelsin
