/** Original metallic insignia — not letters. A faceted shield (protection) split by a descending
 *  chevron (strategy, direction), an aperture slit at the crown (observation) and a keystone
 *  core (precision). Same geometry is projected by the searchlight in the shader. */
let uid = 0;
export default function Emblem({ size = 28, className = '', draw = false }: { size?: number; className?: string; draw?: boolean; ring?: boolean }) {
  const id = `emg${++uid}`;
  return (
    <svg width={size} height={size} viewBox="-1.4 -1.4 2.8 2.8" className={`emblem ${draw ? 'emblem--draw' : ''} ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="-1" y1="-1.2" x2="1" y2="1.2" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f2f3f4" />
          <stop offset=".45" stopColor="#8d9399" />
          <stop offset=".6" stopColor="#dfe2e5" />
          <stop offset="1" stopColor="#5d6268" />
        </linearGradient>
      </defs>
      <path className="em-frame" stroke={`url(#${id})`} d="M0 -1.2 L1 -.72 L1 .28 L0 1.2 L-1 .28 L-1 -.72 Z" />
      <path className="em-ring" stroke={`url(#${id})`} d="M-.62 -.42 L0 .3 L.62 -.42" />
      <path className="em-cross" stroke={`url(#${id})`} d="M0 -1.02 V-.58 M-.62 .02 L0 .72 L.62 .02" />
      <path className="em-core" d="M0 .44 L.14 .58 L0 .72 L-.14 .58 Z" />
    </svg>
  );
}
