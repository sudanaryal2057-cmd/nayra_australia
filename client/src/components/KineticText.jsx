export default function KineticText({ text, baseDelay = 0, style, className = '' }) {
  return (
    <span aria-label={text} style={{ display: 'inline-block' }} className={className}>
      {text.split('').map((ch, i) => (
        <span
          key={`${ch}-${i}`}
          aria-hidden="true"
          className="letter-anim"
          style={{ ...style, display: 'inline-block', animationDelay: `${baseDelay + i * 0.035}s` }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  );
}
