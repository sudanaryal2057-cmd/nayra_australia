import { useSettings } from '../context/SettingsContext';

export default function StoreLogo({ height = 32, dark = false }) {
  const { settings } = useSettings();

  if (settings.logoImageUrl) {
    return <img src={settings.logoImageUrl} alt={settings.storeName} style={{ height, display: 'block', objectFit: 'contain' }} />;
  }

  const textColor = dark ? '#FFFFFF' : 'var(--ink)';

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: height * 0.22 }}>
      <svg width={height} height={height} viewBox="0 0 32 32" fill="none" style={{ flexShrink: 0 }}>
        <circle cx="16" cy="16" r="15" fill="var(--accent)" />
        <circle cx="11" cy="16" r="4.6" stroke="white" strokeWidth="1.8" fill="none" />
        <circle cx="21" cy="16" r="4.6" stroke="white" strokeWidth="1.8" fill="none" />
        <line x1="15.2" y1="15.3" x2="16.8" y2="15.3" stroke="white" strokeWidth="1.8" />
        <line x1="6.6" y1="15" x2="5" y2="13.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span style={{
        fontSize: height * 0.62,
        fontWeight: 800,
        letterSpacing: '-0.02em',
        color: textColor,
        whiteSpace: 'nowrap',
        lineHeight: 1,
      }}>
        {settings.storeName}
      </span>
    </span>
  );
}
