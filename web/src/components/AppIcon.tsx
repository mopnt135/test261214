/** EASY TABLE 앱 아이콘. public/icons/icon.svg와 같은 그림이에요. (HTML 파일 하나로 묶어도 보이도록 코드로 넣었어요) */
export default function AppIcon({ size = 60, invert = false }: { size?: number; invert?: boolean }) {
  const bg = invert ? '#ffffff' : '#ff702f'
  const fg = invert ? '#ff702f' : '#ffffff'
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true" focusable="false">
      <rect width="512" height="512" rx="112" fill={bg} />
      <g fill="none" stroke={fg} strokeWidth="22" strokeLinecap="round">
        <path d="M196 112c-22 26 22 46 0 74" />
        <path d="M256 96c-22 26 22 46 0 74" />
        <path d="M316 112c-22 26 22 46 0 74" />
      </g>
      <path d="M104 244h304a152 152 0 0 1-304 0z" fill={fg} />
      <rect x="192" y="402" width="128" height="22" rx="11" fill={fg} />
    </svg>
  )
}
