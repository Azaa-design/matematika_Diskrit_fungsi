// ==========================================
// 1. INISIALISASI BACKGROUND & TAMPILAN
// ==========================================

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById("vanta-bg")) {
        try {
            VANTA.BIRDS({
                el: "#vanta-bg",
                mouseControls: true,
                touchControls: true,
                gyroControls: false,
                minHeight: 200.00,
                minWidth: 200.00,
                scale: 1.00,
                scaleMobile: 1.00,
                backgroundColor: 0x1a1a2e,
                color1: 0x667eea,
                color2: 0x764ba2,
                colorMode: "lerp",
                birdSize: 1.20,
                wingSpan: 25.00,
                speedLimit: 4.00,
                separation: 20.00,
                alignment: 20.00,
                cohesion: 20.00,
                quantity: 3.00
            });
        } catch (e) { console.log("Vanta JS error (abaikan jika offline):", e); }
    }
});

// Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ==========================================
// 2. HELPER FUNCTIONS (PARSING)
// ==========================================

// Fungsi Parsing: Mengubah "3x - 6" menjadi {a: 3, b: -6}
function parseLinearFunction(str) {
    if (!str) return null;
    str = str.replace(/\s/g, '').toLowerCase(); // Hapus spasi
    // Handle input hanya angka (konstanta), misal f(x) = 5
    if (!str.includes('x')) {
        const val = parseFloat(str);
        return isNaN(val) ? null : { a: 0, b: val, original: str };
    }

    let a, b;
    const parts = str.split('x');

    // Mencari a (koefisien x)
    if (parts[0] === '') a = 1;
    else if (parts[0] === '-') a = -1;
    else a = parseFloat(parts[0]);

    // Mencari b (konstanta)
    if (parts.length < 2 || parts[1] === '') b = 0;
    else b = parseFloat(parts[1]);

    if (isNaN(a) || isNaN(b)) return null;
    return { a, b, original: str };
}

// Helper untuk memformat angka +/-
function formatSign(num) {
    return num >= 0 ? `+ ${num}` : `- ${Math.abs(num)}`;
}

// ==========================================
// 3. LOGIKA OPERASI FUNGSI (BARU - REVISI 2)
// ==========================================

function hitungOperasi(jenis) {
    const rawF = document.getElementById('op-f').value;
    const rawG = document.getElementById('op-g').value;
    const f = parseLinearFunction(rawF);
    const g = parseLinearFunction(rawG);

    const container = document.getElementById('hasil-operasi-container');
    const placeholder = document.getElementById('placeholder-operasi');
    const output = document.getElementById('langkah-operasi');

    if (!f || !g) {
        alert("Mohon masukkan fungsi linear yang valid (contoh: 2x + 3)");
        return;
    }

    placeholder.classList.add('hidden');
    container.classList.remove('hidden');

    let html = `<div><strong>Diketahui:</strong><br>f(x) = ${f.original}<br>g(x) = ${g.original}</div><hr class="border-gray-300">`;

    if (jenis === 'tambah') {
        // (f+g)(x) = (a1+a2)x + (b1+b2)
        const newA = f.a + g.a;
        const newB = f.b + g.b;
        html += `
            <div><strong>Rumus Penjumlahan:</strong><br>(f + g)(x) = f(x) + g(x)</div>
            <div><strong>Substitusi:</strong><br>= (${f.original}) + (${g.original})</div>
            <div><strong>Kelompokkan Suku Sejenis:</strong><br>= (${f.a}x + ${g.a}x) + (${f.b} + ${g.b})</div>
            <div class="bg-blue-50 p-2 rounded text-blue-800 font-bold mt-2">Hasil: ${newA}x ${formatSign(newB)}</div>
        `;
    } else if (jenis === 'kurang') {
        // (f-g)(x) = (a1-a2)x + (b1-b2)
        const newA = f.a - g.a;
        const newB = f.b - g.b;
        html += `
            <div><strong>Rumus Pengurangan:</strong><br>(f - g)(x) = f(x) - g(x)</div>
            <div><strong>Substitusi:</strong><br>= (${f.original}) - (${g.original})</div>
            <div><strong>Kelompokkan Suku Sejenis:</strong><br>= (${f.a}x - ${g.a}x) + (${f.b} - ${g.b})</div>
            <div class="bg-red-50 p-2 rounded text-red-800 font-bold mt-2">Hasil: ${newA}x ${formatSign(newB)}</div>
        `;
    } else if (jenis === 'kali') {
        // Perkalian (ax+b)(cx+d) = acx^2 + (ad+bc)x + bd
        const termX2 = f.a * g.a;
        const termX = (f.a * g.b) + (f.b * g.a);
        const termC = f.b * g.b;

        html += `
            <div><strong>Rumus Perkalian:</strong><br>(f . g)(x) = f(x) . g(x)</div>
            <div><strong>Substitusi:</strong><br>= (${f.original}) (${g.original})</div>
            <div><strong>Perkalian Pelangi:</strong><br>= (${f.a}x . ${g.a}x) + (${f.a}x . ${g.b}) + (${f.b} . ${g.a}x) + (${f.b} . ${g.b})</div>
            <div class="bg-green-50 p-2 rounded text-green-800 font-bold mt-2">Hasil: ${termX2}x² ${formatSign(termX)}x ${formatSign(termC)}</div>
        `;
    } else if (jenis === 'bagi') {
        // Pembagian hanya menampilkan bentuk pecahan
        html += `
            <div><strong>Rumus Pembagian:</strong><br>(f / g)(x) = f(x) / g(x)</div>
            <div class="bg-purple-50 p-3 rounded text-purple-800 font-bold mt-2 flex items-center">
                <span class="mr-2">Hasil: </span>
                <div class="inline-block text-center align-middle">
                    <div class="border-b border-purple-800 px-2">${f.original}</div>
                    <div class="px-2">${g.original}</div>
                </div>
            </div>
            <div class="text-xs text-gray-500 mt-1">*Syarat: g(x) ≠ 0</div>
        `;
    }

    output.innerHTML = html;
}

