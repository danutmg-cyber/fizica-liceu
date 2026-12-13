'use strict';

const choice = (topic, prompt, answer, ...distractors) =>
  ({ topic, prompt, answer, distractors, points: 0.5 });
const completion = (topic, prompt, ...answers) =>
  ({ topic, prompt, answers, points: 0.5 });
const calculation = (topic, prompt, answer, unit = 'J') =>
  ({ topic, prompt, answer, unit, points: 1.5 });

const theory = [
  [
    [
      choice('Semnul căldurii', 'Gazul cedează căldură. Ce semn are Q?', 'Negativ', 'Pozitiv', 'Întotdeauna zero', 'Depinde de volum'),
      choice('Diagrama p–V', 'Ce formă are izocora în diagrama p–V?', 'Segment vertical', 'Segment orizontal', 'Arc de hiperbolă', 'Segment oblic'),
      choice('Coeficienți calorici', 'Ce diferență este egală cu R pentru un gaz ideal?', 'Cₚ − Cᵥ', 'Cᵥ − Cₚ', 'Cₚ + Cᵥ', 'Cₚ / Cᵥ'),
    ],
    [
      choice('Semnul lucrului', 'Gazul este comprimat cvasistatic. Ce semn are L?', 'Negativ', 'Pozitiv', 'Întotdeauna zero', 'Depinde de temperatură'),
      choice('Diagrama p–V', 'Ce formă are izobara în diagrama p–V?', 'Segment orizontal', 'Segment vertical', 'Arc de hiperbolă', 'Segment oblic'),
      choice('Coeficienți calorici', 'Cum se exprimă exponentul adiabatic γ?', 'Cₚ / Cᵥ', 'Cᵥ / Cₚ', 'Cₚ − Cᵥ', 'Cₚ + Cᵥ'),
    ],
  ],
  [
    [
      choice('Energie internă', 'Când rămâne constantă energia internă a unei cantități fixe de gaz ideal?', 'Când temperatura rămâne constantă', 'Când volumul rămâne constant', 'Când presiunea rămâne constantă', 'Când gazul este izolat termic'),
      choice('Schimb de căldură', 'Ce relație caracterizează orice transformare adiabatică?', 'Q = 0', 'L = 0', 'ΔU = 0', 'Q = L'),
    ],
    [
      choice('Energie internă', 'Ce se întâmplă cu energia internă a unei cantități fixe de gaz ideal atunci când temperatura crește?', 'Crește', 'Scade', 'Rămâne constantă', 'Devine zero'),
      choice('Lucru mecanic', 'În care dintre transformările de mai jos volumul este constant și lucrul mecanic de volum este zero?', 'Izocoră', 'Izobară', 'Izotermă', 'Adiabată'),
    ],
  ],
  [
    [
      completion('Denumirea transformării', 'Scrie într-un cuvânt denumirea transformării la presiune constantă.', 'izobară'),
      completion('Unitate de măsură', 'Scrie numele sau simbolul unității SI pentru temperatură termodinamică.', 'kelvin', 'K'),
      completion('Principiul I', 'La volum constant, gazul primește căldură. Completează cu „crește”, „scade” sau „rămâne constantă”. Energia internă …', 'crește'),
    ],
    [
      completion('Denumirea transformării', 'Scrie într-un cuvânt denumirea transformării la temperatură constantă.', 'izotermă'),
      completion('Unitate de măsură', 'Scrie numele sau simbolul unității SI pentru presiune.', 'pascal', 'Pa'),
      completion('Principiul I', 'Un gaz se destinde adiabatic și efectuează lucru mecanic. Completează cu „crește”, „scade” sau „rămâne constantă”. Energia internă …', 'scade'),
    ],
  ],
  [
    [
      completion('Diagrama izotermei', 'Scrie numele curbei p–V a unui gaz ideal pentru care pV rămâne constant.', 'hiperbolă', 'hiperbolă echilaterală', 'hiperbolă echilateră', 'ramură de hiperbolă'),
      completion('Mărime de stare', 'Pentru o cantitate fixă de gaz ideal, de ce mărime depinde energia internă? Răspunde într-un cuvânt.', 'temperatură', 'temperatura'),
    ],
    [
      completion('Diagrama izobarei', 'Un gaz se destinde izobar. Completează cu „orizontal” sau „vertical”. Traseul p–V este un segment …', 'orizontal'),
      completion('Transfer de energie', 'Completează într-un cuvânt. Transferul de energie datorat diferenței de temperatură se numește …', 'căldură'),
    ],
  ],
];

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function numericalItems(catalog) {
  const pressure = 100 + 5 * catalog;
  const energy = 80 + 10 * catalog;
  const heat = 200 + 10 * catalog;
  const work = 60 + 5 * catalog;
  return catalog % 2 ? [
    calculation('Izobară', 'Un gaz se destinde la ' + pressure + ' kPa de la 2 L la 4 L. Calculează lucrul mecanic efectuat de gaz.', 2 * pressure),
    calculation('Izocoră', 'Într-un vas rigid, gazul primește ' + energy + ' J. Calculează variația energiei interne.', energy),
    calculation('Izotermă', 'Un gaz ideal se destinde izoterm și efectuează ' + work + ' J de lucru mecanic. Calculează Q cu semn.', work),
    calculation('Adiabată', 'La o destindere adiabatică, gazul efectuează ' + heat + ' J de lucru mecanic. Calculează ΔU cu semn.', -heat),
  ] : [
    calculation('Izobară', 'Un gaz este comprimat la ' + pressure + ' kPa, de la 5 L la 3 L. Calculează L cu semn.', -2 * pressure),
    calculation('Izocoră', 'La volum constant, energia internă a unui gaz scade cu ' + energy + ' J. Calculează Q cu semn.', -energy),
    calculation('Izotermă', 'Într-o comprimare izotermă, un gaz ideal cedează ' + work + ' J sub formă de căldură. Calculează L cu semn.', -work),
    calculation('Adiabată', 'La o comprimare adiabatică, exteriorul efectuează ' + heat + ' J de lucru mecanic asupra gazului. Calculează ΔU cu semn.', heat),
  ];
}

