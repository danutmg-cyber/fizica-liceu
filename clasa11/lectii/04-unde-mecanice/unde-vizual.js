(() => {
  const panel = document.querySelector('.wave-opening');
  const canvas = panel.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const mode = Number(panel.dataset.wave);
  const control = panel.querySelector('select');
  const button = panel.querySelector('button');
  const progress = panel.querySelector('[data-time]');
  const reset = panel.querySelector('[data-reset]');
  const blue = '#164bc1', orange = '#b54708', green = '#087461', gray = '#64748b';
  const left = 64, width = 632, right = left + width, tau = 2 * Math.PI;
  let time = 0, last = null, frame = 0;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const value = () => Number(control?.value || 0);
  const pi = Math.PI;
  function line(x, y, X, Y, color = gray, thickness = 1) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.moveTo(x, y);
    ctx.lineTo(X, Y);
    ctx.stroke();
  }
  function text(label, x, y, color = '#16243c', center = false) {
    ctx.fillStyle = color;
    ctx.font = 'bold 19px system-ui';
    ctx.textAlign = center ? 'center' : 'left';
    ctx.fillText(label, x, y);
  }
  function dot(x, y, color = orange) {
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(x, y, 5, 0, tau);
    ctx.fill();
  }
  function span(x, X, y, label, color = gray) {
    line(x, y, X, y, color, 2);
    line(x, y - 5, x, y + 5, color, 2);
    line(X, y - 5, X, y + 5, color, 2);
    text(label, (x + X) / 2, y - 9, color, true);
  }
  function arrow(x, y, X, Y, color) {
    const angle = Math.atan2(Y - y, X - x);
    line(x, y, X, Y, color, 3);
    for (const sign of [-1, 1]) {
      const a = angle + sign * .5;
      line(X, Y, X - 11 * Math.cos(a), Y - 11 * Math.sin(a), color, 3);
    }
  }
  function curve(y, fn, color = blue, start = left, end = right) {
    line(start, y, end, y);
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    for (let x = start; x <= end; x++) {
      const Y = y - fn((x - start) / (end - start));
      if (x === start) ctx.moveTo(x, Y);
      else ctx.lineTo(x, Y);
    }
    ctx.stroke();
  }
  function arc(x, y, r, a, b, color) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.arc(x, y, r, a, b);
    ctx.stroke();
  }
  function progressive(phase) {
    const wave = x => 40 * Math.cos(tau * (4 * x - phase));
    curve(126, wave);
    const crest = left + width * (1 + phase % 1) / 4;
    dot(crest, 86);
    dot(crest + width / 4, 86);
    span(crest, crest + width / 4, 66, mode === 15 ? 'λ = 0,75 m' : 'λ', orange);
    text('u', 42, 71);
    text('x', 710, 130);
    arrow(550, 196, 692, 196, green);
    text('V', 606, 184, green);
  }
  function standing(n, y, phase) {
    curve(y, x => 44 * Math.sin(n * pi * x) * Math.cos(tau * phase));
    for (let k = 0; k <= n; k++) {
      const x = left + k * width / n;
      dot(x, y, green);
      text('N', x, y + 26, green, true);
      if (k === n) continue;
      const center = x + width / (2 * n);
      dot(center, y - 44 * Math.pow(-1, k) * Math.cos(tau * phase));
      text('V', center, y + 26, orange, true);
    }
    span(left, left + width / n, y - 57, 'λ/2', green);
    span(left, left + width / (2 * n), y + 60, 'λ/4', orange);
  }
  function interfaceWave(refraction, phase) {
    const x = 340, y = 131, i = pi / 5;
    const ratio = refraction ? value() / 100 : 1;
    const r = Math.asin(Math.sin(i) * ratio);
    const angleIn = pi / 2 - i;
    const angleOut = refraction ? pi / 2 - r : r - pi / 2;
    ctx.fillStyle = '#e9f4ff';
    ctx.fillRect(0, y, 760, 249 - y);
    line(left, y, right, y, gray, 2);
    ctx.setLineDash([6, 5]);
    line(x, 15, x, 239);
    ctx.setLineDash([]);
    text('Normală', x + 12, 24);
    text('Mediul 1', 580, 40);
    text('Mediul 2', 580, 223);
    for (const [angle, side, spacing, color] of [
      [angleIn, -1, 26, blue], [angleOut, 1, 26 * ratio, orange],
    ]) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const X = x + side * 115 * dx, Y = y + side * 115 * dy;
      if (side < 0) arrow(X, Y, x, y, color);
      else arrow(x, y, X, Y, color);
      for (let j = 0; j < 3; j++) {
        const d = (j + (side < 0 ? 1 - phase % 1 : phase % 1)) * spacing + 18;
        const a = x + side * d * dx, b = y + side * d * dy;
        line(a - 14 * dy, b + 14 * dx, a + 14 * dy, b - 14 * dx, color, 3);
      }
    }
    arc(x, y, 41, angleIn + pi, 1.5 * pi, blue);
    if (refraction) arc(x, y, 51, angleOut, pi / 2, orange);
    else arc(x, y, 51, 1.5 * pi, tau + angleOut, orange);
    text('i', x - 25, y - 45, blue);
    text(refraction ? 'r′' : 'r', x + 24, y + (refraction ? 50 : -45), orange);
  }
  function draw() {
    ctx.clearRect(0, 0, 760, 250);
    const phase = time / 2;
    switch (mode) {
      case 1: {
        const center = left + width * ((time + 1) % 8) / 8;
        const pulse = x => 67 * Math.exp(-(((x - center) / 39) ** 2));
        curve(155, x => pulse(left + x * width));
        const marker = 378;
        line(marker, 48, marker, 180, orange);
        dot(marker, 155 - pulse(marker));
        text('Punct material', 306, 211, orange);
        arrow(522, 58, 671, 58, blue);
        text('Sensul propagării', 502, 39, blue);
        break;
      }
      case 2: {
        for (let j = -1; j < 5; j++) {
          const x = left + (j + phase % 1) * 142;
          if (x > 44 && x < 711) line(x, 62, x, 170, blue, 4);
        }
        const x = left + (1 + phase % 1) * 142;
        span(x, x + 142, 194, 'λ', blue);
        arrow(531, 115, 690, 115, green);
        text('V', 598, 102, green);
        break;
      }
      case 3: {
        const p = 31;
        curve(84, x => p * Math.cos(tau * (2 * x - phase)));
        curve(198, x => p * Math.cos(tau * (2 * x - .5)), orange);
        text('u(x, t fixat)', left, 30, blue);
        text('u(x fixat, t)', left, 147, orange);
        const point = 0.25;
        dot(left + point * width, 84 - p * Math.cos(tau * (2 * point - phase)));
        dot(left + width * ((phase / 2) % 1), 198 - p * Math.cos(tau * (phase - .5)));
        text('x', 710, 89);
        text('t', 710, 203);
        span(left + width / 4, left + 3 * width / 4, 239, 'T', orange);
        break;
      }
      case 4:
      case 5:
        interfaceWave(mode === 5, phase);
        break;
      case 6: {
        const t = time % 7;
        for (const [y, duration, name, color] of [[85, 2, 'P', blue], [145, 4, 'S', orange]]) {
          line(left, y, right, y);
          arrow(left, y, right, y, gray);
          dot(left + Math.min(t / duration, 1) * width, y, color);
          text(name, 37, y + 7, color);
          text('t' + (name === 'P' ? 'ₚ = 2 s' : 'ₛ = 4 s'), right - 83, y - 13, color);
        }
        span(left, right, 205, 'd = 12 km');
        text('Focar', left, 228);
        text('Stație', right - 57, 228);
        break;
      }
      case 7: {
        const d = value() / 100;
        const a = x => 20 * Math.sin(tau * (2 * x - phase));
        const b = x => 20 * Math.sin(tau * (2 * x - phase + d));
        curve(41, a);
        curve(110, b, orange);
        curve(199, x => a(x) + b(x), green);
        text('y₁', 34, 41, blue);
        text('y₂', 34, 110, orange);
        text('y₁ + y₂', left, 149, green);
        text('t', 710, 205);
        break;
      }
      case 8:
      case 9:
        standing(mode === 8 ? 3 : value(), 117, phase);
        break;
      case 10: {
        standing(3, 92, phase);
        const c = Math.sin(tau * phase) ** 2;
        for (const [y, amount, label, color] of [[181, c, 'E cinetică', blue], [221, 1 - c, 'E elastică', orange]]) {
          text(label, left, y + 7, color);
          line(215, y, right, y, '#e2e8f0', 13);
          line(215, y, 215 + (right - 215) * amount, y, color, 13);
        }
        break;
      }
      case 11: {
        const fundamental = x => Math.sin(tau * (3 * x - phase));
        curve(59, x => 24 * fundamental(x), blue, left, 450);
        curve(172, x => 24 * fundamental(x) + 10 * Math.sin(2 * tau * (3 * x - phase)), orange, left, 450);
        text('T', 123, 108, blue);
        span(left, left + (450 - left) / 3, 121, '', blue);
        for (const [y, h, color] of [[91, 0, blue], [206, 26, orange]]) {
          line(514, y, right, y);
          line(560, y, 560, y - 60, color, 11);
          line(641, y, 641, y - h, color, 11);
          text('ν₁', 551, y + 24, color);
          text('2ν₁', 622, y + 24, color);
        }
        break;
      }
      case 12: {
        const p = Math.cos(tau * phase);
        curve(67, x => 27 * p * Math.sin(pi * x));
        curve(183, x => 27 * p * Math.sin(pi * x / 2), orange);
        text('Coardă fixă la ambele capete', left, 27, blue);
        text('Tub închis la stânga', left, 141, orange);
        for (const [x, y, name] of [[left, 67, 'N'], [right, 67, 'N'], [left, 183, 'N'], [right, 183, 'V']]) {
          dot(x, name === 'V' ? y - 27 * p : y);
          text(name, x, y + 34, orange, true);
        }
        span(170, 590, 112, 'L = λ/2', blue);
        span(170, 590, 229, 'L = λ/4', orange);
        break;
      }
      case 13: {
        const x = 309, y = 128, aperture = value() * 15;
        for (let j = 0; j < 6; j++) {
          const a = x - (j + 1 - phase % 1) * 43;
          line(a, 33, a, 219, blue, 3);
        }
        line(x, 20, x, y - aperture, gray, 7);
        line(x, y + aperture, x, 230, gray, 7);
        for (let j = 1; j <= 7; j++) {
          const r = (j - 1 + phase % 1) * 43 + 4;
          arc(x, y, r, -pi / (1.3 + value()), pi / (1.3 + value()), green);
        }
        text('d', x + 12, y + 7);
        span(105, 148, 237, 'λ', blue);
        break;
      }
      case 14: {
        const end = 340 + value() * 63;
        const total = 2 * (end - left);
        const travel = (time * 150) % (total + 140);
        line(left, 87, end, 87, gray, 2);
        line(end, 59, end, 188, gray, 5);
        arrow(left, 56, end - 8, 56, blue);
        arrow(end - 8, 147, left, 147, orange);
        dot(left + (travel < total / 2 ? travel : Math.max(0, total - travel)), 87, green);
        text('Emisie', left, 37, blue);
        text('Ecou', left, 131, orange);
        span(left, end, 185, 'x');
        text('Δt = durata pentru dus și întors', left, 225, green);
        break;
      }
      case 15:
        progressive(phase);
        break;
      case 16:
        if (value() === 0) progressive(phase);
        else standing(3, 117, phase);
        break;
    }
  }
  function tick(now) {
    frame = 0;
    if (last !== null) time = (time + Math.min((now - last) / 1000, .05)) % 56;
    last = now;
    progress.value = time;
    draw();
    sync();
  }
  function sync() {
    const visible = playing && !document.hidden &&
      !panel.closest('[hidden], [aria-hidden="true"]');
    if (visible && !frame) frame = requestAnimationFrame(tick);
    if (!visible) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
    }
    button.textContent = playing ? 'Pauză' : 'Redă';
  }
  button.addEventListener('click', () => {
    playing = !playing;
    sync();
  });
  reset.addEventListener('click', () => {
    time = 0;
    progress.value = 0;
    draw();
  });
  progress.addEventListener('input', () => {
    playing = false;
    time = Number(progress.value);
    draw();
    sync();
  });
  control?.addEventListener('input', () => {
    draw();
  });
  const page = panel.closest('.lesson-page');
  if (page) new MutationObserver(sync).observe(page, {
    attributes: true, attributeFilter: ['aria-hidden', 'hidden'],
  });
  document.addEventListener('visibilitychange', sync);
  draw();
  sync();
})();
