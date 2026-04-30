# Radius Audit — FAZ 0

> Read-only discovery raporu. Refactor / kod değişikliği yok.
> Hedef: mevcut radius kullanımının tam envanteri + concentricity entegrasyonu için temel veri.

**Tarih:** 2026-04-30
**Stack:** React 19 + Tailwind CSS v4 (`@theme inline`, `tailwind.config.*` YOK)
**Kapsam:** `src/**` (TS, TSX, CSS)
**Kapsam dışı:** `node_modules`, `dist`, `mockup-*.html`

---

## 1. Mevcut radius taşıyıcı katmanları

Pattern'ı kullanan **3 paralel kanal** mevcut:

### 1a. Tailwind utility class'ları (default scale)

`src/**/*.tsx` içinde inline `className`. Tailwind v4 default değerleri:

| Class | Default değer | Bu projede ne ifade ediyor |
|---|---|---|
| `rounded-full` | 9999px | Pill, badge, dot, avatar, full-circle button |
| `rounded-2xl` | 1rem (16px) | Büyük card (bento, dashboard surface) |
| `rounded-xl` | 0.75rem (12px) | Standard card, panel, container |
| `rounded-lg` | 0.5rem (8px) | Button, input, small interactive |
| `rounded-md` | 0.375rem (6px) | Form input small, icon tile küçük |
| `rounded-sm` | 0.125rem (2px) | Çok ince detay (kullanılmıyor görünür şekilde) |

### 1b. Custom `--lg-r-*` token sistemi (`src/index.css:36-44`)

Önceki Liquid Glass çalışmasında eklenmiş, semi-semantic adlandırma:

```css
:root {
  --lg-r-3xl: 32px;  /* device-edge level (concentric ile uyumlu) */
  --lg-r-2xl: 24px;  /* primary surface (modal/panel) */
  --lg-r-xl:  18px;  /* card */
  --lg-r-lg:  14px;  /* inner element */
  --lg-r-md:  10px;  /* button, chip */
  --lg-r-sm:  7px;   /* small detail */
  --lg-r-xs:  4px;   /* finest detail */
}
```

Karşılık utility class'lar (`src/index.css`):
`.rounded-lg-3xl/2xl/xl/lg/md/sm/xs` — `border-radius: var(--lg-r-*)` mapping.

**KRİTİK:** Bu token suffix'leri (`-md`, `-lg`, `-xl`, `-2xl`) Tailwind'in default scale'i ile **aynı isimleri kullanır ama farklı değerlere sahiptir**:

| Suffix | Tailwind default | --lg-r-* token | Fark |
|---|---|---|---|
| `md` | 6px | 10px | +4px |
| `lg` | 8px | 14px | +6px |
| `xl` | 12px | 18px | +6px |
| `2xl` | 16px | 24px | +8px |

`.rounded-xl` (Tailwind 12px) vs `.rounded-lg-xl` (custom 18px) — class adı farklı ama isimlendirme yanıltıcı. **Concentricity sisteminde adlandırma sadeleştirilmeli** (FAZ 1 notu).

### 1c. CSS hardcoded değerler (`src/index.css`)

