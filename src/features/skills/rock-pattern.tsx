/* Fills as on a printed geological map, so layers differ by pattern and not by colour alone. */
const TILES: Record<string, React.ReactNode> = {
  ai: <path d="M0 9L4 3L8 9L12 3L16 9" />,
  frontend: (
    <g fill="currentColor" stroke="none">
      <circle cx="4" cy="4" r="1.2" />
      <circle cx="12" cy="12" r="1.2" />
    </g>
  ),
  mobile: <path d="M-1 17L17 -1M-1 1L1 -1M15 17L17 15" />,
  cms: <path d="M8 0v16" />,
  backend: <path d="M0 8h16" />,
  cloud: <path d="M0 4h16M0 12h16M8 4v8M0 12v4M16 12v4M0 0v4M16 0v4" />,
};

export function RockPattern({ id }: { id: string }) {
  return (
    <span className="band-pattern">
      <svg className={`band-grain band-grain-${id}`} aria-hidden>
        <pattern id={`rock-${id}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor">
            {TILES[id]}
          </g>
        </pattern>
        <rect width="100%" height="100%" fill={`url(#rock-${id})`} />
      </svg>
    </span>
  );
}
