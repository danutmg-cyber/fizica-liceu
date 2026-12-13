(() => {
  const mode = document.getElementById('inertie-mod');
  const play = document.getElementById('inertie-redare');
  const reset = document.getElementById('inertie-resetare');
  const slider = document.getElementById('inertie-timp');
  const seconds = document.getElementById('inertie-secunde');
  const readings = document.getElementById('inertie-valori');
  const explanation = document.getElementById('inertie-explicatie');
  const road = document.getElementById('inertie-sosea').getContext('2d');
  const cabin = document.getElementById('inertie-autobuz').getContext('2d');

  const scenarios = {
    uniform: {
      acceleration: 0,
      text: 'Autobuzul este un reper inerțial. Mingea își păstrează locul față de podea.',
    },
    accelerare: {
      acceleration: 1.2,
      text: 'Autobuzul este un reper neinerțial. Autobuzul prinde viteză, iar mingea rămâne în urmă față de podea.',
    },
    franare: {
      acceleration: -1.2,
      text: 'Autobuzul este un reper neinerțial. Autobuzul încetinește, iar mingea înaintează față de podea.',
    },
  };
  const initialSpeed = 5;
  const endTime = Number(slider.max);
  const number = new Intl.NumberFormat('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  let time = 0;
  let previousFrame = null;
  let frame = null;

  function draw(context, busX, ballX, showRoad) {
    if (!context) return;
    const { width, height } = context.canvas;
    context.clearRect(0, 0, width, height);
    if (showRoad) {
      context.fillStyle = '#526371';
      context.fillRect(0, 84, width, 26);
      context.fillStyle = '#fff';
      for (let x = 0; x < width; x += 40) {
        context.fillRect(x, 96, 20, 2);
      }
    }

    context.fillStyle = '#174d6b';
    context.fillRect(busX - 104, 22, 208, 52);
    context.fillStyle = '#d7eaf3';
    context.fillRect(busX - 92, 29, 184, 37);
    context.fillStyle = '#174d6b';
    context.font = 'bold 16px system-ui';
    context.fillText('Fața →', busX + 33, 45);

    if (showRoad) {
      context.fillStyle = '#25323d';
      for (const wheelX of [busX - 70, busX + 70]) {
        context.beginPath();
        context.arc(wheelX, 75, 9, 0, 2 * Math.PI);
        context.fill();
      }
    }

    context.fillStyle = '#ad450d';
    context.beginPath();
    context.arc(ballX, 58, 8, 0, 2 * Math.PI);
    context.fill();
  }

  function render() {
    const { acceleration } = scenarios[mode.value];
    const ballPosition = initialSpeed * time;
    const busPosition = ballPosition + acceleration * time ** 2 / 2;
    const relativePosition = ballPosition - busPosition;
    const busSpeed = initialSpeed + acceleration * time;

    draw(road, 125 + 16 * busPosition, 125 + 16 * ballPosition, true);
    draw(cabin, 320, 320 + 16 * relativePosition, false);
    slider.value = time;
    seconds.value = `${number.format(time)} s`;

    const relativeReading = Math.abs(relativePosition) < 0.005
      ? 'la poziția inițială'
      : `${number.format(Math.abs(relativePosition))} m spre ${relativePosition < 0 ? 'spate' : 'față'} față de poziția inițială`;
    readings.textContent = `Față de șosea: mingea ${number.format(initialSpeed)} m/s, autobuzul ${number.format(busSpeed)} m/s. Față de autobuz: mingea este ${relativeReading}.`;
  }

  function pause() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    previousFrame = null;
    play.textContent = time === endTime ? 'Redă din nou' : time === 0 ? 'Pornește' : 'Continuă';
    readings.setAttribute('aria-live', 'polite');
  }

  function tick(timestamp) {
    if (previousFrame !== null) {
      time = Math.min(endTime, time + (timestamp - previousFrame) / 1000);
    }
    previousFrame = timestamp;
    if (time === endTime) pause();
    render();
    if (time < endTime) frame = requestAnimationFrame(tick);
  }

  function restart() {
    time = 0;
    pause();
    explanation.textContent = scenarios[mode.value].text;
    render();
  }

  play.addEventListener('click', () => {
    if (frame !== null) {
      pause();
      return;
    }
    if (time === endTime) time = 0;
    play.textContent = 'Pauză';
    readings.setAttribute('aria-live', 'off');
    frame = requestAnimationFrame(tick);
  });
  reset.addEventListener('click', restart);
  mode.addEventListener('change', restart);
  slider.addEventListener('input', () => {
    time = Number(slider.value);
    pause();
    render();
  });

  restart();
})();
