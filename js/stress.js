/**
 * Calculates stresses on the bracket model from the 6 internal resultants
 * (N, Vy, Vz, T, My, Mz) and evaluates Factor of Safety using:
 *   F.S. = sigma_fail / sigma_allow
 * where sigma_fail = Sy and sigma_allow = sigma_1 (maximum principal stress).
 */
export function calculateStresses(params, loads) {
  const { yieldStrength: sigma_fail, width: b, thickness: t } = params;
  const { area, sectionModulusZ, sectionModulusY, internalLoads } = loads;
  const { N, Vy, Vz, T, My, Mz } = internalLoads;

  // 1. Normal stresses on the model (MPa = N/mm^2)
  const sigma_axial = N / area;
  const sigma_bending_z = Mz / sectionModulusZ;
  const sigma_bending_y = My / sectionModulusY;
  const sigma_x = sigma_axial + sigma_bending_z + sigma_bending_y;
  const sigma_y = 0;

  // 2. Shear stresses on the model (transverse Vy, Vz + torsional T for rectangular cross-section)
  const tau_vy = (1.5 * Vy) / area;
  const tau_vz = (1.5 * Vz) / area;

  const a_rect = Math.max(b, t);
  const b_rect = Math.min(b, t);
  const alpha_t = 1 / 3 - 0.21 * (b_rect / a_rect) * (1 - Math.pow(b_rect / a_rect, 4) / 12);
  const tau_torsion = T > 0 ? T / (alpha_t * a_rect * Math.pow(b_rect, 2)) : 0;

  const tau_xy = Math.sqrt(Math.pow(tau_vy, 2) + Math.pow(tau_vz, 2)) + tau_torsion;

  // 3. Principal stresses & maximum in-plane shear stress
  const avg = (sigma_x + sigma_y) / 2;
  const radius = Math.sqrt(Math.pow((sigma_x - sigma_y) / 2, 2) + Math.pow(tau_xy, 2));

  const sigma_1 = avg + radius;
  const sigma_2 = avg - radius;
  const tau_max = radius;

  // 4. Factor of Safety: F.S. = sigma_fail / sigma_allow
  const sigma_allow = sigma_1;
  const fos = sigma_allow > 0 ? sigma_fail / sigma_allow : Infinity;

  return {
    sigma_axial,
    sigma_bending_z,
    sigma_bending_y,
    sigma_x,
    tau_vy,
    tau_vz,
    tau_torsion,
    tau_xy,
    sigma_1,
    sigma_2,
    tau_max,
    sigma_fail,
    sigma_allow,
    fos
  };
}