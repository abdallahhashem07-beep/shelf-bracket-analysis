export const DEFAULTS = {
  force: 95.6,            // N (yield threshold load giving F.S. = 1.00 at x_F = 130 mm, t = 4 mm)
  loadPos: 130,           // mm from back face (x = 0)
  thickness: 4,           // mm (shelf_bracket_drawing.pdf: 4.00 mm)
  width: 20,              // mm (shelf_bracket_drawing.pdf: 20.00 mm)
  filletRadius: 3,        // mm (shelf_bracket_drawing.pdf: R3.00 mm)
  yieldStrength: 220.594, // MPa (Fixed 6.0 Hot Rolled Mild Steel)
  uts: 399.826,           // MPa
  elasticModulus: 210000, // MPa
  armLength: 130,         // mm
  plateHeight: 135,       // mm
  holeLowerY: 35,         // mm from bottom
  holeSpacingY: 80,       // mm between holes
  armHoleFirstX: 35,      // mm from back face (TOP view)
  armHoleSpacingX: 80,    // mm between arm holes (TOP view)
  holeDiameter: 6         // mm
};

export function readAndValidateInputs() {
  const force = parseFloat(document.getElementById('force-input').value);
  const loadPos = parseFloat(document.getElementById('pos-input').value);
  const thickness = parseFloat(document.getElementById('thickness-input').value);

  const errors = [];

  if (isNaN(force) || force <= 0 || force > 50000) {
    errors.push('Applied force F must be between 1 N and 50,000 N.');
  }
  if (isNaN(thickness) || thickness < 1 || thickness > 20) {
    errors.push('Sheet thickness t must be between 1 mm and 20 mm.');
  }

  const minPos = (isNaN(thickness) ? DEFAULTS.thickness : thickness) + DEFAULTS.filletRadius;
  if (isNaN(loadPos) || loadPos < minPos || loadPos > 130) {
    errors.push(`Load position x_F must be between ${minPos.toFixed(1)} mm and 130 mm.`);
  }

  const banner = document.getElementById('validation-banner');
  if (errors.length > 0) {
    banner.textContent = errors.join(' ');
    banner.classList.remove('hidden');
    return null;
  }

  banner.classList.add('hidden');
  return {
    ...DEFAULTS,
    force,
    loadPos,
    thickness
  };
}