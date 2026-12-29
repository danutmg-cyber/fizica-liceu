(() => {
  'use strict';
  const form = document.querySelector('#verificare-mcu form');
  const questions = [...form.querySelectorAll('fieldset')];
  const result = document.querySelector('#mcu-quiz-result');
  const download = document.querySelector('#mcu-quiz-download');
  const status = document.querySelector('#mcu-quiz-download-status');
  const pointsPerQuestion = 2;
  let submission;

  function clearFeedback() {
    submission = undefined;
    result.textContent = '';
    download.hidden = true;
    status.textContent = '';
  }

  form.addEventListener('change', event => {
    const option = event.target;
    if (option.type !== 'radio') return;
    clearFeedback();
    const question = option.closest('fieldset');
    question.querySelector('[data-feedback]').textContent = option.dataset.feedback;
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const items = questions.map(question => {
      const selected = question.querySelector('input:checked');
      const correct = question.querySelector('input[data-correct]');
      const points = selected === correct ? pointsPerQuestion : 0;
      const explanation = correct.dataset.feedback;
      question.querySelector('[data-feedback]').textContent = selected
        ? selected.dataset.feedback + (points ? ' · 2/2 p.' : ' · 0/2 p.')
        : 'Fără răspuns · 0/2 p. ' + explanation;
      return {
        prompt: question.querySelector('legend').dataset.prompt,
        answer: selected ? selected.parentElement.textContent.trim() : 'Fără răspuns',
        choices: [correct.parentElement.textContent.trim()],
        correct: 0,
        points,
        explanation
      };
    });
    const total = items.reduce((sum, item) => sum + item.points, 0);
    submission = {
      student: document.querySelector('#mcu-quiz-name').value.trim(),
      date: new Intl.DateTimeFormat('ro-RO', { dateStyle: 'long' }).format(new Date()),
      score: total + ' / ' + questions.length * pointsPerQuestion + ' puncte',
      items
    };
    result.textContent = 'Rezultat: ' + submission.score;
    status.textContent = '';
    download.hidden = false;
  });

  document.querySelector('#mcu-quiz-name').addEventListener('input', clearFeedback);

  // Draw the report at twice A4 resolution to preserve Romanian diacritics and Greek symbols.
  function reportImage(report) {
    const canvas = document.createElement('canvas');
    canvas.width = 1190;
    canvas.height = 1684;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 595, 842);
    ctx.fillStyle = '#123d3a';
    ctx.fillRect(0, 0, 595, 138);

    function write(value, y, { x = 42, size = 12, weight = 400, color = '#172d32', width = 511 } = {}) {
      ctx.font = weight + ' ' + size + 'px sans-serif';
      ctx.fillStyle = color;
      const tokens = value.match(/\S+|\s+/gu) || [];
      let line = '';
      for (const token of tokens) {
        if (ctx.measureText(line + token).width <= width) {
          line += token;
          continue;
        }
        if (line.trim()) {
          ctx.fillText(line.trimEnd(), x, y);
          y += size + 5;
        }
        line = '';
        for (const character of token.trimStart()) {
          if (ctx.measureText(line + character).width > width) {
            ctx.fillText(line, x, y);
            y += size + 5;
            line = '';
          }
          line += character;
        }
      }
      if (line.trim()) ctx.fillText(line.trimEnd(), x, y);
      return y + size + 5;
    }

    write('FIZICĂ · CLASA A IX-A', 38, { size: 12, weight: 700, color: '#c3e8d8' });
    write('Rezultatul testului', 78, { size: 31, weight: 700, color: '#ffffff' });
    write('Mișcarea circulară uniformă', 110, { size: 16, color: '#ffffff' });
    let y = write('Elev: ' + (report.student || '—'), 166);
    y = write('Data: ' + report.date, y);
    y = write(report.score, y + 9, { size: 21, weight: 700, color: '#086858' });
    y = write('Barem și răspunsuri', y + 13, { size: 15, weight: 700 });
    report.items.forEach((item, index) => {
      ctx.fillStyle = '#d5dfd9';
      ctx.fillRect(42, y - 5, 511, 1);
      y = write((index + 1) + '. ' + item.prompt, y + 13, { size: 12, weight: 700 });
      y = write('Răspunsul tău: ' + item.answer, y);
      y = write('Răspuns corect: ' + item.choices[item.correct] + ' | ' + item.points + '/' + pointsPerQuestion + ' p.', y);
      y = write(item.explanation, y, { size: 11, color: '#4b6064' }) + 4;
    });
    return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.96));
  }

  // Embed the JPEG in a self-contained, single-page A4 PDF.
  async function createPdf(report) {
    const picture = await reportImage(report);
    if (!picture) throw new Error('Raportul nu a putut fi redat.');
    const encoder = new TextEncoder();
    const parts = [];
    const offsets = [0];
    let length = 0;
    function append(value) {
      const bytes = typeof value === 'string' ? encoder.encode(value) : value;
      parts.push(bytes);
      length += bytes.length;
    }
    function object(id, ...body) {
      offsets[id] = length;
      append(id + ' 0 obj\n');
      body.forEach(append);
      append('\nendobj\n');
    }

    append('%PDF-1.4\n');
    append(new Uint8Array([37, 226, 227, 207, 211, 10]));
    object(1, '<< /Type /Catalog /Pages 2 0 R /Lang (ro-RO) >>');
    object(2, '<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
    object(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Report 4 0 R >> >> /Contents 5 0 R >>');
    object(4, '<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + picture.size + ' >>\nstream\n',
      new Uint8Array(await picture.arrayBuffer()), '\nendstream');
    const content = 'q\n595 0 0 842 0 0 cm\n/Report Do\nQ\n';
    object(5, '<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream');
    const xref = length;
    append('xref\n0 6\n0000000000 65535 f \n');
    offsets.slice(1).forEach(offset => append(String(offset).padStart(10, '0') + ' 00000 n \n'));
    append('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(parts, { type: 'application/pdf' });
  }


  download.addEventListener('click', async () => {
    download.disabled = true;
    status.textContent = '';
    const report = submission;
    try {
      const file = await createPdf(report);
      if (submission !== report) return;
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'rezultat-test-miscare-circulara.pdf';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      status.textContent = 'Descărcarea PDF a fost inițiată.';
    } catch {
      if (submission === report) status.textContent = 'PDF-ul nu a putut fi generat. Încearcă din nou.';
    } finally {
      download.disabled = false;
    }
  });
})();
