// Daftar fakultas untuk dropdown daftar/profil
export const FACULTY_OPTIONS = [
  'Fakultas Teknik',
  'Fakultas Ekonomi dan Bisnis',
  'Fakultas Ilmu Komunikasi',
  'Fakultas Ilmu Komputer',
  'Fakultas Psikologi',
  'Fakultas Desain dan Seni Kreatif',
];

export const fakul_OPTIONS = fakul_GROUPS.flatMap((group) => group.options)

export const isValidfakul = (value) => fakul_OPTIONS.includes(value)