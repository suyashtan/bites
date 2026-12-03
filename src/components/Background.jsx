import Aurora from './reactbits/Aurora/Aurora.jsx';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Aurora needs WebGL2; without it we fall back to a plain CSS glow instead of a blank background.
const hasWebGL2 = (() => {
  try { return Boolean(document.createElement('canvas').getContext('webgl2')); }
  catch { return false; } // no WebGL2 here: the CSS fallback is the intended result, not an error
})();

export default function Background({ colors }) {
  return (
    <div className="backdrop" aria-hidden="true" style={{ '--glow': colors[0] }}>
      {hasWebGL2
        ? <Aurora colorStops={colors} amplitude={1.1} blend={0.6} speed={0.6} height={0.7} opacity={0.75}
            mouseInteraction={false} paused={prefersReducedMotion()} />
        : <div className="backdrop-fallback" />}
    </div>
  );
}
