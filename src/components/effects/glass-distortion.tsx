export default function GlassDistortion() {
  return (
    <svg style={{ position: "absolute", width: 0, height: 0 }} aria-hidden>
      <filter id="glass-distortion" x="0%" y="0%" width="100%" height="100%" filterUnits="objectBoundingBox">
        <feTurbulence type="fractalNoise" baseFrequency="0.001 0.005" numOctaves={1} seed={17} result="turbulence" />
        <feComponentTransfer in="turbulence" result="mapped">
          <feFuncR type="gamma" amplitude={1} exponent={10} offset={0.5} />
          <feFuncG type="gamma" amplitude={0} exponent={1} offset={0} />
          <feFuncB type="gamma" amplitude={0} exponent={1} offset={0.5} />
        </feComponentTransfer>
        <feGaussianBlur in="turbulence" stdDeviation={3} result="softMap" />
        <feSpecularLighting in="softMap" surfaceScale={5} specularConstant={1} specularExponent={100} lightingColor="white" result="specLight">
          <fePointLight x={-200} y={-200} z={300} />
        </feSpecularLighting>
        <feComposite in="specLight" operator="arithmetic" k1={0} k2={1} k3={1} k4={0} result="litImage" />
        <feDisplacementMap in="SourceGraphic" in2="softMap" scale={200} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* Light theme: turns clean shapes into pencil marks (wobbly edge, paper grain) */}
      <filter id="pencil" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={4} result="hand" />
        <feDisplacementMap in="SourceGraphic" in2="hand" scale={6} xChannelSelector="R" yChannelSelector="G" result="drawn" />
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={2} seed={9} result="tooth" />
        <feColorMatrix in="tooth" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -3.2 0 0 2.5" result="grain" />
        <feComposite in="drawn" in2="grain" operator="in" />
      </filter>
      <filter id="pencil-soft" x="-2%" y="-2%" width="104%" height="104%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={2} seed={12} result="hand" />
        <feDisplacementMap in="SourceGraphic" in2="hand" scale={2.5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
