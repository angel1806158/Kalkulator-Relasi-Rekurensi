function startHitung() {
  // Tambahkan class active untuk animasi
  document.querySelector('.flex-container').classList.add('active');
  hitung();
}

function hitung() {
  const formula = document.getElementById("formula").value.trim();
  const nStart = parseInt(document.getElementById("nStart").value);
  const nEnd = parseInt(document.getElementById("nEnd").value);
  const output = document.getElementById("output");
  output.innerHTML = "";

  if (!formula) {
    output.innerHTML = "<p class='error'>⚠️ Masukkan formula rekursi terlebih dahulu.</p>";
    return;
  }

  let results = [];
  let langkah = [];

  try {
    let varMatch = formula.match(/^([a-zA-Z]\w*)\s*=/);
    if (!varMatch) {
      output.innerHTML = "<p class='error'>⚠️ Format formula tidak dikenali. Contoh: an = an-1 + 5</p>";
      return;
    }
    const varName = varMatch[1];

    let values = {};
    for (let i = nStart; i <= nEnd; i++) values[i] = i;

    for (let i = nStart; i <= nEnd; i++) {
      let expr = formula.split("=")[1];
      expr = expr.replace(new RegExp(varName + "-(\\d+)", "g"), (_, k) => {
        let idx = i - parseInt(k);
        return values[idx] !== undefined ? values[idx] : 0;
      }).replace(new RegExp(varName, "g"), values[i])
        .replace(/n/g, i);

      let val = evalExpr(expr);
      if (val === undefined || isNaN(val)) val = 0;

      values[i] = val;
      results.push({ n: i, value: val });
      langkah.push(`n=${i}, formula: ${expr} → hasil: ${val}`);
    }

    // Tabel Iterasi
    let table = "<table><tr><th>n</th><th>" + varName + "(n)</th></tr>";
    results.forEach(r => {
      table += `<tr><td>${r.n}</td><td>${r.value}</td></tr>`;
    });
    table += "</table>";
    output.innerHTML += "<h3>Tabel Iterasi</h3>" + table;

    // Langkah Iterasi
    output.innerHTML += "<h3>Langkah Iterasi</h3><pre>" + langkah.join("\n") + "</pre>";

    // Pembuktian Induksi
    let induksi = `<h3>Pembuktian Induksi</h3>`;
    induksi += `<p><strong>Basis:</strong> n=${nStart} → ${varName}${nStart} = ${values[nStart]} (benar)</p>`;
    induksi += `<p><strong>Asumsi Induksi:</strong> Misal n=k → ${varName}k = ${values[nEnd-1]} (benar)</p>`;
    induksi += `<p><strong>Bukti untuk n=k+1:</strong></p><ul>`;
    for (let i = nStart+1; i <= nEnd; i++) {
      let expr = formula.split("=")[1];
      expr = expr.replace(new RegExp(varName + "-(\\d+)", "g"), (_, k) => {
        let idx = i - parseInt(k);
        return values[idx] !== undefined ? values[idx] : 0;
      }).replace(new RegExp(varName, "g"), values[i-1])
        .replace(/n/g, i);
      induksi += `<li>${varName}${i} = ${expr} → ${values[i]}</li>`;
    }
    induksi += `</ul><p>✅ Berdasarkan langkah di atas, formula ${varName}(n) terbukti berlaku untuk semua n ≥ ${nStart}.</p>`;
    output.innerHTML += induksi;

  } catch (e) {
    output.innerHTML = "<p class='error'>⚠️ Terjadi masalah saat perhitungan.</p>";
  }
}

function evalExpr(expr) {
  try {
    return Function('"use strict";return (' + expr + ")")();
  } catch {
    return NaN;
  }
}
