export const fakulGroups = [
  'Fakultas Teknik',
  'Fakultas Ekonomi dan Bisnis',
  'Fakultas Ilmu Komunikasi',
  'Fakultas Ilmu Komputer',
  'Fakultas Psikologi',
  'Fakultas Desain dan Seni Kreatif',
];

export const fakulOptions = fakulGroups.flatMap((group) => group.programs)

export const isValidProdi = (value) => fakulOptions.includes(value)