/** `value` is a percentage. */
export function ProgressBar({value, label}) {
  return (
    <progress
      value={value}
      max={100}
      aria-label={label}
      style={{
        // The Studio's CSS reset strips the native bar, leaving raw green on grey
        all: 'revert',
        display: 'block',
        width: '100%',
        accentColor: 'var(--card-focus-ring-color)',
      }}
    />
  )
}
