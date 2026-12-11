import { SelectField } from '@/components/ui'
import { fakulGroups, fakulOptions } from '@/lib/fakul'

export function FakulSelect({ defaultValue = '', label = 'Program studi', ...props }) {
  const legacyValue = defaultValue && !fakulOptions.includes(defaultValue) ? defaultValue : null

  return (
    <SelectField defaultValue={defaultValue} label={label} name="fakul" required {...props}>
      <option disabled value="">
        Pilih Fakultas
      </option>
      {legacyValue && <option value={legacyValue}>{legacyValue}</option>}
      {fakulGroups.map((group) => (
        <optgroup key={group.faculty} label={group.faculty}>
          {group.programs.map((program) => (
            <option key={program} value={program}>
              {program}
            </option>
          ))}
        </optgroup>
      ))}
    </SelectField>
  )
}