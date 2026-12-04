export function updateUIResults(params, loads, stresses) {
  // Factor of safety badge (Target: F.S. >= 1.0)
  const fosEl = document.getElementById('res-fos');
  const statusEl = document.getElementById('res-status');
  fosEl.textContent = stresses.fos.toFixed(2);

  fosEl.className = 'big-value';
  statusEl.className = 'sub-label';
  if (stresses.fos >= 1.0) {
    fosEl.classList.add('safe-text');
    statusEl.classList.add('safe-text');
    statusEl.textContent = 'SAFE (F.S. ≥ 1.0)';
  } else {
    fosEl.classList.add('danger-text');
    statusEl.classList.add('danger-text');
    statusEl.textContent = 'FAILURE PREDICTED (F.S. < 1.0)';
  }

  // 1. Individual Reactions at Support 1 (Upper Wall Hole) & Support 2 (Lower Wall Hole)
  const s1 = loads.upperSupport;
  const s2 = loads.lowerSupport;

  document.getElementById('res-rx1').textContent = `${s1.Rx.toFixed(1)} N (←)`;
  document.getElementById('res-ry1').textContent = `${s1.Ry.toFixed(1)} N (↑)`;
  document.getElementById('res-rz1').textContent = `${s1.Rz.toFixed(1)} N`;

  document.getElementById('res-rx2').textContent = `+${s2.Rx.toFixed(1)} N (→)`;
  document.getElementById('res-ry2').textContent = `${s2.Ry.toFixed(1)} N (↑)`;
  document.getElementById('res-rz2').textContent = `${s2.Rz.toFixed(1)} N`;

  // 2. Internal Resultants on Bracket Model (N, Vy, Vz, T, My, Mz)
  const il = loads.internalLoads;
  document.getElementById('res-crit-loc').textContent = loads.critLocation;
  document.getElementById('res-n').textContent = `${il.N.toFixed(1)} N`;
  document.getElementById('res-vy').textContent = `${il.Vy.toFixed(1)} N`;
  document.getElementById('res-vz').textContent = `${il.Vz.toFixed(1)} N`;
  document.getElementById('res-t').textContent = `${(il.T / 1000).toFixed(2)} N·m`;
  document.getElementById('res-int-my').textContent = `${(il.My / 1000).toFixed(2)} N·m`;
  document.getElementById('res-int-mz').textContent = `${(il.Mz / 1000).toFixed(2)} N·m`;

  // 3. Stresses on Bracket Model
  document.getElementById('res-sigmax').textContent = `${stresses.sigma_x.toFixed(2)} MPa`;
  document.getElementById('res-tauxy').textContent = `${stresses.tau_xy.toFixed(2)} MPa`;
  document.getElementById('res-sigma1').textContent = `${stresses.sigma_1.toFixed(2)} MPa`;
  document.getElementById('res-sigma2').textContent = `${stresses.sigma_2.toFixed(2)} MPa`;
  document.getElementById('res-taumax').textContent = `${stresses.tau_max.toFixed(2)} MPa`;

  renderFBD(params, loads);
  renderBMD(params, loads);
  renderEquations(params, loads, stresses);
}

