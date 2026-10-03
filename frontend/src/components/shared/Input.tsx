import { COLORS } from '../../constants/theme'

type InputType = 'text' | 'email' | 'password' | 'phone' | 'number' | 'date' | 'textarea'

interface InputProps {
  type?: InputType
  label?: string
  placeholder?: string
  value?: string | number
  onChange?: (value: string) => void
  disabled?: boolean
  error?: string
  required?: boolean
  rows?: number
  className?: string
}

export function Input({
  type = 'text',
  label,
  placeholder,
  value,
  onChange,
  disabled = false,
  error,
  required = false,
  rows = 4,
  className = '',
}: InputProps) {
  const isTextarea = type === 'textarea'

  const inputStyles = {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: `1px solid ${error ? '#FEC2C2' : COLORS.border}`,
    borderRadius: '6px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    color: COLORS.text.dark,
    backgroundColor: disabled ? COLORS.lightBg : 'white',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'border-color 0.2s',
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    onChange?.(e.target.value)
  }

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label
          style={{
            display: 'block',
            marginBottom: '6px',
            fontSize: '14px',
            fontWeight: '500',
            color: COLORS.text.dark,
          }}
        >
          {label}
          {required && <span style={{ color: '#C00', marginLeft: '4px' }}>*</span>}
        </label>
      )}

      {isTextarea ? (
        <textarea
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          rows={rows}
          style={inputStyles as React.CSSProperties}
        />
      ) : (
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          style={inputStyles as React.CSSProperties}
        />
      )}

      {error && (
        <p
          style={{
            marginTop: '6px',
            fontSize: '12px',
            color: '#C00',
          }}
        >
          {error}
        </p>
      )}
    </div>
  )
}
