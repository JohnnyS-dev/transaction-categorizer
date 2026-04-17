export default function DemoModeToggle({ isOn, onToggle }) {
  return (
    <div className="demo-toggle-wrap">
      <span>Try Demo</span>
      <button
        className={`demo-toggle-switch ${isOn ? 'demo-toggle-switch--on' : ''}`}
        onClick={onToggle}
        aria-pressed={isOn}
        aria-label="Toggle demo mode"
        type="button"
      >
        <span className="demo-toggle-switch__thumb" />
      </button>
    </div>
  )
}
