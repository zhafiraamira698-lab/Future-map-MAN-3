export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GROQ_API_KEY belum diatur di server." });
  }

  try {
    const { nama, kelas, minat } = req.body || {};

    if (!nama || !kelas || !minat) {
      return res.status(400).json({ error: "Data profil belum lengkap." });
    }

    const prompt = `Nama siswa: ${nama}
Kelas: ${kelas} MAN 3 Sleman
Keminatan, hobi & mapel favorit: ${minat}

Berikan 3 rekomendasi jurusan kuliah paling pas untuk ${nama}. Pakai sapaan "kamu" dengan gaya bahasa yang lucu, kocak ringan, hangat, dan gampang dipahami anak SMA/MA (tetap sopan dan langsung to the point tanpa paragraf pembuka panjang).

Gunakan format persis seperti ini untuk setiap jurusan:

### 1. [Nama Jurusan]
**Alasan cocok:** Jelaskan dalam 1 kalimat singkat pakai sapaan "kamu" dengan sentuhan humor ringan kenapa jurusan ini nyambung sama hobi, minat, atau mapel favorit kamu serta apa yang dipelajari di kuliahnya.
**Profesi yang bisa didapat:** Profesi 1, Profesi 2, Profesi 3, Profesi 4, Profesi 5

### 2. [Nama Jurusan]
**Alasan cocok:** Jelaskan dalam 1 kalimat singkat pakai sapaan "kamu" dengan sentuhan humor ringan kenapa jurusan ini nyambung sama hobi, minat, atau mapel favorit kamu serta apa yang dipelajari di kuliahnya.
**Profesi yang bisa didapat:** Profesi 1, Profesi 2, Profesi 3, Profesi 4, Profesi 5

### 3. [Nama Jurusan]
**Alasan cocok:** Jelaskan dalam 1 kalimat singkat pakai sapaan "kamu" dengan sentuhan humor ringan kenapa jurusan ini nyambung sama hobi, minat, atau mapel favorit kamu serta apa yang dipelajari di kuliahnya.
**Profesi yang bisa didapat:** Profesi 1, Profesi 2, Profesi 3, Profesi 4, Profesi 5

Catatan: Ini saran awal yang seru buat kamu diskusikan bareng Guru BK dan orang tua.`;

    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "Kamu adalah kakak pembimbing kuliah yang lucu, asik, jenaka, dan suportif untuk siswa SMA/MA. Selalu gunakan kata ganti 'kamu' (jangan pakai 'Anda'), selipkan celetukan lucu yang ringan dan wajar, dan ikuti format persis seperti yang diminta."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.8
      })
    });

    const groqData = await groqRes.json();
    if (!groqRes.ok) {
      return res.status(groqRes.status).json({
        error: groqData.error?.message || "Gagal mengambil jawaban dari Groq."
      });
    }

    const jawaban = groqData.choices?.[0]?.message?.content || "";
    return res.status(200).json({ jawaban });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Terjadi kesalahan di server." });
  }
}
