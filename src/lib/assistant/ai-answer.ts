import type { Customer, Listing, Transaction } from "@/lib/store";

export type AiBar = { label: string; value: number; suffix?: string };

export type AiChart = {
  title: string;
  data: AiBar[];
};

export type AiAnswer = {
  text: string;
  chart?: AiChart;
};

type StoreSlice = {
  listings: Listing[];
  customers: Customer[];
  transactions: Transaction[];
};

const REGIONS = [
  "çanakkale",
  "muğla",
  "balıkesir",
  "aydın",
  "izmir",
  "ayvalık",
  "bodrum",
  "datça",
  "marmaris",
  "söke",
  "alaçatı",
  "ayvacık",
  "cunda",
];

const parseArea = (s: string): number => {
  const n = parseInt(s.replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
};

const parsePrice = (s: string): number => {
  const m = s.match(/([\d.]+)\s*([MK])/i);
  if (!m) return 0;
  const num = parseFloat(m[1].replace(/\./g, ""));
  return m[2].toUpperCase() === "M" ? num * 1_000_000 : num * 1_000;
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function answerQuery(query: string, store: StoreSlice): AiAnswer {
  const q = query.toLowerCase().trim();
  const { listings, customers, transactions } = store;

  if (!q) {
    return { text: "Bir şey sor — örn. 'Çanakkale arsaları', 'sıcak adaylar', 'bekleyen ödemeler'." };
  }

  const region = REGIONS.find((r) => q.includes(r));
  if (region) {
    const matched = listings.filter((l) => l.loc.toLowerCase().includes(region));
    if (matched.length === 0) {
      return {
        text: `${cap(region)} bölgesinde portföyde arsa bulamadım. Yakın bölgeleri kontrol etmek ister misin?`,
      };
    }
    const active = matched.filter((l) => l.status === "Aktif").length;
    const avgArea = Math.round(
      matched.reduce((a, l) => a + parseArea(l.area), 0) / matched.length,
    );
    return {
      text: `${cap(region)}'de ${matched.length} arsa buldum. ${active} aktif, ortalama ${avgArea.toLocaleString("tr-TR")} m².`,
      chart: {
        title: `${cap(region)} arsaları — m²`,
        data: matched
          .slice(0, 6)
          .map((l) => ({ label: l.loc.split(" / ")[0], value: parseArea(l.area), suffix: " m²" })),
      },
    };
  }

  if (q.includes("sıcak") || q.includes("aday") || q.includes("lead")) {
    const hot = customers.filter((c) => c.segment === "Sıcak");
    const stages: Customer["stage"][] = ["İlk temas", "Görüşme", "Teklif", "Kaparo", "Tapu"];
    return {
      text: `${hot.length} sıcak aday var. En çok '${stages
        .map((s) => ({ s, n: hot.filter((c) => c.stage === s).length }))
        .sort((a, b) => b.n - a.n)[0].s}' aşamasında.`,
      chart: {
        title: "Sıcak adaylar — aşama",
        data: stages.map((s) => ({ label: s, value: hot.filter((c) => c.stage === s).length })),
      },
    };
  }

  if (q.includes("ılık") || q.includes("soğuk")) {
    const segs: Customer["segment"][] = ["Sıcak", "Ilık", "Soğuk"];
    return {
      text: `Müşteri segmenti dağılımı (toplam ${customers.length}).`,
      chart: {
        title: "Segment dağılımı",
        data: segs.map((s) => ({
          label: s,
          value: customers.filter((c) => c.segment === s).length,
        })),
      },
    };
  }

  if (
    q.includes("bekleyen") ||
    q.includes("ödeme") ||
    q.includes("tahsilat") ||
    q.includes("kaparo")
  ) {
    const pending = transactions.filter((t) => t.status !== "Tapu tamam");
    const totalTl = pending.reduce((a, t) => a + parsePrice(t.amount), 0);
    return {
      text: `${pending.length} bekleyen işlem var. Toplam ≈ ₺${(totalTl / 1_000_000).toFixed(1)}M.`,
      chart: {
        title: "Bekleyenler — durum",
        data: (["Görüşme", "Teklif", "Kaparo"] as Transaction["status"][]).map((s) => ({
          label: s,
          value: pending.filter((t) => t.status === s).length,
        })),
      },
    };
  }

  if (q.includes("süresi") || q.includes("dolmuş") || q.includes("pasif") || q.includes("kapalı")) {
    const passive = listings.filter((l) => l.status === "Pasif");
    return {
      text: `${passive.length} pasif/süresi dolmuş ilan var. Yenileme yapmak ister misin?`,
      chart: {
        title: "İlan durumu",
        data: (["Aktif", "Taslak", "Pasif"] as Listing["status"][]).map((s) => ({
          label: s,
          value: listings.filter((l) => l.status === s).length,
        })),
      },
    };
  }

  if (q.includes("bölge") || q.includes("analiz") || q.includes("dağılım")) {
    const byRegion = listings.reduce((acc: Record<string, number>, l) => {
      const r = l.loc.split(" / ").pop() ?? l.loc;
      acc[r] = (acc[r] ?? 0) + 1;
      return acc;
    }, {});
    const data = Object.entries(byRegion)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([k, v]) => ({ label: k, value: v }));
    return {
      text: `Portföyün ${Object.keys(byRegion).length} bölgeye yayılmış. En yoğun: ${data[0]?.label}.`,
      chart: { title: "Bölgeye göre arsa sayısı", data },
    };
  }

  if (q.includes("m²") || q.includes("m2") || q.includes("metrekare") || q.includes("alan")) {
    const sizes = listings.map((l) => parseArea(l.area)).filter((n) => n > 0);
    const avg = Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length);
    const top = [...listings].sort((a, b) => parseArea(b.area) - parseArea(a.area)).slice(0, 5);
    return {
      text: `${listings.length} arsa, ortalama ${avg.toLocaleString("tr-TR")} m². En büyüğü ${top[0].loc}.`,
      chart: {
        title: "En büyük 5 arsa",
        data: top.map((l) => ({ label: l.loc.split(" / ")[0], value: parseArea(l.area), suffix: " m²" })),
      },
    };
  }

  if (q.includes("fiyat") || q.includes("ücret") || q.includes("tl") || q.includes("₺")) {
    const top = [...listings]
      .sort((a, b) => parsePrice(b.price) - parsePrice(a.price))
      .slice(0, 5);
    return {
      text: `En pahalı 5 arsa listede.`,
      chart: {
        title: "En yüksek fiyatlar",
        data: top.map((l) => ({
          label: l.loc.split(" / ")[0],
          value: Math.round(parsePrice(l.price) / 100_000) / 10,
          suffix: "M ₺",
        })),
      },
    };
  }

  if (q.includes("görüntülen") || q.includes("populer") || q.includes("popüler")) {
    const top = [...listings].sort((a, b) => b.views - a.views).slice(0, 5);
    return {
      text: `En çok görüntülenen 5 arsa.`,
      chart: {
        title: "Görüntülenme",
        data: top.map((l) => ({ label: l.loc.split(" / ")[0], value: l.views })),
      },
    };
  }

  // Fallback — generic insight
  const active = listings.filter((l) => l.status === "Aktif").length;
  const hot = customers.filter((c) => c.segment === "Sıcak").length;
  const pending = transactions.filter((t) => t.status !== "Tapu tamam").length;
  return {
    text: `"${query}" için kesin bir veri kümesi bulamadım, ama portföyünden bir özet: ${active} aktif ilan, ${hot} sıcak aday, ${pending} bekleyen işlem.`,
    chart: {
      title: "Genel durum",
      data: [
        { label: "Aktif ilan", value: active },
        { label: "Sıcak aday", value: hot },
        { label: "Bekleyen", value: pending },
      ],
    },
  };
}
