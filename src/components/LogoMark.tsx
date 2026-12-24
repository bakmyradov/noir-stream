export default function LogoMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="22" cy="22" r="21" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.3"/>
      <circle cx="22" cy="22" r="16" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.15"/>
      {[0, 1, 2, 3, 4, 5].map(i => (
        <line key={i} x1="22" y1="6" x2="22" y2="38"
          stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.2"
          transform={`rotate(${i * 30} 22 22)`}
        />
      ))}
      <text x="22" y="28.5" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="300" fontSize="19" fill="currentColor" letterSpacing="0">N</text>
    </svg>
  )
}