function makeVariant(catalog) {
  const theoryItems = theory.flatMap(pair => shuffle(pair[catalog % 2]).slice(0, 2));
  return shuffle([...theoryItems, ...numericalItems(catalog)]);
}

function normalizedText(text) {
  return text.toLowerCase().trim().normalize('NFD').replace(/\p{M}/gu, '').replace(/[.!?]+$/, '').trim();
}

function isCorrect(item, response) {
  if (item.distractors) return response === item.answer;
  if (item.answers) return item.answers.some(answer => normalizedText(answer) === normalizedText(response));
  const value = response.trim().replace(/^\u2212/, '-').replace(',', '.');
  return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value) && Number(value) === item.answer;
}

const byId = id => document.getElementById(id);
const formatPoints = points => points.toLocaleString('ro-RO');
const scoreLabel = (earned, maximum) => formatPoints(earned) + ' / ' + formatPoints(maximum) + ' p';

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function renderItem(item, index) {
  const fieldset = document.createElement('fieldset');
  fieldset.className = 'worksheet-item';
  fieldset.append(element('legend', (index + 1) + '. ' + item.topic + ' · ' + formatPoints(item.points) + ' p'));
  const prompt = element('p', item.prompt);
  const field = 'item-' + index;
  prompt.id = field + '-prompt';
  fieldset.setAttribute('aria-describedby', prompt.id);
  fieldset.append(prompt);
  if (item.distractors) {
    for (const option of shuffle([item.answer, ...item.distractors])) {
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = field;
      radio.value = option;
      const label = element('label', option);
      label.className = 'worksheet-option';
      label.prepend(radio);
      fieldset.append(label);
    }
  } else {
    const input = document.createElement('input');
    input.type = 'text';
    input.name = field;
    input.autocomplete = 'off';
    input.maxLength = 100;
    input.inputMode = item.unit ? 'decimal' : 'text';
    const label = element('label', item.unit ? 'Răspuns numeric (' + item.unit + ') ' : 'Răspuns ');
    label.append(input);
    fieldset.append(label);
  }
  return fieldset;
}

const identityForm = byId('worksheet-identity');
const answerForm = byId('worksheet-answers');
let identity;
let items;
let results;
let total;

identityForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(identityForm);
  const student = data.get('student').trim();
  const classroom = data.get('classroom').trim();
  const catalog = Number(data.get('catalog'));
  if (!student || !classroom) {
    byId('identity-error').hidden = false;
    identityForm.elements[student ? 'classroom' : 'student'].focus();
    return;
  }
  if (!Number.isInteger(catalog) || catalog < 1 || catalog > 32) return;
  identity = { student, classroom, catalog };
  items = makeVariant(catalog);
  for (const control of identityForm.elements) control.disabled = true;
  byId('identity-error').hidden = true;
  byId('variant').textContent = catalog;
  byId('worksheet-items').replaceChildren(...items.map(renderItem));
  byId('worksheet').hidden = false;
  byId('items-heading').focus();
});

answerForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!items || results) return;
  const data = new FormData(answerForm);
  results = items.map((item, index) => {
    const response = (data.get('item-' + index) || '').trim();
    const correct = isCorrect(item, response);
    return { topic: item.topic, correct, earned: correct ? item.points : 0, maximum: item.points };
  });
  total = results.reduce((sum, result) => sum + result.earned, 0);
  byId('worksheet-items').disabled = true;
  byId('grade-button').disabled = true;
  byId('report-student').textContent = identity.student + ' · Clasa ' + identity.classroom + ' · Nr. ' + identity.catalog;
  const rows = results.map((result, index) => {
    const row = document.createElement('tr');
    const number = element('th', String(index + 1));
    number.scope = 'row';
    const verdict = element('td', result.correct ? 'Corect' : 'Greșit');
    verdict.className = result.correct ? 'correct' : 'incorrect';
    row.append(number, element('td', result.topic), verdict, element('td', scoreLabel(result.earned, result.maximum)));
    return row;
  });
  byId('report-rows').replaceChildren(...rows);
  byId('report-total').textContent = scoreLabel(total, 10);
  byId('worksheet-report').hidden = false;
  byId('report-heading').focus();
});

// A single-page PDF with an embedded image keeps Romanian glyphs intact offline.
function createPdf(imageBytes, width, height) {
  const encoder = new TextEncoder();
  const parts = [];
  const offsets = [0];
  let length = 0;
  function append(value) {
    const bytes = typeof value === 'string' ? encoder.encode(value) : value;
    parts.push(bytes);
    length += bytes.length;
  }
  function object(header, stream) {
    offsets.push(length);
    append((offsets.length - 1) + ' 0 obj\n' + header);
    if (stream) {
      append('\nstream\n');
      append(stream);
      append('\nendstream');
    }
    append('\nendobj\n');
  }
  const commands = encoder.encode('q\n595 0 0 842 0 0 cm\n/Report Do\nQ\n');
  append('%PDF-1.4\n');
  object('<< /Type /Catalog /Pages 2 0 R >>');
  object('<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
  object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Report 4 0 R >> >> /Contents 5 0 R >>');
  object('<< /Type /XObject /Subtype /Image /Width ' + width + ' /Height ' + height +
    ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + imageBytes.length + ' >>', imageBytes);
  object('<< /Length ' + commands.length + ' >>', commands);
  const xref = length;
  append('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
  for (const offset of offsets.slice(1)) append(String(offset).padStart(10, '0') + ' 00000 n \n');
  append('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  return new Blob(parts, { type: 'application/pdf' });
}

function drawReport() {
  const canvas = document.createElement('canvas');
  canvas.width = 1190;
  canvas.height = 1684;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 595, 842);
  function text(value, x, y, { bold = false, size = 12, color = '#172b43', maxWidth = 510 } = {}) {
    ctx.fillStyle = color;
    ctx.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
    ctx.fillText(value, x, y, maxWidth);
  }

  text('FIZICĂ · CLASA A X-A · LECȚIA 13', 44, 58, { bold: true, color: '#164c9a' });
  text('Rezultatele fișei de lucru', 44, 90, { bold: true, size: 25 });
  text('Principiul I al termodinamicii', 44, 113, { size: 15 });
  text('Nume și prenume  ' + identity.student, 44, 147);
  text('Clasa  ' + identity.classroom + '     ·     Numărul de la catalog  ' + identity.catalog, 44, 168);
  ctx.fillStyle = '#e0ecfa';
  ctx.fillRect(44, 192, 507, 30);
  const columns = [55, 119, 331, 449];
  ['Item', 'Temă', 'Rezultat', 'Punctaj'].forEach((value, index) =>
    text(value, columns[index], 211, { bold: true }));
  results.forEach((result, index) => {
    const y = 222 + index * 29;
    ctx.fillStyle = index % 2 ? '#f0f5fa' : '#f8fafc';
    ctx.fillRect(44, y, 507, 29);
    text(String(index + 1), columns[0], y + 18);
    text(result.topic, columns[1], y + 18, { maxWidth: 200 });
    text(result.correct ? 'Corect' : 'Greșit', columns[2], y + 18,
      { color: result.correct ? '#166534' : '#991b1b' });
    text(scoreLabel(result.earned, result.maximum), columns[3], y + 18);
  });
  const footer = 222 + results.length * 29;
  ctx.fillStyle = '#e0ecfa';
  ctx.fillRect(44, footer, 507, 34);
  text('Punctaj total', 55, footer + 22, { bold: true });
  text(scoreLabel(total, 10), columns[3], footer + 22, { bold: true });
  return canvas;
}

byId('download-pdf').addEventListener('click', async () => {
  if (!results) return;
  const button = byId('download-pdf');
  const status = byId('pdf-status');
  button.disabled = true;
  status.textContent = '';
  try {
    const canvas = drawReport();
    const jpeg = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.96));
    if (!jpeg) throw new Error('Raportul nu a putut fi redat.');
    const pdf = createPdf(new Uint8Array(await jpeg.arrayBuffer()), canvas.width, canvas.height);
    const url = URL.createObjectURL(pdf);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fisa-termodinamica-rezultate-' + identity.catalog + '.pdf';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    status.textContent = 'PDF-ul nu a putut fi generat. Încearcă din nou.';
  } finally {
    button.disabled = false;
  }
});
