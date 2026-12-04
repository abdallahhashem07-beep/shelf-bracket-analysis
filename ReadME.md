# Shelf Bracket Stress Analysis Web Application

An interactive browser-based structural mechanics and 3D visualization tool for analyzing an L-shaped wall-mounted shelf bracket fabricated from **6.0 Hot Rolled Mild Steel**.

## 1. Component Geometry & Material Specifications

All geometric parameters match the SolidWorks engineering drawing (`shelf_bracket_drawing.pdf`):

| Parameter | Symbol | Value | Notes |
| ----- | ----- | ----- | ----- |
| **Vertical Wall Plate Height** | H | 135.00 mm | Mounted flush against vertical wall (x = 0) |
| **Horizontal Shelf Arm Length** | L | 130.00 mm | Measured from outer back wall face |
| **Bracket Width** | b | 20.00 mm | Uniform cross-sectional width |
| **Sheet Thickness** | t | 4.00 mm | Uniform thickness along vertical & horizontal legs |
| **Inner Bend Fillet Radius** | R | 3.00 mm | Outer bend radius R<sub>out</sub> = t + R = 7.00 mm |
| **Wall Mounting Holes** | d<sub>hole</sub> | 2 &times; &varnothing;6.00 mm | Centered at x<sub>sup</sub> = 2.0 mm; y<sub>1</sub> = 115 mm, y<sub>2</sub> = 35 mm (s = 80 mm) |
| **Shelf Mounting Holes** | d<sub>shelf</sub> | 2 &times; &varnothing;6.00 mm | Centered along arm at x = 35 mm and x = 115 mm |
| **Material** | &mdash; | **6.0 Hot Rolled Mild Steel** | Yield Strength &sigma;<sub>fail</sub> = S<sub>y</sub> = 220.594 MPa (Fixed) |
| **Ultimate Tensile Strength** | S<sub>ut</sub> | 399.826 MPa | SolidWorks material library reference |
| **Elastic & Shear Moduli** | E, G | 210,000 MPa, 79,000 MPa | Poisson's ratio &nu; = 0.28, Density &rho; = 7800 kg/m<sup>3</sup> |

## 2. Features

* **Interactive 3D CAD Viewer (Three.js):** Loads `model/shelf_bracket.glb` (with an automatic parametric procedural fallback matching the exact 130 &times; 135 &times; 20 mm, t = 4 mm, R = 3 mm geometry) with orbit controls, downward force vector arrow, and dual &varnothing;6 mm wall fastener indicators.
* **Individual Hole Support Reactions:** Evaluates exact 3D reaction components (R<sub>x</sub>, R<sub>y</sub>, R<sub>z</sub>) separately at the upper mounting hole (y = 115 mm) and lower mounting hole (y = 35 mm).
* **Critical Section Stress & Failure Analysis:** Computes all six internal section resultants (N, V<sub>y</sub>, V<sub>z</sub>, T, M<sub>y</sub>, M<sub>z</sub>) at the inner fillet tangent root (x<sub>crit</sub> = t + R = 7.0 mm), normal stress (&sigma;<sub>x</sub>), transverse shear stress (&tau;<sub>xy</sub>), principal stresses (&sigma;<sub>1</sub>, &sigma;<sub>2</sub>), maximum in-plane shear stress (&tau;<sub>max</sub>), and Factor of Safety (F.S. = &sigma;<sub>fail</sub> / &sigma;<sub>allow</sub>).
* **Dynamic SVG Diagrams:** Live-updating Free-Body Diagram (FBD) and Bending Moment Diagram M<sub>z</sub>(x) with live equation substitutions.
* **Clean Engineering Interface:** Styled with an architectural monochrome and warm stone palette (`#F2F2F2`, `#EAE4D5`, `#B6B09F`, `#000000`) for clear visual hierarchy and readability.

## 3. Governing Analytical Equations

### A. Individual Support Reactions (Two &varnothing;6 mm Wall Holes)

With the support centerline at x<sub>sup</sub> = t / 2 = 2.0 mm, hole spacing s = 115 &minus; 35 = 80.0 mm, and horizontal moment arm d = x<sub>F</sub> &minus; x<sub>sup</sub>:

* **Support 1 &mdash; Upper Hole (y<sub>1</sub> = 115 mm):**
  * R<sub>x1</sub> = &minus;(F &times; d) / s &nbsp;(&larr;)
  * R<sub>y1</sub> = F / 2 &nbsp;(&uarr;)
  * R<sub>z1</sub> = 0