// ==========================================
// 4. LOGIKA ALJABAR (KOMPOSISI & INVERS)
// ==========================================

function hitungInversAljabar() {
    const rawF = document.getElementById('aljabar-invers-input').value;
    const f = parseLinearFunction(rawF);
    const outputDiv = document.getElementById('hasil-invers-aljabar');
    const stepDiv = document.getElementById('langkah-invers');

    if (outputDiv) outputDiv.classList.remove('hidden');
    if (!f) {
        stepDiv.innerHTML = '<span class="text-red-500 font-bold">Error: Format salah! Gunakan format linear contoh: "3x - 6"</span>';
        return;
    }
    const b_flipped = f.b * -1;
    const signB = formatSign(f.b);
    const signBFlipped = formatSign(b_flipped);

    stepDiv.innerHTML = `
        <ol class="list-decimal list-inside space-y-2 text-gray-700">
            <li><strong>y = f(x):</strong> y = ${f.a}x ${signB}</li>
            <li><strong>Pindah ruas:</strong> ${f.a}x = y ${signBFlipped}</li>
            <li><strong>Bagi koefisien:</strong> x = (y ${signBFlipped}) / ${f.a}</li>
            <li class="bg-pink-50 p-2 rounded text-pink-800 font-bold mt-2">f⁻¹(x) = (x ${signBFlipped}) / ${f.a}</li>
        </ol>
    `;
}

function hitungKomposisiAljabar() {
    const rawF = document.getElementById('aljabar-f').value;
    const rawG = document.getElementById('aljabar-g').value;
    const f = parseLinearFunction(rawF);
    const g = parseLinearFunction(rawG);
    const outputDiv = document.getElementById('hasil-komposisi-aljabar');
    const stepDiv = document.getElementById('langkah-komposisi');

    if (outputDiv) outputDiv.classList.remove('hidden');
    if (!f || !g) {
        stepDiv.innerHTML = '<span class="text-red-500">Error: Format salah!</span>';
        return;
    }

    const newA = f.a * g.a;
    const newB = (f.a * g.b) + f.b;
    const signG_b = formatSign(g.b);
    const signB = formatSign(newB);
    const signTerm = formatSign(f.a * g.b);

    stepDiv.innerHTML = `
        <div><strong>(f o g)(x) = f(g(x))</strong></div>
        <div>= ${f.a}(${g.a}x ${signG_b}) ${formatSign(f.b)}</div>
        <div>= ${newA}x ${signTerm} ${formatSign(f.b)}</div>
        <div class="bg-indigo-50 p-2 rounded text-indigo-800 font-bold mt-2">Hasil: ${newA}x ${signB}</div>
    `;
}