function renderFBD(params, loads) {
  const svg = document.getElementById('fbd-svg');
  const scale = 2.0;
  const ox = 155;
  const oy = 300;

  const armW = params.armLength * scale;
  const plateH = params.plateHeight * scale;
  const t = params.thickness * scale;
  const rIn = params.filletRadius * scale;
  const rOut = (params.thickness + params.filletRadius) * scale;
  const supX = ox + (params.thickness / 2) * scale;
  const yLow = oy - 35 * scale;
  const yHigh = oy - 115 * scale;

  const loadX = ox + params.loadPos * scale;
  const s1 = loads.upperSupport;
  const s2 = loads.lowerSupport;

  const bracketPath = `
    M ${ox},${oy}
    L ${ox + t},${oy}
    L ${ox + t},${oy - plateH + rOut}
    A ${rIn} ${rIn} 0 0 1 ${ox + rOut},${oy - plateH + t}
    L ${ox + armW},${oy - plateH + t}
    L ${ox + armW},${oy - plateH}
    L ${ox + rOut},${oy - plateH}
    A ${rOut} ${rOut} 0 0 0 ${ox},${oy - plateH + rOut}
    Z
  `;

  svg.innerHTML = `
    <!-- Wall Reference -->
    <rect x="${ox - 14}" y="${oy - plateH - 15}" width="14" height="${plateH + 30}" fill="#cbd5e1" />
    <line x1="${ox}" y1="${oy - plateH - 15}" x2="${ox}" y2="${oy + 15}" stroke="#334155" stroke-width="2" />

    <!-- L-Bracket Outline -->
    <path d="${bracketPath}" fill="#94a3b8" stroke="#1e293b" stroke-width="1.5" />

    <!-- Support Centerline -->
    <line x1="${supX}" y1="${yHigh - 15}" x2="${supX}" y2="${yLow + 15}" stroke="#1d4ed8" stroke-dasharray="3,3" />

    <!-- Support 1: Upper Wall Hole (y = 115 mm) -->
    <circle cx="${supX}" cy="${yHigh}" r="5" fill="#1d4ed8" />
    <line x1="${ox - 42}" y1="${yHigh}" x2="${ox - 4}" y2="${yHigh}" stroke="#1d4ed8" stroke-width="2" />
    <polygon points="${ox - 46},${yHigh} ${ox - 38},${yHigh - 4} ${ox - 38},${yHigh + 4}" fill="#1d4ed8" />
    <line x1="${ox - 22}" y1="${yHigh + 22}" x2="${ox - 22}" y2="${yHigh - 6}" stroke="#15803d" stroke-width="2" />
    <polygon points="${ox - 22},${yHigh - 10} ${ox - 26},${yHigh - 3} ${ox - 18},${yHigh - 3}" fill="#15803d" />
    <text x="6" y="${yHigh - 12}" font-size="10.5" fill="#1d4ed8" font-weight="bold">Support 1 (y = 115 mm)</text>
    <text x="6" y="${yHigh + 2}" font-size="10" fill="#1e293b">Rx1 = ${s1.Rx.toFixed(1)} N (←)</text>
    <text x="6" y="${yHigh + 15}" font-size="10" fill="#15803d">Ry1 = ${s1.Ry.toFixed(1)} N (↑)</text>

    <!-- Support 2: Lower Wall Hole (y = 35 mm) -->
    <circle cx="${supX}" cy="${yLow}" r="5" fill="#1d4ed8" />
    <line x1="${ox - 46}" y1="${yLow}" x2="${ox - 6}" y2="${yLow}" stroke="#1d4ed8" stroke-width="2" />
    <polygon points="${ox - 2},${yLow} ${ox - 10},${yLow - 4} ${ox - 10},${yLow + 4}" fill="#1d4ed8" />
    <line x1="${ox - 22}" y1="${yLow + 22}" x2="${ox - 22}" y2="${yLow - 6}" stroke="#15803d" stroke-width="2" />
    <polygon points="${ox - 22},${yLow - 10} ${ox - 26},${yLow - 3} ${ox - 18},${yLow - 3}" fill="#15803d" />
    <text x="6" y="${yLow - 12}" font-size="10.5" fill="#1d4ed8" font-weight="bold">Support 2 (y = 35 mm)</text>
    <text x="6" y="${yLow + 2}" font-size="10" fill="#1e293b">Rx2 = +${s2.Rx.toFixed(1)} N (→)</text>
    <text x="6" y="${yLow + 15}" font-size="10" fill="#15803d">Ry2 = ${s2.Ry.toFixed(1)} N (↑)</text>

    <!-- Applied Force F -->
    <line x1="${loadX}" y1="${oy - plateH - 42}" x2="${loadX}" y2="${oy - plateH - 4}" stroke="#dc2626" stroke-width="2.5" />
    <polygon points="${loadX},${oy - plateH} ${loadX - 5},${oy - plateH - 10} ${loadX + 5},${oy - plateH - 10}" fill="#dc2626" />
    <text x="${loadX - 32}" y="${oy - plateH - 47}" font-size="12" fill="#dc2626" font-weight="bold">F = ${params.force} N</text>

    <!-- Lever Arm from Support Centerline (x_F - x_sup) -->
    <line x1="${supX}" y1="${oy - plateH - 18}" x2="${loadX}" y2="${oy - plateH - 18}" stroke="#475569" stroke-dasharray="4,3" />
    <text x="${(supX + loadX) / 2 - 36}" y="${oy - plateH - 22}" font-size="10.5" fill="#334155">d = ${loads.leverArmFromSupportLine.toFixed(1)} mm</text>
  `;
}

