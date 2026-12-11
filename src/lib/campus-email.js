// Daftar domain kampus. Tidak lagi dipakai untuk membatasi pendaftaran,
// hanya untuk menandai akun sebagai "Terverifikasi mahasiswa" (lihat Users.js).
export const CAMPUS_EMAIL_DOMAINS = ['mercubuana.ac.id', 'student.mercubuana.ac.id']

export const isCampusEmail = (email) =>
  Boolean(
    email && CAMPUS_EMAIL_DOMAINS.some((domain) => email.toLowerCase().endsWith(`@${domain}`)),
  )