// ==========================================
// 5. LOGIKA KALKULATOR DIAGRAM (LAMA)
// ==========================================

function analisisFungsi() {
    // 1. Mengambil input dari user
    const domainInput = document.getElementById('domain').value.trim();
    const codomainInput = document.getElementById('codomain').value.trim();
    const relasiText = document.getElementById('relasi').value.trim();

    // 2. Memvalidasi input tidak kosong
    if (!domainInput || !codomainInput || !relasiText) {
        alert('Mohon lengkapi semua field input!');
        return;
    }

    try {
        // 3. Memproses input menjadi array
        const domain = domainInput.split(',').map(x => x.trim()).filter(x => x);
        const codomain = codomainInput.split(',').map(x => x.trim()).filter(x => x);

        // 4. Memproses relasi menjadi pasangan terurut
        const relasi = relasiText.split('\n')
            .map(line => line.trim())
            .filter(line => line)
            .map(line => {
                const parts = line.split(':');
                if (parts.length !== 2) {
                    throw new Error(`Format relasi salah pada baris: ${line}`);
                }
                return {
                    domain: parts[0].trim(),
                    codomain: parts[1].trim()
                };
            });

        // 5. Memvalidasi relasi tidak kosong
        if (relasi.length === 0) {
            throw new Error('Relasi tidak boleh kosong!');
        }

        // 6. Melakukan analisis fungsi
        const hasil = evaluasiFungsi(domain, codomain, relasi);

        // 7. Menampilkan hasil
        tampilkanHasil(hasil, domain, codomain, relasi);

        // 8. Membuat diagram visual
        buatDiagram(domain, codomain, relasi, hasil);

    } catch (error) {
        tampilkanError(`Error: ${error.message}`);
    }
}

// Fungsi untuk mengevaluasi apakah sebuah relasi adalah fungsi
function evaluasiFungsi(domain, codomain, relasi) {
    console.log('Mengevaluasi fungsi:', { domain, codomain, relasi });

    // 1. Membuat mapping untuk melacak hubungan domain -> codomain
    const domainMapping = {};
    let isFungsi = true;
    let alasanBukanFungsi = '';

    // 2. Mengecek apakah setiap elemen domain memiliki tepat satu pasangan
    for (const rel of relasi) {
        // Validasi apakah elemen domain ada di input domain
        if (!domain.includes(rel.domain)) {
            isFungsi = false;
            alasanBukanFungsi = `Elemen '${rel.domain}' tidak ada dalam domain yang didefinisikan`;
            break;
        }

        // Validasi apakah elemen codomain ada di input codomain
        if (!codomain.includes(rel.codomain)) {
            isFungsi = false;
            alasanBukanFungsi = `Elemen '${rel.codomain}' tidak ada dalam codomain yang didefinisikan`;
            break;
        }

        // Mengecek apakah elemen domain sudah memiliki pasangan
        if (domainMapping[rel.domain]) {
            isFungsi = false;
            alasanBukanFungsi = `Elemen '${rel.domain}' memiliki lebih dari satu bayangan (${domainMapping[rel.domain]} dan ${rel.codomain})`;
            break;
        }

        domainMapping[rel.domain] = rel.codomain;
    }

    // 3. Mengecek apakah semua elemen domain terpetakan
    if (isFungsi) {
        for (const d of domain) {
            if (!domainMapping[d]) {
                isFungsi = false;
                alasanBukanFungsi = `Elemen '${d}' tidak memiliki bayangan`;
                break;
            }
        }
    }

    // 4. Jika adalah fungsi, evaluasi sifat-sifatnya
    if (isFungsi) {
        const isInjektif = cekInjektif(relasi);
        const isSurjektif = cekSurjektif(codomain, relasi);
        const isBijektif = isInjektif && isSurjektif;
        const range = [...new Set(Object.values(domainMapping))];

        return {
            isFungsi: true,
            isInjektif,
            isSurjektif,
            isBijektif,
            domainMapping,
            range,
            domain,
            codomain,
            relasi
        };
    }

    return {
        isFungsi: false,
        alasanBukanFungsi,
        domain,
        codomain,
        relasi
    };
}