* **Support 2 &mdash; Lower Hole (y<sub>2</sub> = 35 mm):**
  * R<sub>x2</sub> = +(F &times; d) / s &nbsp;(&rarr;)
  * R<sub>y2</sub> = F / 2 &nbsp;(&uarr;)
  * R<sub>z2</sub> = 0

### B. Internal Section Resultants at Fillet Tangent Root (x<sub>crit</sub> = t + R = 7.0 mm)

For an overhanging lever arm L<sub>arm</sub> = x<sub>F</sub> &minus; x<sub>crit</sub>:

* **Axial & Shear Forces:** N = 0, &nbsp; V<sub>y</sub> = F, &nbsp; V<sub>z</sub> = 0
* **Moments & Torque:** T = 0, &nbsp; M<sub>y</sub> = 0, &nbsp; M<sub>z</sub> = F &times; L<sub>arm</sub>

### C. Cross-Sectional Properties & Stresses

For a rectangular cross-section (b = 20 mm, t = 4 mm):

* **Area & Section Modulus:** A = b &times; t = 80.0 mm<sup>2</sup>, &nbsp; S<sub>z</sub> = (b &times; t<sup>2</sup>) / 6 = 53.33 mm<sup>3</sup>
* **Normal & Shear Stresses:** &sigma;<sub>x</sub> = (N / A) + (M<sub>z</sub> / S<sub>z</sub>) + (M<sub>y</sub> / S<sub>y</sub>), &nbsp; &tau;<sub>xy</sub> = (1.5 &times; V<sub>y</sub>) / A
* **Principal & Max Shear Stresses:** &sigma;<sub>1,2</sub> = (&sigma;<sub>x</sub> / 2) &plusmn; &radic;[ (&sigma;<sub>x</sub> / 2)<sup>2</sup> + &tau;<sub>xy</sub><sup>2</sup> ], &nbsp; &tau;<sub>max</sub> = (&sigma;<sub>1</sub> &minus; &sigma;<sub>2</sub>) / 2

### D. Factor of Safety

Using &sigma;<sub>fail</sub> = S<sub>y</sub> = 220.594 MPa and &sigma;<sub>allow</sub> = &sigma;<sub>1</sub>:

* **Factor of Safety:** F.S. = &sigma;<sub>fail</sub> / &sigma;<sub>allow</sub>

## 4. Load Case Presets (x<sub>F</sub> = 130 mm, t = 4 mm)

| Parameter | Load Case 1 (F = 95.6 N) | Load Case 2 (F = 50.0 N) |
| ----- | ----- | ----- |
| **Upper Hole Reaction R<sub>x1</sub>** | &minus;153.0 N (&larr;) | &minus;80.0 N (&larr;) |
| **Lower Hole Reaction R<sub>x2</sub>** | +153.0 N (&rarr;) | +80.0 N (&rarr;) |
| **Vertical Hole Reactions R<sub>y1</sub>, R<sub>y2</sub>** | 47.8 N (&uarr;) | 25.0 N (&uarr;) |
| **Critical Bending Moment M<sub>z</sub>** | 11.76 N&middot;m | 6.15 N&middot;m |
| **Max Normal Stress &sigma;<sub>x</sub>** | 220.48 MPa | 115.31 MPa |
| **Max Principal Stress &sigma;<sub>1</sub> (&sigma;<sub>allow</sub>)** | 220.49 MPa | 115.32 MPa |
| **Factor of Safety (F.S.)** | 1.00 (Yield Threshold) | 1.91 (Safe) |

## 5. Project Structure & Running Locally

```text
├── index.html                  # Main application layout & results dashboard
├── ReadMe.md                   # Project documentation
├── css/
│   └── style.css               # Responsive grid & monochrome stone UI styling
├── images/
│   └── reference.png           # Engineering drawing reference
├── js/
│   ├── main.js                 # Event listeners & analysis orchestration
│   ├── controls.js             # Fixed drawing constants & input validation
│   ├── calculations.js         # Static equilibrium & internal section loads
│   ├── stress.js               # Normal, shear, principal stresses & F.S.
│   ├── model.js                # Three.js WebGL viewer & load vector markers
│   └── visualization.js        # Live SVG diagrams & governing equations
└── model/
    └── shelf_bracket.glb       # Exported SolidWorks 3D model
```

### How to Run Locally

Because the project uses ES6 modules (`type="module"`) and loads `.glb` assets, serve the directory through a local HTTP server rather than opening `index.html` directly via `file://`:

```bash
# Using Python 3
python -m http.server 8000

# Or using Node.js (npx)
npx serve .
```

Then open `http://localhost:8000` in your browser.