/** The hasanat coin: a gold coin with the Arabic letter Ha (ح). Drawn as SVG, so it needs no picture files. */
const DEFS = (
  <defs>
    <radialGradient id="coinG" cx="35%" cy="30%" r="80%">
      <stop offset="0" stopColor="#F7E2A1" /><stop offset=".55" stopColor="#E0B24F" /><stop offset="1" stopColor="#B98A2C" />
    </radialGradient>
  </defs>
);
const Face = ({ cx = 32, cy = 32, k = 1 }: { cx?: number; cy?: number; k?: number }) => (
  <g transform={`translate(${cx - 32 * k} ${cy - 32 * k}) scale(${k})`}>
    <circle cx="32" cy="32" r="30" fill="url(#coinG)" stroke="#9C7420" strokeWidth="2" />
    <circle cx="32" cy="32" r="24" fill="none" stroke="#8A6A1F" strokeOpacity=".45" strokeWidth="1.5" />
    <text x="32" y="44" textAnchor="middle" fontFamily="Amiri, serif" fontSize="34" fontWeight="700" fill="#5A430F">ح</text>
  </g>
);

export function Coin({ size = 48 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>{DEFS}<Face /></svg>;
}

/** Three coins piled up, for "a lot". */
export function CoinStack({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden>
      {DEFS}
      <Face cx={30} cy={64} k={.62} /><Face cx={66} cy={64} k={.62} /><Face cx={48} cy={40} k={.7} />
    </svg>
  );
}

/** A small coin for counting rows of ten. */
export function MiniCoin({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>{DEFS}<circle cx="32" cy="32" r="29" fill="url(#coinG)" stroke="#9C7420" strokeWidth="3" /></svg>;
}
