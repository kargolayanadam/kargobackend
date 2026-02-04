const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// CORS - Production için frontend URL'ini ekle
const corsOptions = {
  origin: process.env.FRONTEND_URL || ["http://localhost:3003", "http://localhost:3000"],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json());

// Bellekte veri saklama
let kisiler = {};

console.log("✅ Bellek tabanlı depolama hazır");
console.log("🌍 Ortam:", process.env.NODE_ENV || "development");

// Health check endpoint (Render.com için)
app.get("/", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "Kargo Takip API çalışıyor",
    kayitli_kisi_sayisi: Object.keys(kisiler).length
  });
});

// Kişi kaydet veya güncelle
app.post("/api/kisi", async (req, res) => {
  const { kisi_key, data } = req.body;
  
  try {
    // Validasyon
    if (!kisi_key || !data || !Array.isArray(data) || data.length !== 3) {
      return res.status(400).json({ 
        error: "Geçersiz veri formatı",
        success: false 
      });
    }

    kisiler[kisi_key] = {
      kisi_key: kisi_key,
      isim: data[0] || "",
      numara: data[1] || "",
      adres: data[2] || "",
      created_at: new Date(),
      updated_at: new Date()
    };
    
    console.log(`✅ ${kisi_key} kaydedildi:`, kisiler[kisi_key]);
    res.json({ success: true, data: kisiler[kisi_key] });
  } catch (err) {
    console.error("❌ Hata:", err);
    res.status(500).json({ error: err.message, success: false });
  }
});

// Kişi bilgilerini getir
app.get("/api/kisi/:kisi_key", async (req, res) => {
  try {
    const kisi = kisiler[req.params.kisi_key];
    console.log(`📖 ${req.params.kisi_key} sorgulandı:`, kisi || "Bulunamadı");
    
    if (kisi) {
      res.json(kisi);
    } else {
      res.status(404).json({ 
        error: "Kişi bulunamadı",
        kisi_key: req.params.kisi_key 
      });
    }
  } catch (err) {
    console.error("❌ Hata:", err);
    res.status(500).json({ error: err.message });
  }
});

// Tüm kişileri listele (debug için)
app.get("/api/kisiler", (req, res) => {
  res.json({
    toplam: Object.keys(kisiler).length,
    kisiler: kisiler
  });
});

// Kişi silme endpoint'i (admin için)
app.delete("/api/kisi/:kisi_key", (req, res) => {
  const kisi_key = req.params.kisi_key;
  
  if (kisiler[kisi_key]) {
    delete kisiler[kisi_key];
    console.log(`🗑️ ${kisi_key} silindi`);
    res.json({ success: true, message: "Kişi silindi" });
  } else {
    res.status(404).json({ error: "Kişi bulunamadı" });
  }
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint bulunamadı" });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error("💥 Sunucu hatası:", err);
  res.status(500).json({ error: "Sunucu hatası", message: err.message });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server çalışıyor: http://localhost:${PORT}`);
  console.log(`📝 Bellekte veri tutulacak (server kapatılınca silinir)`);
  console.log(`🔗 CORS izinli domain: ${corsOptions.origin}`);
});