| Değer | Adet | Konum/amaç |
|---|---|---|
| `9999px` | 1 | `.glass-button` (full pill) |
| `999px` | 3 | `.atelier-pin-bubble`, `.atelier-cluster-inner`, `.atelier-marker-tooltip` (Leaflet harita bubble'ları) |
| `inherit` | 6 | `::before/::after` pseudo-element'lerin parent radius'unu devralması (lensing layer'ları) |
| `18px` | 1 | `.atelier-popup-wrap` (Leaflet popup) |
| `10px` | 1 | `.atelier-marker-cluster` |
| `0 0 2px 2px` | 1 | `.atelier-popup-tip` (sadece alt köşeler) |

---

## 2. Frekans dağılımı

### 2a. Tailwind utility class'ları (TSX/TS dosyaları)

```
105  rounded-full
 66  rounded-xl
 34  rounded-lg
 28  rounded-md
 13  rounded-2xl
  1  rounded-tr  (side-specific)
  1  rounded-t   (side-specific)
  1  rounded-l   (side-specific)
  1  rounded-br  (side-specific)
  1  rounded-bl  (side-specific)
  1  rounded-tr-sm
  1  rounded-t-2xl
  1  rounded-l-2xl
  1  rounded-br-sm
  1  rounded-bl-sm
```

**Toplam 252 inline kullanım**, 42 farklı dosyada.

### 2b. Custom token utility'leri (`.rounded-lg-*`)

CSS'te tanımlı ama JSX'te aktif kullanım sadece **2 yerde**:
- `card.tsx:12` — `rounded-lg-xl`
- `dialog.tsx:64,84` — `rounded-lg-2xl`, `rounded-lg-md`

→ Token sistem yeni, henüz wide-spread adoption yok.

### 2c. Tailwind arbitrary values (`rounded-[...]`)

| Değer | Adet | Konum |
|---|---|---|
| `rounded-[28px]` | 1 | `infinite-grid-integration.tsx` (navOpen panel — 28px aslında `--lg-r-3xl=32px` veya `2xl=24px`'e sokulabilir) |
| `rounded-[inherit]` | 1 | `liquid-glass.tsx` (GlassEffect inner decoration layer) |

### 2d. Inline `borderRadius` (style prop)

| Değer | Konum | Bağlam |
|---|---|---|
| `borderRadius: 12` | `revenue-line-chart.tsx` | Recharts bar/area chart corner |
| `borderRadius: 28` | `infinite-grid-integration.tsx` | navOpen motion.div panel (Tailwind dışı motion API) |

---

## 3. Aykırı / tek seferlik değerler

| Değer | Konum | Notu |
|---|---|---|
| **`28px`** | navOpen panel (1 inline + 1 arbitrary) | Tailwind scale'inde yok, ne `--lg-r-2xl(24px)` ne `--lg-r-3xl(32px)` ile birebir eşleşmez. **Aday outlier.** Concentricity için 32px (root) uyumlu hale getirilebilir. |
| **`18px`** | `.atelier-popup-wrap` (CSS) | Leaflet popup; `--lg-r-xl=18px` ile zaten tutarlı, hardcoded ama değer uyumlu. |
| **`10px`** | `.atelier-marker-cluster` | `--lg-r-md=10px` ile uyumlu, hardcoded. |
| **`12`** (Recharts) | `revenue-line-chart.tsx` | Chart library'ye geçen JS sayı; token migration'a kapalı (third-party API). |
| **`0 0 2px 2px`** | `.atelier-popup-tip` | Sadece alt köşelere uygulanmış 2px — popup tip oku. Çok özel, dokunulmamalı. |

**Tek başına outlier sayılan kritik değer: `28px`.** Diğerleri ya hardcoded ama değer-uyumlu, ya da third-party API (Recharts) içinde, ya da çok niş kullanım (popup tip oku).

---

## 4. Token / variable konum özeti

| Sistem | Konum | Aktif mi |
|---|---|---|
| `--lg-r-*` (custom) | `src/index.css:36-44` (`:root`) | Tanımlı, kısmen kullanılıyor (Card, Dialog) |
| `.rounded-lg-*` utility classes | `src/index.css:1014-1020` | Tanımlı, sadece 3 yerde aktif kullanım |
| Tailwind `@theme inline` | `src/index.css:82-100` | Sadece `--color-*` ve `--font-*` tanımları — **radius için Tailwind default kullanılıyor** |
| Tailwind config (`tailwind.config.*`) | YOK | Tailwind v4 inline theme ile çalışıyor |
| `--corner-smoothing` (squircle için) | YOK | Henüz tanımlı değil — FAZ 1'de eklenecek |
| `--radius-root` (concentricity master) | YOK | Henüz tanımlı değil — FAZ 1'de eklenecek |

**Sonuç:** Mevcut sistem yarım yamalak — `--lg-r-*` token'ları Liquid Glass çalışmasında eklenmiş ama wide adoption yok. Tailwind default scale ana taşıyıcı (en yüksek frekans).

---

## 5. Nesting collision analizi

**Concentricity ihlali = parent ve direct child aynı radius**.

### 5a. Doğrulanmış concentric (parent > child) örnekler ✓

| Dosya | Parent | Child | Durum |
|---|---|---|---|
| `bento-card.tsx:41` (parent) → `:200` (child icon) | `rounded-2xl` (16px) | `rounded-xl` (12px) | ✓ Doğru concentric |
| `listings.tsx:168` (toolbar) → `:175` (button) | `rounded-xl` (12px) | `rounded-lg` (8px) | ✓ Doğru concentric |
| `dashboard-home.tsx:147` (chip-bar) → child chips | `rounded-full` | `rounded-full` | ⚠ Aynı (ama leaf chip için kabul edilebilir; pill içinde pill) |
| `dialog.tsx:64` panel → `:84` close button | `rounded-lg-2xl` (24px) | `rounded-lg-md` (10px) | ✓ Doğru concentric |
| `card.tsx:12` (Card primitive) → child kullanıma bağlı | `rounded-lg-xl` (18px) | (downstream) | ⚠ Card içinde sıklıkla `rounded-xl` (12px) — aslında `radiusInner(18, padding)` ile doğru olmalı |

### 5b. Olası collision noktaları (manuel inceleme gerek)

| Dosya/satır | Pattern | Risk |
|---|---|---|
| `bento-card.tsx:179` | Card içindeki status badge: `rounded-full` (badge zaten leaf, sorun değil) | Düşük |
| `infinite-grid-integration.tsx:1320` | dock-stage içinde pill `rounded-full` (parent transparent stage) | Yok (parent'ın radius'u yok) |
| Profile modals (`profile-modals.tsx`, 20 rounded usage) | İncelenmeli | Orta |
| `assistant-modal.tsx` (6 usage) | İncelenmeli | Orta |

**Tam collision analizi için her dosyayı tek tek incelemek gerekir** — bu raporun kapsamı dışı (FAZ 0 == high-level envanter). FAZ 4 migration sırasında her component için tek tek doğrulanmalı.

### 5c. radiusInner uyumsuzlukları

Şu an hiçbir yerde `radiusInner(outer, padding)` matematiği uygulanmıyor. Tüm child radius'ları **göz kararı** seçilmiş. Bu, FAZ 4 migration'ın ana iş yükü olacak.

---

## 6. En radius-yoğun dosyalar (migration önceliklendirme için)

| Sıra | Dosya | Rounded usage | Tip |
|---|---|---|---|
| 1 | `infinite-grid-integration.tsx` | 48 | Shell (en yüksek risk, en son migrate edilmeli) |
| 2 | `profile-modals.tsx` | 20 | Modal/dialog (orta risk) |
| 3 | `listings.tsx` | 15 | Page-level (orta risk) |
| 4 | `messages.tsx` | 10 | Page-level |
| 5 | `customers.tsx` | 10 | Page-level |
| 6 | `dashboard-home.tsx` | 8 | Page-level |
| 7 | `search.tsx` | 8 | Page-level |
| 8 | `liquid-glass.tsx` | 7 | UI primitive (düşük risk - leaf) |
| 9 | `profile.tsx` | 7 | Page-level |
| 10 | `finance.tsx` | 7 | Page-level |

**Migration önerisi (FAZ 4 için):**
- 1. dalga: leaf primitives (button, badge, chip — ayrı dosyaları yok ama Card/Dialog primitive'leri 2 yerde inline)
- 2. dalga: page-level container component'lar (8-15 usage'lı dosyalar)
- 3. dalga: profile-modals, profile, finance (orta yoğunluk)
- 4. dalga: shell (`infinite-grid-integration.tsx` — 48 usage, en kritik, en son)

---

## 7. Squircle / corner-smoothing durumu

| Soru | Cevap |
|---|---|
| `corner-shape: squircle` kullanılıyor mu? | Hayır |
| `--corner-smoothing` token tanımlı mı? | Hayır |
| Squircle SVG mask veya path var mı? | Hayır |
| Squircle library bağımlılığı var mı (`figma-squircle` vb.) | Hayır |
| `clipPath`, `mask-image`, `border-image` ile özel köşe çözümü var mı? | `mask-image` Liquid Glass blur'ları için var ama köşe-için kullanılmıyor |

**Mevcut tüm yuvarlatmalar standart `border-radius` (CSS arc, G1 continuity).** Squircle (G2) henüz hiçbir yerde uygulanmamış — FAZ 2 temiz başlangıç.

---

## 8. Risk haritası

| Bölge | Risk | Sebep |
|---|---|---|
| `infinite-grid-integration.tsx` (shell) | Yüksek | 48 usage, çoğu motion-animate'li, `rounded-[28px]`, inline 28, Liquid Glass entegrasyonu, hover/scale animasyonları radius değişimlerine duyarlı |
| Leaflet harita (`atelier-*` CSS) | Yüksek | Third-party (Leaflet) DOM yapısına bağlı, dokunulmasa daha güvenli |
| Recharts (`borderRadius: 12`) | Orta | Third-party API, token enjekte etmek için library prop'larına müdahale gerek |
| Tailwind native `rounded-*` (252 usage) | Düşük-orta | Class değişikliği güvenli ama kapsam büyük → toplu replace YASAK |
| `--lg-r-*` token kullanan 3 yer | Düşük | Zaten yarı-token'laştırılmış, FAZ 1 ile iyileştirilebilir |

---

## 9. FAZ 1 için hazırlık önerileri (rapor değil, gözlem)

> Bu bölüm uygulama değil, FAZ 1'e geçiş notları. Onay sonrası ele alınacak.

1. **`--radius-root` master token** önerisi: 32px (mevcut `--lg-r-3xl` ile uyumlu — Apple device corner radius civarı).
2. **Türev seri** (root × {1, 0.75, 0.5, 0.25}): 32, 24, 16, 8 — Tailwind `2xl, xl(?12 yerine 16), lg, md(?6 yerine 8)` ile uyuşmaz ama daha temiz concentricity sağlar. **Mevcut `--lg-r-*` ezilmemeli**, paralel `--radius-*` token'ı eklenebilir.
3. **`radiusInner()`** SCSS function veya CSS `calc()` helper olarak gelecek: `--radius-inner: max(var(--radius-outer) - var(--padding), 0px)`.
4. **`--corner-smoothing: 0.6`** iOS yaklaşımı için — sadece squircle primitive consume edecek.
5. **Adlandırma**: `--lg-r-*` ile çakışmaması için yeni token ailesi ayrı bir prefix kullanmalı: `--radius-shell`, `--radius-surface`, `--radius-container`, `--radius-control`, `--radius-chip` (semantik).

---

## 10. ANAYASA uyum kontrolü

| Kural | Durum |
|---|---|
| Mevcut radius değerleri silinmeyecek | ✓ Bu rapor sadece okuma — hiçbir değer dokunulmadı |
| Yeni sistem PARALEL eklenecek | ✓ Plan: `--lg-r-*` korunur, yanına `--radius-*` family eklenir (FAZ 1) |
| Migration opt-in | ✓ Plan: component bazında tek tek (FAZ 4) |
| Test-first | ⏳ FAZ 3'te test planı yazılacak |
| Visual regression riski feature flag arkasında | ⏳ FAZ 4 PR template'inde belirlenecek |

---

## 11. Çıktı / hazır mıyım kontrolü

| Madde | Durum |
|---|---|
| Tüm radius taşıyıcı kanallar tespit edildi (Tailwind, custom token, hardcoded, inline) | ✓ |
| Frekans dağılımı raporlandı (252 utility + 13 hardcoded) | ✓ |
| Aykırı değerler tespit edildi (`28px` outlier) | ✓ |
| Mevcut token sistemi konumu belirlendi (`src/index.css:36-44`, `--lg-r-*`) | ✓ |
| Nesting collision haritası çıkarıldı (high-level — full audit FAZ 4'te) | ✓ |
| Squircle altyapı durumu raporlandı (yok) | ✓ |
| Risk haritası hazırlandı | ✓ |
| Migration önceliklendirmesi yapıldı | ✓ |
| Hiç kod değişikliği yapılmadı (sadece rapor) | ✓ |

**FAZ 1'e geçiş için hazır.** Onay bekleniyor.

---

## EK A — Komut/script'ler (audit reproducibility)

Bu rapor şu komutlardan üretildi (ileride re-run için):

```bash
# Tailwind utility frekansı
grep -rohE 'rounded-[a-zA-Z0-9_]+(-\[[^]]+\])?' src --include="*.tsx" --include="*.ts" \
  | sort | uniq -c | sort -rn

# CSS hardcoded değerler
grep -rohE "border-radius[[:space:]]*:[^;]+" src --include="*.css" \
  | sort | uniq -c | sort -rn

# Inline borderRadius
grep -rE "borderRadius[: ]" src --include="*.tsx" --include="*.ts"

# Custom token tanımları
grep -rE "(--radius|--lg-r|--corner)" src --include="*.css"

# Dosya başına kullanım sayısı
grep -rE "rounded-(full|2xl|xl|lg|md|sm)" src --include="*.tsx" \
  | awk -F':' '{print $1}' | sort | uniq -c | sort -rn
```

---

## EK B — FAZ Roadmap (referans)

```
[✓] FAZ 0  Audit (bu rapor)         ─→ ONAY BEKLENİYOR
[ ] FAZ 1  Token katmanı (paralel)
[ ] FAZ 2  Squircle primitive
[ ] FAZ 3  Test planı + scaffolding
[ ] FAZ 4  Kademeli migration (component bazında, opt-in)
```
