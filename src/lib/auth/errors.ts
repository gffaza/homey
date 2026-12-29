export function toIndonesianAuthError(message: string | undefined) {
  const text = (message ?? "").toLowerCase();

  if (text.includes("invalid login credentials")) {
    return "Email atau kata sandi salah.";
  }

  if (text.includes("user already registered")) {
    return "Email ini sudah terdaftar. Silakan masuk.";
  }

  if (text.includes("password should be at least")) {
    return "Kata sandi terlalu pendek.";
  }

  if (text.includes("unable to validate email") || text.includes("invalid email")) {
    return "Format email tidak valid.";
  }

  if (text.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Cek kotak masuk kamu.";
  }

  if (text.includes("same password")) {
    return "Kata sandi baru harus berbeda dari yang lama.";
  }

  if (text.includes("rate limit") || text.includes("too many")) {
    return "Terlalu banyak percobaan. Coba lagi sebentar lagi.";
  }

  return "Terjadi kesalahan. Coba lagi.";
}

export function toIndonesianDbError(message: string | undefined) {
  const text = message ?? "";

  if (text.includes("Kamu harus masuk dulu")) {
    return "Kamu harus masuk dulu.";
  }

  if (text.includes("Nama rumah tangga tidak valid")) {
    return "Nama rumah tangga tidak valid.";
  }

  if (text.includes("Kamu sudah tergabung di rumah tangga")) {
    return "Kamu sudah tergabung di rumah tangga.";
  }

  if (text.includes("Kode undangan wajib diisi")) {
    return "Kode undangan wajib diisi.";
  }

  if (text.includes("Kode undangan tidak valid")) {
    return "Kode undangan tidak valid.";
  }

  if (text.includes("Kode undangan sudah dipakai")) {
    return "Kode undangan sudah dipakai atau tidak berlaku.";
  }

  if (text.includes("Kode undangan sudah kedaluwarsa")) {
    return "Kode undangan sudah kedaluwarsa.";
  }

  if (text.includes("Rumah tangga ini sudah penuh")) {
    return "Rumah tangga ini sudah penuh.";
  }

  if (text.includes("Tagihan tidak ditemukan")) {
    return "Tagihan tidak ditemukan.";
  }

  if (text.includes("Tagihan ini sudah nonaktif")) {
    return "Tagihan ini sudah nonaktif.";
  }

  if (text.includes("Tagihan sudah berubah")) {
    return "Tagihan sudah berubah. Muat ulang halaman.";
  }

  if (text.includes("Tanggal pembayaran tidak valid")) {
    return "Tanggal pembayaran tidak valid.";
  }

  return "Tidak bisa menyimpan data. Coba lagi.";
}