// Fungsi untuk mengecek apakah fungsi adalah injektif
function cekInjektif(relasi) {
    console.log('Mengecek injektif untuk relasi:', relasi);

    // 1. Membuat set untuk melacak bayangan yang sudah ada
    const bayanganSet = new Set();

    // 2. Mengecek setiap pasangan relasi
    for (const rel of relasi) {
        // 3. Jika bayangan sudah ada di set, berarti bukan injektif
        if (bayanganSet.has(rel.codomain)) {
            console.log('Bukan injektif: bayangan', rel.codomain, 'sudah ada');
            return false;
        }
        // 4. Menambahkan bayangan ke set
        bayanganSet.add(rel.codomain);
    }

    // 5. Jika tidak ada bayangan yang sama, fungsi adalah injektif
    console.log('Injektif: semua bayangan unik');
    return true;
}

// Fungsi untuk mengecek apakah fungsi adalah surjektif
function cekSurjektif(codomain, relasi) {
    console.log('Mengecek surjektif untuk codomain:', codomain, 'dan relasi:', relasi);

    // 1. Membuat set dari semua bayangan yang ada
    const bayanganSet = new Set(relasi.map(r => r.codomain));
    console.log('Bayangan yang ada:', [...bayanganSet]);

    // 2. Mengecek apakah semua elemen codomain ada di bayangan
    for (const c of codomain) {
        if (!bayanganSet.has(c)) {
            console.log('Bukan surjektif: elemen', c, 'tidak ada di bayangan');
            return false;
        }
    }

    // 3. Jika semua elemen codomain terpetakan, fungsi adalah surjektif
    console.log('Surjektif: semua elemen codomain terpetakan');
    return true;
}

