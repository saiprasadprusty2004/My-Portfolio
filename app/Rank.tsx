import { memo } from "react";

// The shared Three.js canvas drives the reveal. The rank stays accessible
// and is fully visible with reduced motion or without WebGL.
function Rank({ live }: { live: boolean }) {
  return (
    <div id="valorant" className="rankSpace" data-live={live}>
      <div className="rankAura">
        <div className="rank">
          <span className="gem" aria-hidden="true">
            <i />
          </span>
          <div>
            <small>VALORANT rank</small>
            <strong>Diamond 1</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
export default memo(Rank);
