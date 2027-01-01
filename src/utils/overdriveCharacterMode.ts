/**
 * Shared render-style switch for Overdrive cutscenes so both
 * `drawRiderSprite` and `drawRiggedRider` render the articulated Wayang 2D Rig
 * across every single Overdrive animation (Kamehameha, Ryuki Rider Kick,
 * Dragon Summon, Slashes, Anime Movie 3D Overdrives, etc.) without changing
 * any cutscene choreography or touching non-Overdrive pixel previews.
 */
export type OverdriveCharacterStyle = 'pixel' | 'wayang';

let activeStyle: OverdriveCharacterStyle = 'pixel';

export function setOverdriveCharacterStyle(style: OverdriveCharacterStyle): void {
  activeStyle = style;
}

export function getOverdriveCharacterStyle(): OverdriveCharacterStyle {
  return activeStyle;
}