function renderBMD(params, loads) {
  const svg = document.getElementById('bmd-svg');
  const ox = 70;
  const baseY = 175;
  const maxW = 400;

  const maxX = params.armLength;
  const xScale = maxW / maxX;

  const xCrit = ox + loads.xCrit * xScale;
  const xLoad = ox + params.loadPos * xScale;

  const maxM = Math.max(loads.internalLoads.Mz, 1);
  const yScale = 115 / maxM;
  const yCrit = baseY - loads.internalLoads.Mz * yScale;

  const points = `${xCrit},${baseY} ${xCrit},${yCrit} ${xLoad},${baseY}`;

  svg.innerHTML = `
    <line x1="${ox}" y1="${baseY}" x2="${ox + maxW + 20}" y2="${baseY}" stroke="#334155" stroke-width="1.5" />
    <line x1="${ox}" y1="35" x2="${ox}" y2="305" stroke="#334155" stroke-width="1.5" />

    <polygon points="${points}" fill="rgba(29, 78, 216, 0.18)" stroke="#1d4ed8" stroke-width="2" />

    <circle cx="${xCrit}" cy="${yCrit}" r="4.5" fill="#dc2626" />
    <text x="${xCrit + 8}" y="${yCrit - 8}" font-size="11.5" fill="#1e293b" font-weight="bold">
      Mz,max = ${(loads.internalLoads.Mz / 1000).toFixed(2)} N·m (at x = ${loads.xCrit.toFixed(1)} mm)
    </text>

    <text x="${ox + 10}" y="25" font-size="12" fill="#334155" font-weight="bold">Bending Moment Diagram Mz(x) along Horizontal Arm</text>
    <text x="${ox + maxW - 65}" y="${baseY + 20}" font-size="11" fill="#475569">x (mm) →</text>
  `;
}

