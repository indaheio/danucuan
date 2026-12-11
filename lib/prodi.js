// Daftar program studi (dikelompokkan per fakultas) untuk dropdown daftar/profil.
export const PRODI_GROUPS = [
  {
    faculty: 'Fakultas Teknik',
    options: [
      'Teknik Arsitektur',
      'Teknik Elektro',
      'Teknik Industri',
      'Teknik Mesin',
      'Teknik Sipil',
    ],
  },
  {
    faculty: 'Fakultas Ekonomi dan Bisnis',
    options: ['Akuntansi (S1)', 'Manajemen (S1)', 'Akuntansi (D3)', 'Manajemen Perusahaan (D3)'],
  },
  {
    faculty: 'Fakultas Ilmu Komunikasi',
    options: ['Ilmu Komunikasi'],
  },
  {
    faculty: 'Fakultas Ilmu Komputer',
    options: ['Teknik Informatika', 'Sistem Informasi'],
  },
  {
    faculty: 'Fakultas Psikologi',
    options: ['Psikologi'],
  },
  {
    faculty: 'Fakultas Desain dan Seni Kreatif',
    options: ['Desain Komunikasi Visual', 'Desain Interior', 'Desain Produk'],
  },
]

export const PRODI_OPTIONS = PRODI_GROUPS.flatMap((group) => group.options)

export const isValidProdi = (value) => PRODI_OPTIONS.includes(value)
