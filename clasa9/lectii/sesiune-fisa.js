'use strict';
// Fiecare pagină pornește cu o sesiune temporară, inclusiv după revenirea din cache.
window.sesiuneFisa = function (nr) {
  const panel = document.createElement('div');
  panel.className = 'no-print';
  panel.innerHTML = `
    <label>Dispozitiv
      <select autocomplete="off" style="font:inherit;max-width:100%">
        <option>Calculator comun</option>
        <option>Dispozitiv personal</option>
      </select>
    </label>
    <label hidden>Clasa <input type="text" maxlength="24" placeholder="IX A" autocomplete="off"></label>
    <p role="status"></p>
    <button type="button" hidden>Încheie sesiunea</button>`;
  nr.closest('label').before(panel);
  const mode = panel.querySelector('select');
  const group = panel.querySelector('input');
  const note = panel.querySelector('p');
  const end = panel.querySelector('button');
  const memory = new Map();
  let active = '', persistent = false, failed = false;
  const personal = () => mode.selectedIndex === 1;
  function explain() {
    note.textContent = failed
      ? 'Salvarea locală nu este disponibilă. Salvează fișa ca PDF înainte de a pleca.'
      : personal()
        ? 'Numai pe dispozitivul tău. Răspunsurile rămân în browser după încheiere. Pentru reluare, alege același mod, aceeași clasă și același număr. Oricine folosește profilul le poate accesa.'
        : 'Răspunsurile se pierd la închiderea sau reîncărcarea paginii. Salvează fișa ca PDF dacă vrei să o păstrezi. Încheie sesiunea înainte de a lăsa calculatorul altui elev.';
  }
  function clear() {
    memory.clear();
    active = '';
    failed = persistent = false;
    mode.disabled = group.disabled = nr.readOnly = false;
    group.value = nr.value = '';
    group.parentElement.hidden = !personal();
    nr.disabled = personal();
    end.hidden = true;
    explain();
  }
  function reset() {
    mode.selectedIndex = 0;
    clear();
    nr.oninput();
    document.getElementById('status').textContent = '';
  }
  nr.autocomplete = 'off';
  mode.selectedIndex = 0;
  clear();
  mode.onchange = () => { clear(); nr.oninput(); document.getElementById('status').textContent = ''; };
  group.oninput = () => {
    nr.disabled = !group.value.trim();
    nr.value = '';
    nr.oninput();
    document.getElementById('status').textContent = '';
  };
  end.onclick = () => {
    if (memory.size && (!persistent || failed) &&
        !confirm('Răspunsurile temporare vor fi șterse. Închei sesiunea?')) return;
    reset();
    nr.focus();
  };
  window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', event => { if (event.persisted) reset(); });
  return {
    open(n) {
      if (nr.disabled) return false;
      const name = group.value.trim().toUpperCase().replace(/\s+/g,'');
      const id = JSON.stringify([location.pathname, name, n]);
      if (active !== id) memory.clear();
      active = id;
      persistent = personal() && !!name;
      end.hidden = false;
      explain();
      return true;
    },
    read(field) {
      if (memory.has(field)) return memory.get(field);
      if (persistent) {
        try { return localStorage.getItem('fisa-ix-v2:' + active + ':' + field) || ''; }
        catch { failed = true; explain(); }
      }
      return '';
    },
    write(field, value) {
      memory.set(field, value);
      // Nu schimbăm involuntar varianta sau modul în timpul rezolvării.
      mode.disabled = group.disabled = nr.readOnly = true;
      if (persistent) {
        try { localStorage.setItem('fisa-ix-v2:' + active + ':' + field, value); }
        catch { failed = true; explain(); }
      }
    }
  };
};
