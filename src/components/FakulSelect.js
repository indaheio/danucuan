import { SelectField } from '@/components/ui'
import { fakulOptions } from '@/lib/fakul'

export function FakulSelect({ defaultValue = '', label = 'Fakultas', ...props }) {
  const legacyValue = defaultValue && !fakulOptions.includes(defaultValue) ? defaultValue : null

  return (
    <SelectField defaultValue={defaultValue} label={label} name="prodi" required {...props}>
      <option disabled value="">
        Pilih fakultas
      </option>
      {legacyValue && <option value={legacyValue}>{legacyValue}</option>}
      {fakulOptions.map((fakultas) => (
        <option key={fakultas} value={fakultas}>
          {fakultas}
        </option>
      ))}
    </SelectField>
  )
}