function renderEquations(params, loads, stresses) {
  const container = document.getElementById('equations-output');
  const s1 = loads.upperSupport;
  const s2 = loads.lowerSupport;
  const il = loads.internalLoads;

  container.innerHTML = `
    <div class="eq-card">
      <h4>1. Individual Support Reactions (Two Wall &empty;6 Holes)</h4>

      <div class="eq-step">
        <div class="eq-label">Support Coordinates &amp; Moment Lever Arm (t = ${params.thickness} mm)</div>
        <div class="eq-math">
          x<sub>sup</sub> = t / 2 = ${params.thickness} / 2 = <span class="eq-result">${s1.x.toFixed(1)} mm</span> &nbsp;&nbsp;|&nbsp;&nbsp;
          Hole Spacing s = 115 &minus; 35 = <span class="eq-result">80.0 mm</span><br/>
          Lever arm d = x<sub>F</sub> &minus; x<sub>sup</sub> = ${params.loadPos} &minus; ${s1.x.toFixed(1)} = <span class="eq-result">${loads.leverArmFromSupportLine.toFixed(1)} mm</span>
        </div>
      </div>

      <div class="eq-step">
        <div class="eq-label">Support 1 &mdash; Upper Wall Hole (y<sub>1</sub> = 115 mm)</div>
        <div class="eq-math">
          &Sigma;M<sub>2</sub> = 0 &rArr; R<sub>x1</sub> = &minus;(F &times; d) / s = &minus;(${params.force} &times; ${loads.leverArmFromSupportLine.toFixed(1)}) / 80 = <span class="eq-result">${s1.Rx.toFixed(1)} N (&larr;)</span><br/>
          R<sub>y1</sub> = F / 2 = ${params.force} / 2 = <span class="eq-result">${s1.Ry.toFixed(1)} N (&uarr;)</span> &nbsp;&nbsp;|&nbsp;&nbsp;
          <span class="eq-result">R<sub>z1</sub> = 0.0 N</span>
        </div>
      </div>

      <div class="eq-step">
        <div class="eq-label">Support 2 &mdash; Lower Wall Hole (y<sub>2</sub> = 35 mm)</div>
        <div class="eq-math">
          &Sigma;F<sub>x</sub> = 0 &rArr; R<sub>x2</sub> = &minus;R<sub>x1</sub> = +(F &times; d) / s = <span class="eq-result">+${s2.Rx.toFixed(1)} N (&rarr;)</span><br/>
          &Sigma;F<sub>y</sub> = 0 &rArr; R<sub>y2</sub> = F / 2 = ${params.force} / 2 = <span class="eq-result">${s2.Ry.toFixed(1)} N (&uarr;)</span> &nbsp;&nbsp;|&nbsp;&nbsp;
          <span class="eq-result">R<sub>z2</sub> = 0.0 N</span>
        </div>
      </div>
    </div>

    <div class="eq-card">
      <h4>2. Internal Section Resultants on Model (N, V<sub>y</sub>, V<sub>z</sub>, T, M<sub>y</sub>, M<sub>z</sub>)</h4>

      <div class="eq-step">
        <div class="eq-label">Critical Section Location (${loads.critLocation})</div>
        <div class="eq-math">
          x<sub>crit</sub> = t + R = ${params.thickness} + ${params.filletRadius} = <span class="eq-result">${loads.xCrit.toFixed(1)} mm</span><br/>
          Arm overhang from fillet tangent: L<sub>arm</sub> = x<sub>F</sub> &minus; x<sub>crit</sub> = ${params.loadPos} &minus; ${loads.xCrit.toFixed(1)} = <span class="eq-result">${loads.armLever.toFixed(1)} mm</span>
        </div>
      </div>

      <div class="eq-step">
        <div class="eq-label">Internal Force &amp; Moment Resultants</div>
        <div class="eq-math">
          Axial Force: <span class="eq-result">N = ${il.N.toFixed(1)} N</span> &nbsp;&nbsp;|&nbsp;&nbsp;
          In-Plane Shear: <span class="eq-result">V<sub>y</sub> = F = ${il.Vy.toFixed(1)} N</span> &nbsp;&nbsp;|&nbsp;&nbsp;
          Out-of-Plane Shear: <span class="eq-result">V<sub>z</sub> = ${il.Vz.toFixed(1)} N</span><br/>
          Torque: <span class="eq-result">T = ${(il.T / 1000).toFixed(2)} N&middot;m</span> &nbsp;&nbsp;|&nbsp;&nbsp;
          Out-of-Plane Moment: <span class="eq-result">M<sub>y</sub> = ${(il.My / 1000).toFixed(2)} N&middot;m</span><br/>
          In-Plane Bending Moment: M<sub>z</sub> = F &times; L<sub>arm</sub> = ${params.force} &times; ${loads.armLever.toFixed(1)} = <span class="eq-result">${(il.Mz / 1000).toFixed(2)} N&middot;m</span>
        </div>
      </div>

      <div class="eq-step">
        <div class="eq-label">Cross-Section Properties (b = ${params.width} mm, t = ${params.thickness} mm)</div>
        <div class="eq-math">
          A = b &times; t = ${params.width} &times; ${params.thickness} = <span class="eq-result">${loads.area.toFixed(1)} mm&sup2;</span> &nbsp;&nbsp;|&nbsp;&nbsp;
          S<sub>z</sub> = (b &times; t&sup2;) / 6 = (${params.width} &times; ${params.thickness}&sup2;) / 6 = <span class="eq-result">${loads.sectionModulusZ.toFixed(2)} mm&sup3;</span>
        </div>
      </div>
    </div>

    <div class="eq-card">
      <h4>3. Normal &amp; Shear Stresses on Model</h4>

      <div class="eq-step">
        <div class="eq-label">Maximum Normal Stress (&sigma;<sub>x</sub>)</div>
        <div class="eq-math">
          &sigma;<sub>x</sub> = (N / A) + (M<sub>z</sub> / S<sub>z</sub>) + (M<sub>y</sub> / S<sub>y</sub>)<br/>
          &sigma;<sub>x</sub> = 0 + (${il.Mz.toFixed(1)} / ${loads.sectionModulusZ.toFixed(2)}) + 0 = <span class="eq-result">${stresses.sigma_x.toFixed(2)} MPa</span>
        </div>
      </div>

      <div class="eq-step">
        <div class="eq-label">Maximum Transverse Shear Stress (&tau;<sub>xy</sub>)</div>
        <div class="eq-math">
          &tau;<sub>xy</sub> = (1.5 &times; V<sub>y</sub>) / A = (1.5 &times; ${il.Vy.toFixed(1)}) / ${loads.area.toFixed(1)} = <span class="eq-result">${stresses.tau_xy.toFixed(2)} MPa</span>
        </div>
      </div>
    </div>

    <div class="eq-card">
      <h4>4. Principal Stresses, Max Shear &amp; Factor of Safety</h4>

      <div class="eq-step">
        <div class="eq-label">Principal Stresses (&sigma;<sub>1</sub>, &sigma;<sub>2</sub>) &amp; Max In-Plane Shear (&tau;<sub>max</sub>)</div>
        <div class="eq-math">
          &sigma;<sub>1,2</sub> = (&sigma;<sub>x</sub> / 2) &plusmn; &radic;[ (&sigma;<sub>x</sub> / 2)&sup2; + &tau;<sub>xy</sub>&sup2; ]<br/>
          &sigma;<sub>1</sub> = <span class="eq-result">${stresses.sigma_1.toFixed(2)} MPa</span> &nbsp;&nbsp;|&nbsp;&nbsp;
          &sigma;<sub>2</sub> = <span class="eq-result">${stresses.sigma_2.toFixed(2)} MPa</span><br/>
          &tau;<sub>max</sub> = (&sigma;<sub>1</sub> &minus; &sigma;<sub>2</sub>) / 2 = <span class="eq-result">${stresses.tau_max.toFixed(2)} MPa</span>
        </div>
      </div>

      <div class="eq-step">
        <div class="eq-label">Factor of Safety (6.0 Hot Rolled Mild Steel, &sigma;<sub>fail</sub> = ${stresses.sigma_fail} MPa)</div>
        <div class="eq-math">
          F.S. = &sigma;<sub>fail</sub> / &sigma;<sub>allow</sub> = ${stresses.sigma_fail} / ${stresses.sigma_allow.toFixed(2)} = <span class="eq-result">${stresses.fos.toFixed(2)}</span>
        </div>
      </div>
    </div>
  `;
}