// Fungsi untuk menampilkan hasil analisis
function tampilkanHasil(hasil, domain, codomain, relasi) {
    const container = document.getElementById('hasil-analisis');

    if (!hasil.isFungsi) {
        container.innerHTML = `
            <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                <div class="flex items-center">
                    <i class="fas fa-times-circle mr-2"></i>
                    <div>
                        <strong class="font-bold">BUKAN FUNGSI</strong>
                        <p class="text-sm mt-1">${hasil.alasanBukanFungsi}</p>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    const sifatList = [];
    if (hasil.isInjektif) sifatList.push('<span class="text-blue-600">✓ Injektif (Satu-Satu)</span>');
    if (hasil.isSurjektif) sifatList.push('<span class="text-green-600">✓ Surjektif (Pada)</span>');
    if (hasil.isBijektif) sifatList.push('<span class="text-purple-600">✓ Bijektif (Korespondensi Satu-Satu)</span>');

    const sifatText = sifatList.length > 0 ? sifatList.join('<br>') : '<span class="text-gray-600">Tidak memiliki sifat khusus</span>';

    container.innerHTML = `
        <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            <div class="flex items-center">
                <i class="fas fa-check-circle mr-2"></i>
                <div>
                    <strong class="font-bold">FUNGSI VALID</strong>
                    <p class="text-sm mt-1">Relasi ini memenuhi definisi fungsi</p>
                </div>
            </div>
        </div>
        
        <div class="bg-blue-50 p-4 rounded-lg mb-4">
            <h4 class="font-semibold text-blue-800 mb-2">Sifat-Sifat Fungsi:</h4>
            <div class="text-sm">${sifatText}</div>
        </div>
        
        <div class="bg-gray-50 p-4 rounded-lg">
            <h4 class="font-semibold text-gray-800 mb-2">Detail Fungsi:</h4>
            <div class="text-sm space-y-1">
                <div><strong>Domain:</strong> ${hasil.domain.join(', ')}</div>
                <div><strong>Codomain:</strong> ${hasil.codomain.join(', ')}</div>
                <div><strong>Range:</strong> ${hasil.range.join(', ')}</div>
                <div class="mt-2">
                    <strong>Mapping:</strong>
                    <div class="font-mono text-xs mt-1">
                        ${Object.entries(hasil.domainMapping).map(([d, c]) => `${d} → ${c}`).join('<br>')}
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Fungsi untuk membuat diagram SVG
function buatDiagram(domain, codomain, relasi, hasil = null) {
    const container = document.getElementById('diagram-container');
    const svgContainer = document.getElementById('diagram-svg');

    // Menghitung ukuran diagram
    const itemHeight = 50;
    const domainWidth = 120;
    const codomainWidth = 120;
    const gapWidth = 200;
    const totalWidth = domainWidth + gapWidth + codomainWidth;
    const totalHeight = Math.max(domain.length, codomain.length) * itemHeight + 80;

    let svg = `<svg width="${totalWidth}" height="${totalHeight}" class="mx-auto">`;

    // Menambahkan label Domain dan Codomain
    svg += `
        <text x="${domainWidth / 2}" y="30" text-anchor="middle" class="text-sm font-bold fill-gray-700">Domain</text>
        <text x="${domainWidth + gapWidth + codomainWidth / 2}" y="30" text-anchor="middle" class="text-sm font-bold fill-gray-700">Codomain</text>
    `;

    // Menggambar elemen domain
    domain.forEach((item, index) => {
        const y = 60 + index * itemHeight;
        const isMapped = hasil && hasil.isFungsi && hasil.domainMapping[item];
        const fillColor = isMapped ? '#dbeafe' : '#f3f4f6';
        const strokeColor = isMapped ? '#3b82f6' : '#9ca3af';

        svg += `
            <circle cx="${domainWidth / 2}" cy="${y}" r="18" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2"/>
            <text x="${domainWidth / 2}" y="${y + 5}" text-anchor="middle" class="text-sm font-semibold fill-gray-700">${item}</text>
        `;
    });

    // Menggambar elemen codomain
    codomain.forEach((item, index) => {
        const y = 60 + index * itemHeight;
        const isInRange = hasil && hasil.range && hasil.range.includes(item);
        const fillColor = isInRange ? '#dcfce7' : '#f3f4f6';
        const strokeColor = isInRange ? '#22c55e' : '#9ca3af';

        svg += `
            <circle cx="${domainWidth + gapWidth + codomainWidth / 2}" cy="${y}" r="18" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2"/>
            <text x="${domainWidth + gapWidth + codomainWidth / 2}" y="${y + 5}" text-anchor="middle" class="text-sm font-semibold fill-gray-700">${item}</text>
        `;
    });

    // Menggambar garis hubungan
    if (hasil && hasil.isFungsi) {
        relasi.forEach(rel => {
            const domainIndex = domain.indexOf(rel.domain);
            const codomainIndex = codomain.indexOf(rel.codomain);

            if (domainIndex !== -1 && codomainIndex !== -1) {
                const y1 = 60 + domainIndex * itemHeight;
                const y2 = 60 + codomainIndex * itemHeight;
                const x1 = domainWidth / 2 + 18;
                const x2 = domainWidth + gapWidth + codomainWidth / 2 - 18;

                svg += `
                    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#374151" stroke-width="2" marker-end="url(#arrowhead)"/>
                `;
            }
        });
    }

    // Menambahkan definisi marker untuk arrowhead
    svg += `
        <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#374151"/>
            </marker>
        </defs>
    `;

    svg += '</svg>';

    svgContainer.innerHTML = svg;
    container.classList.remove('hidden');
}

// Fungsi untuk menampilkan error
function tampilkanError(message) {
    const container = document.getElementById('hasil-analisis');
    container.innerHTML = `
        <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <div class="flex items-center">
                <i class="fas fa-exclamation-triangle mr-2"></i>
                <div>
                    <strong class="font-bold">ERROR</strong>
                    <p class="text-sm mt-1">${message}</p>
                </div>
            </div>
        </div>
    `;

    // Sembunyikan diagram jika ada error
    document.getElementById('diagram-container').classList.add('hidden');
}