/**
 * Solves individual reactions at the two wall mounting hole supports and
 * internal section resultants (N, Vy, Vz, T, My, Mz) for the L-shaped
 * shelf bracket (130 x 135 x 20 mm, t = 4 mm, inner fillet R = 3 mm).
 */
export function calculateLoads(params) {
  const {
    force: F,
    loadPos: xF,
    thickness: t,
    width: b,
    filletRadius: R,
    holeLowerY,
    holeSpacingY
  } = params;

  // Cross-sectional properties (rectangular section b x t = 20 x 4 mm)
  const area = b * t; // 80 mm^2
  const Iz = (b * Math.pow(t, 3)) / 12; // mm^4 (in-plane bending about Z)
  const Iy = (t * Math.pow(b, 3)) / 12; // mm^4 (out-of-plane bending about Y)
  const sectionModulusZ = (b * Math.pow(t, 2)) / 6; // 53.33 mm^3
  const sectionModulusY = (t * Math.pow(b, 2)) / 6; // 266.67 mm^3

  // Two-hole wall support geometry
  const xSupport = t / 2; // centerline of vertical mounting plate (2.0 mm for t = 4 mm)
  const yUpper = holeLowerY + holeSpacingY; // 115 mm
  const yLower = holeLowerY;                // 35 mm
  const leverArmFromSupportLine = Math.max(0, xF - xSupport);
  const overturningMoment = F * leverArmFromSupportLine; // N*mm

  // Individual 3D Reactions at Support 1 (Upper Wall Hole) and Support 2 (Lower Wall Hole)
  const upperSupport = {
    x: xSupport,
    y: yUpper,
    Rx: -overturningMoment / holeSpacingY, // N (leftward pull into wall)
    Ry: F / 2,                             // N (upward shear)
    Rz: 0                                  // N
  };

  const lowerSupport = {
    x: xSupport,
    y: yLower,
    Rx: overturningMoment / holeSpacingY,  // N (rightward wall bearing)
    Ry: F / 2,                             // N (upward shear)
    Rz: 0                                  // N
  };

  // Critical section at tangent point of inner bend fillet: x_crit = t + R = 4 + 3 = 7 mm
  const xCrit = t + R;
  const armLever = Math.max(0, xF - xCrit);
  const Mz = F * armLever; // N*mm

  const critLocation = `Fillet Tangent Root (x = ${xCrit.toFixed(1)} mm)`;

  return {
    area,
    Iz,
    Iy,
    sectionModulusZ,
    sectionModulusY,
    xCrit,
    armLever,
    leverArmFromSupportLine,
    overturningMoment,
    upperSupport,
    lowerSupport,
    critLocation,
    internalLoads: {
      N: 0,
      Vy: F,
      Vz: 0,
      T: 0,
      My: 0,
      Mz
    }
  };
}