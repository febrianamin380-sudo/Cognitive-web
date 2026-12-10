// ==========================================================================
// KONFIGURASI SUPABASE
// ==========================================================================
const SUPABASE_URL = 'https://iggcevmggkvotckzehiz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_qkQSFl-EUPLC2vGHZZpEhA_OryM4Hij';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// State Global Aplikasi
const state = {
    participant: {
        nama: '',
        nim: '',
        usia: 0,
        gender: '',
        waktuTidur: 0,
        belanjaMakan: 0
    },
    currentStage: 0,    // 0: Memori (10), 1: Stroop (10), 2: Persepsi (10), 3: Koordinasi (10), 4: Stress Meter (1)
    currentQuestion: 0, // 0..9 untuk tahap 0-3, 0 untuk tahap 4
    answered: false,
    questionStartTime: 0,
    stressLevel: null,
    stressLabel: '',
    scores: [
        { name: '1. Memori Visual (Tebak Gambar)', total: 10, correct: 0, times: [] },
        { name: '2. Inhibisi Kognitif (Stroop Test)', total: 10, correct: 0, times: [] },
        { name: '3. Persepsi Visual (Balapan Labirin)', total: 10, correct: 0, times: [] },
        { name: '4. Koordinasi Mata (Kelok & Labirin)', total: 10, correct: 0, times: [] }
    ]
};

// Konten Penjelasan Tiap Tahap & Break 30 Detik + Motion Graphic
const MODULE_BRIEFINGS = [
    {
        badge: 'Tahap 1 dari 5 • Motion Penjelasan (30 Detik)',
        title: 'Penjelasan Soal 1: Interval Tebak Gambar',
        subtitle: 'Simak simulasi cara kerja memori visual selama 30 detik sebelum soal dimulai.',
        html: `
            <p>Modul ini mengukur <strong>daya ingat jangka pendek</strong> dan <strong>atensi visual</strong> Anda:</p>
            <ul>
                <li>Terdapat <strong>10 soal</strong> acak yang berbeda untuk setiap peserta.</li>
                <li>Setiap soal memperlihatkan <strong>6 gambar selama 15 detik</strong>, lalu tertutup otomatis.</li>
                <li>Klik posisi kotak tempat gambar yang ditanyakan berada tadi.</li>
            </ul>
        `
    },
    {
        badge: 'Break 30 Detik • Motion Penjelasan Tahap 2',
        title: 'Istirahat & Penjelasan Soal 2: Stroop Test',
        subtitle: 'Istirahatkan mata 30 detik sambil menyimak simulasi Stroop Color-Word Test.',
        html: `
            <p>Modul ini menguji <strong>kemampuan bahasa</strong>, <strong>kecepatan berpikir</strong>, dan <strong>kontrol fokus</strong>:</p>
            <ul>
                <li>Terdapat <strong>10 soal</strong> acak dengan batas waktu <strong>15 detik</strong> per soal.</li>
                <li>Muncul nama warna (contoh: tulisan <em>"BIRU"</em>) dengan warna tinta berbeda (tinta <em>MERAH</em>).</li>
                <li><strong>Pilih WARNA TINTA-nya</strong> (Merah), abaikan arti kata tulisannya!</li>
            </ul>
        `
    },
    {
        badge: 'Break 30 Detik • Motion Penjelasan Tahap 3',
        title: 'Istirahat & Penjelasan Soal 3: Persepsi Visual Labirin',
        subtitle: 'Istirahatkan mata 30 detik sambil menyimak simulasi balapan bola di lintasan labirin.',
        html: `
            <p>Modul ini menguji <strong>kemampuan pemecahan masalah spasial</strong> (jarak & kecepatan):</p>
            <ul>
                <li>Terdapat <strong>10 soal</strong> berurutan dengan waktu <strong>45 detik</strong> per soal.</li>
                <li>Dimulai dari <strong>3 bola</strong> pada soal ke-1, bertambah +1 tiap soal hingga <strong>maksimal 5 lintasan</strong>.</li>
                <li>Prediksi bola nomor berapa yang mencapai garis <strong>FINISH</strong> lebih dahulu sebelum tertutup zona prediksi.</li>
            </ul>
        `
    },
    {
        badge: 'Break 30 Detik • Motion Penjelasan Tahap 4',
        title: 'Istirahat & Penjelasan Soal 4: Koordinasi Mata-Tangan',
        subtitle: 'Istirahatkan mata 30 detik sambil menyimak simulasi penelusuran jalur.',
        html: `
            <p>Modul ini menguji <strong>konsentrasi berkelanjutan</strong> dan ketelitian gerak kursor/jari:</p>
            <ul>
                <li>Terdiri dari <strong>3 soal jalur berkelok</strong> (<strong>45 detik</strong>/soal) dan <strong>7 soal jalur labirin</strong> (<strong>60 detik</strong>/soal).</li>
                <li>Klik/sentuh titik <strong>START (Hijau)</strong> lalu geser menuju <strong>END (Biru)</strong> tanpa menyentuh dinding pembatas.</li>
            </ul>
        `
    },
    {
        badge: 'Break 30 Detik • Motion Penjelasan Tahap 5',
        title: 'Istirahat & Penjelasan Soal 5: Stress Meter',
        subtitle: 'Istirahatkan mata 30 detik sebelum mengisi evaluasi kondisi perasaan pasca-tes.',
        html: `
            <p>Pada tahap terakhir ini, pilih salah satu dari <strong>5 level skala Stress Meter</strong> yang paling sesuai dengan perasaan Anda setelah menyelesaikan seluruh rangkaian pengujian kognitif.</p>
        `
    }
];

// Referensi DOM
const loginScreen = document.getElementById('login-screen');
const briefingScreen = document.getElementById('briefing-screen');
const testScreen = document.getElementById('test-screen');
const resultScreen = document.getElementById('result-screen');

const loginForm = document.getElementById('login-form');
const participantBadge = document.getElementById('participant-badge');
const progressWrapper = document.getElementById('progress-wrapper');
const stageLabel = document.getElementById('stage-label');
const questionCounter = document.getElementById('question-counter');
const progressFill = document.getElementById('progress-fill');

const briefingBadge = document.getElementById('briefing-badge');
const breakCountdownEl = document.getElementById('break-countdown');
const briefingTitle = document.getElementById('briefing-title');
const briefingSubtitle = document.getElementById('briefing-subtitle');
const motionCanvas = document.getElementById('motion-canvas');
const motionProgressFill = document.getElementById('motion-progress-fill');
const briefingContent = document.getElementById('briefing-content');
const startModuleBtn = document.getElementById('start-module-btn');

const testTitle = document.getElementById('test-title');
const levelBadge = document.getElementById('level-badge');
const countdownPill = document.getElementById('countdown-pill');
const countdownText = document.getElementById('countdown-text');
const testInstruction = document.getElementById('test-instruction');
const workspace = document.getElementById('test-workspace');
const feedbackMsg = document.getElementById('feedback-msg');
const nextBtn = document.getElementById('next-btn');

let activeTimers = [];
let activeRaf = null;
let motionRaf = null;
let latestPayload = null;

function clearAllTimers() {
    activeTimers.forEach(id => clearInterval(id));
    activeTimers.forEach(id => clearTimeout(id));
    activeTimers = [];
    if (activeRaf) cancelAnimationFrame(activeRaf);
    if (motionRaf) cancelAnimationFrame(motionRaf);
    activeRaf = null;
    motionRaf = null;
}

// Helper: Countdown Timer Visual Soal
function startCountdown(seconds, onExpire) {
    countdownPill.classList.remove('hidden', 'urgent');
    let remaining = seconds;
    countdownText.textContent = `${remaining.toFixed(1)}s`;

    const intervalId = setInterval(() => {
        if (state.answered) {
            clearInterval(intervalId);
            return;
        }
        remaining = Math.max(0, remaining - 0.1);
        countdownText.textContent = `${remaining.toFixed(1)}s`;
        if (remaining <= 5) countdownPill.classList.add('urgent');

        if (remaining <= 0) {
            clearInterval(intervalId);
            if (onExpire) onExpire();
        }
    }, 100);

    activeTimers.push(intervalId);
    return intervalId;
}

// ==========================================================================
// STEP 1: FORM IDENTITAS & KONDISI PESERTA
// ==========================================================================
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    state.participant = {
        nama: document.getElementById('nama').value.trim(),
        nim: document.getElementById('nim').value.trim(),
        usia: parseInt(document.getElementById('usia').value, 10),
        gender: document.getElementById('gender').value,
        waktuTidur: parseFloat(document.getElementById('waktu-tidur').value),
        belanjaMakan: parseInt(document.getElementById('belanja-makan').value, 10)
    };

    participantBadge.textContent = `${state.participant.nama} (${state.participant.nim})`;
    participantBadge.classList.remove('hidden');
    progressWrapper.classList.remove('hidden');

    loginScreen.classList.add('hidden');
    showStageBriefing(0);
});

// ==========================================================================
// MOTION GRAPHIC PENJELASAN & BREAK 30 DETIK (TIAP TAHAP)
// ==========================================================================
function runMotionGraphic(stageIdx) {
    const ctx = motionCanvas.getContext('2d');
    const w = motionCanvas.width;
    const h = motionCanvas.height;
    const startTime = performance.now();

    function drawRoundedBox(x, y, bw, bh, r, fill, stroke) {
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, r);
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
    }

    function animate(now) {
        const t = (now - startTime) / 1000; // detik berjalan
        const loop = t % 6; // siklus animasi tutorial 6 detik berulang
        ctx.clearRect(0, 0, w, h);

        // Latar lembut
        ctx.fillStyle = '#f4f8f6';
        ctx.fillRect(0, 0, w, h);

        if (stageIdx === 0) {
            // MOTION 1: Simulasi Tebak Gambar (Lihat 6 kotak -> Tutup -> Klik target)
            const icons = ['🌿', '🧭', '🔑', '💡', '📷', '🍎'];
            const startX = 165;
            const startY = 24;
            const size = 64;
            const gap = 12;

            ctx.fillStyle = '#2d6a5b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'left';

            if (loop < 2.5) {
                ctx.fillText('Langkah 1: Hafalkan posisi ke-6 gambar (15 detik)', 165, 16);
            } else if (loop < 4.2) {
                ctx.fillText('Langkah 2: Gambar tertutup! Cari posisi Kunci (🔑)', 165, 16);
            } else {
                ctx.fillText('Langkah 3: Klik kotak yang benar (#3)!', 165, 16);
            }

            icons.forEach((ic, idx) => {
                const col = idx % 3;
                const row = Math.floor(idx / 3);
                const bx = startX + col * (size + gap);
                const by = startY + row * (size + gap);

                let bg = '#ffffff';
                let border = '#cbd6cf';
                let label = ic;

                if (loop >= 2.5 && loop < 4.2) {
                    label = '?';
                    bg = '#e7eeea';
                } else if (loop >= 4.2) {
                    label = idx === 2 ? '🔑' : '?';
                    bg = idx === 2 ? '#d6efe4' : '#e7eeea';
                    border = idx === 2 ? '#2e7d5b' : '#cbd6cf';
                }

                drawRoundedBox(bx, by, size, size, 10, bg, border);
                ctx.font = '24px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#1e2923';
                ctx.fillText(label, bx + size / 2, by + size / 2 + 8);
            });

            // Kursor animasi mengklik kotak #3
            if (loop >= 3.2) {
                const p = Math.min(1, (loop - 3.2) / 1.0);
                const cx = 460 - p * 115;
                const cy = 180 - p * 120;
                ctx.fillStyle = '#1e2923';
                ctx.beginPath();
                ctx.arc(cx, cy, 7, 0, Math.PI * 2);
                ctx.fill();
            }

        } else if (stageIdx === 1) {
            // MOTION 2: Simulasi Stroop Test (Kata BIRU bertinta MERAH -> Pilih MERAH)
            ctx.fillStyle = '#2d6a5b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Abaikan arti kata "BIRU" — Fokus pada WARNA TINTA (MERAH)!', w / 2, 24);

            drawRoundedBox(w / 2 - 110, 42, 220, 64, 12, '#ffffff', '#d5dfd9');
            ctx.font = '900 34px sans-serif';
            ctx.fillStyle = '#c0392b'; // Tinta Merah
            ctx.fillText('BIRU', w / 2, 85);

            const opts = ['BIRU', 'MERAH', 'HIJAU'];
            opts.forEach((opt, i) => {
                const bx = 135 + i * 135;
                const by = 132;
                const isTarget = opt === 'MERAH' && loop > 2.8;
                drawRoundedBox(bx, by, 120, 44, 9, isTarget ? '#d6efe4' : '#ffffff', isTarget ? '#2e7d5b' : '#cbd6cf');
                ctx.font = 'bold 14px sans-serif';
                ctx.fillStyle = '#1e2923';
                ctx.fillText(opt, bx + 60, by + 27);
            });

            if (loop > 2.8) {
                ctx.fillStyle = '#2e7d5b';
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText('✔ Benar! Warna tintanya MERAH', w / 2, 205);
            }

        } else if (stageIdx === 2) {
            // MOTION 3: Simulasi Balapan Bola Labirin + Zona Prediksi
            ctx.fillStyle = '#2d6a5b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Amati kecepatan tiap bola sebelum masuk Zona Prediksi, lalu tebak pemenangnya!', w / 2, 22);

            const lanes = [
                { y: 65, color: '#c0392b', speed: 85, label: '#1' },
                { y: 115, color: '#2471a3', speed: 112, label: '#2' },
                { y: 165, color: '#1e8449', speed: 92, label: '#3' }
            ];

            lanes.forEach(l => {
                ctx.beginPath();
                ctx.strokeStyle = '#dce4df';
                ctx.lineWidth = 16;
                ctx.moveTo(60, l.y);
                ctx.lineTo(240, l.y);
                ctx.lineTo(240, l.y + 12);
                ctx.lineTo(590, l.y + 12);
                ctx.stroke();

                ctx.fillStyle = '#1e2923';
                ctx.font = 'bold 12px sans-serif';
                ctx.fillText(l.label, 38, l.y + 4);

                const bx = 65 + Math.min(520, loop * l.speed);
                const by = bx > 240 ? l.y + 12 : l.y;
                if (bx < 400 || loop > 4.6) {
                    ctx.beginPath();
                    ctx.fillStyle = l.color;
                    ctx.arc(bx, by, 8, 0, Math.PI * 2);
                    ctx.fill();
                }
            });

            // Zona Penutup
            if (loop <= 4.6) {
                ctx.fillStyle = 'rgba(71, 88, 79, 0.92)';
                ctx.fillRect(400, 42, 185, 152);
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 12px sans-serif';
                ctx.fillText('ZONA PREDIKSI', 492, 115);
            } else {
                ctx.fillStyle = '#2e7d5b';
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText('✔ Bola #2 mencapai garis FINISH lebih dahulu!', w / 2, 212);
            }

            // Garis Finish
            ctx.beginPath();
            ctx.strokeStyle = '#2e7d5b';
            ctx.lineWidth = 3;
            ctx.moveTo(590, 40);
            ctx.lineTo(590, 195);
            ctx.stroke();

        } else if (stageIdx === 3) {
            // MOTION 4: Simulasi Menarik Garis dari START ke END tanpa menyentuh dinding
            ctx.fillStyle = '#2d6a5b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Tarik dari titik START (Hijau) ke END (Biru) tanpa menyentuh area abu-abu!', w / 2, 22);

            drawRoundedBox(70, 42, 520, 155, 10, '#e3e9e5', '#cbd6cf');

            // Jalur putih
            ctx.beginPath();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 34;
            ctx.lineCap = 'square';
            ctx.moveTo(110, 85);
            ctx.lineTo(310, 85);
            ctx.lineTo(310, 155);
            ctx.lineTo(540, 155);
            ctx.stroke();

            // Jejak animasi
            const prog = Math.min(1, loop / 4.5);
            ctx.beginPath();
            ctx.strokeStyle = '#2d6a5b';
            ctx.lineWidth = 4;
            ctx.moveTo(110, 85);
            if (prog < 0.4) {
                ctx.lineTo(110 + (prog / 0.4) * 200, 85);
            } else if (prog < 0.6) {
                ctx.lineTo(310, 85);
                ctx.lineTo(310, 85 + ((prog - 0.4) / 0.2) * 70);
            } else {
                ctx.lineTo(310, 85);
                ctx.lineTo(310, 155);
                ctx.lineTo(310 + ((prog - 0.6) / 0.4) * 230, 155);
            }
            ctx.stroke();

            // START & END
            ctx.beginPath(); ctx.fillStyle = '#2e7d5b'; ctx.arc(110, 85, 12, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.fillStyle = '#3b7a9e'; ctx.arc(540, 155, 12, 0, Math.PI * 2); ctx.fill();

            if (prog >= 1) {
                ctx.fillStyle = '#2e7d5b';
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText('✔ Jalur selesai tanpa keluar batas!', w / 2, 216);
            }

        } else {
            // MOTION 5: Simulasi Stress Meter 5 Level
            ctx.fillStyle = '#2d6a5b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Pilih skala emosi & beban mental (Level 1 s.d. Level 5) setelah menyelesaikan tes', w / 2, 26);

            const emojis = ['😌', '🙂', '😐', '😟', '😫'];
            const activeIdx = Math.floor(loop) % 5;

            emojis.forEach((em, idx) => {
                const bx = 95 + idx * 98;
                const by = 62;
                const isSel = idx === activeIdx;
                drawRoundedBox(bx, by, 82, 105, 12, isSel ? '#d6efe4' : '#ffffff', isSel ? '#2d6a5b' : '#cbd6cf');
                ctx.font = '32px sans-serif';
                ctx.fillText(em, bx + 41, by + 50);
                ctx.font = 'bold 12px sans-serif';
                ctx.fillStyle = '#1e2923';
                ctx.fillText(`Level ${idx + 1}`, bx + 41, by + 82);
            });
        }

        motionRaf = requestAnimationFrame(animate);
    }

    motionRaf = requestAnimationFrame(animate);
}

function showStageBriefing(stageIdx) {
    clearAllTimers();
    testScreen.classList.add('hidden');
    briefingScreen.classList.remove('hidden');

    const info = MODULE_BRIEFINGS[stageIdx];
    briefingBadge.textContent = info.badge;
    briefingTitle.textContent = info.title;
    briefingSubtitle.textContent = info.subtitle;
    briefingContent.innerHTML = info.html;

    stageLabel.textContent = `Tahap ${stageIdx + 1} dari 5`;
    questionCounter.textContent = stageIdx === 0 ? 'Penjelasan 30d' : 'Break & Penjelasan 30d';

    // Jalankan Motion Graphic + Countdown 30 detik pada semua tahap (1 s.d. 5)
    runMotionGraphic(stageIdx);

    let breakLeft = 30;
    breakCountdownEl.textContent = `${breakLeft}s`;
    motionProgressFill.style.width = '100%';
    startModuleBtn.textContent = `Mulai Sekarang (Otomatis dalam ${breakLeft}d) →`;

    const breakInterval = setInterval(() => {
        breakLeft--;
        const safeLeft = Math.max(0, breakLeft);
        breakCountdownEl.textContent = `${safeLeft}s`;
        motionProgressFill.style.width = `${(safeLeft / 30) * 100}%`;
        startModuleBtn.textContent = `Mulai Sekarang (Otomatis dalam ${safeLeft}d) →`;

        if (breakLeft <= 0) {
            clearInterval(breakInterval);
            proceedFromBriefing();
        }
    }, 1000);
    activeTimers.push(breakInterval);
}

function proceedFromBriefing() {
    clearAllTimers();
    briefingScreen.classList.add('hidden');
    testScreen.classList.remove('hidden');
    loadQuestion();
}

startModuleBtn.addEventListener('click', proceedFromBriefing);

// ==========================================================================
// NAVIGASI BERTAHAP (WAJIB SELESAIKAN SATU PER SATU)
// ==========================================================================
nextBtn.addEventListener('click', () => {
    if (!state.answered) return;
    clearAllTimers();

    if (state.currentStage < 4) {
        state.currentQuestion++;
        if (state.currentQuestion >= 10) {
            state.currentQuestion = 0;
            state.currentStage++;
            showStageBriefing(state.currentStage);
            return;
        }
        loadQuestion();
    } else {
        finishAllTests();
    }
});

function updateProgress() {
    const completed = state.currentStage * 10 + state.currentQuestion;
    const pct = (completed / 41) * 100;
    progressFill.style.width = `${pct}%`;

    stageLabel.textContent = `Tahap ${state.currentStage + 1} dari 5`;
    questionCounter.textContent = state.currentStage < 4
        ? `Soal ${state.currentQuestion + 1} / 10`
        : `Evaluasi Akhir`;
}

function lockNext() {
    state.answered = false;
    nextBtn.disabled = true;
    feedbackMsg.classList.add('hidden');
    feedbackMsg.className = 'feedback hidden';
}

function completeQuestion(isCorrect, customMessage, skipScoreRecording = false) {
    if (state.answered) return;
    state.answered = true;
    clearAllTimers();

    if (!skipScoreRecording && state.currentStage < 4) {
        const elapsed = parseFloat(((performance.now() - state.questionStartTime) / 1000).toFixed(2));
        state.scores[state.currentStage].times.push(elapsed);
        if (isCorrect) state.scores[state.currentStage].correct++;
    }

    feedbackMsg.textContent = customMessage;
    feedbackMsg.className = `feedback ${isCorrect ? 'ok' : 'err'}`;
    feedbackMsg.classList.remove('hidden');

    if (state.currentStage === 4) {
        nextBtn.textContent = 'Lihat & Unduh Laporan Fungsi Otak →';
    } else if (state.currentQuestion === 9) {
        nextBtn.textContent = 'Selesai Modul & Lanjut Break 30 Detik →';
    } else {
        nextBtn.textContent = 'Lanjut ke Soal Berikutnya →';
    }
    nextBtn.disabled = false;
}

function loadQuestion() {
    clearAllTimers();
    updateProgress();
    lockNext();
    workspace.innerHTML = '';

    switch (state.currentStage) {
        case 0:
            renderMemoryTest(state.currentQuestion);
            break;
        case 1:
            renderStroopTest(state.currentQuestion);
            break;
        case 2:
            renderVisualPerceptionMaze(state.currentQuestion);
            break;
        case 3:
            renderMotorCoordination(state.currentQuestion);
            break;
        case 4:
            renderStressMeter();
            break;
    }
}

/* ==========================================================================
   SOAL 1: TEBAK GAMBAR (6 Gambar selama 15 Detik, 10 Soal Acak Unik)
   ========================================================================== */
const MEMORY_SYMBOL_BANK = [
    { icon: '🌿', label: 'Daun' }, { icon: '🪴', label: 'Tanaman' }, { icon: '🌊', label: 'Ombak' },
    { icon: '⛰️', label: 'Gunung' }, { icon: '☀️', label: 'Matahari' }, { icon: '🌙', label: 'Bulan' },
    { icon: '🧭', label: 'Kompas' }, { icon: '⏳', label: 'Jam Pasir' }, { icon: '🔑', label: 'Kunci' },
    { icon: '🔔', label: 'Lonceng' }, { icon: '📚', label: 'Buku' }, { icon: '🖊️', label: 'Pena' },
    { icon: '🔬', label: 'Mikroskop' }, { icon: '⚙️', label: 'Roda Gigi' }, { icon: '🧲', label: 'Magnet' },
    { icon: '💡', label: 'Lampu' }, { icon: '🔋', label: 'Baterai' }, { icon: '📐', label: 'Penggaris' },
    { icon: '🎧', label: 'Headset' }, { icon: '📷', label: 'Kamera' }, { icon: '🚲', label: 'Sepeda' },
    { icon: '⛵', label: 'Perahu' }, { icon: '🏠', label: 'Rumah' }, { icon: '🛡️', label: 'Perisai' },
    { icon: '🍎', label: 'Apel' }, { icon: '🍋', label: 'Lemon' }, { icon: '🥑', label: 'Alpukat' },
    { icon: '☕', label: 'Kopi' }, { icon: '🍵', label: 'Teh' }, { icon: '🧩', label: 'Puzzle' }
];

function renderMemoryTest(qIdx) {
    testTitle.textContent = 'Soal 1: Interval Tebak Gambar';
    levelBadge.textContent = `Soal ${qIdx + 1} dari 10 • Hafalkan 15 Detik`;
    testInstruction.textContent = 'Amati posisi ke-6 gambar berikut selama 15 detik. Setelah tertutup, pilih kotak tempat gambar target berada.';

    const shuffled = [...MEMORY_SYMBOL_BANK].sort(() => Math.random() - 0.5);
    const items = shuffled.slice(0, 6);
    const targetIdx = Math.floor(Math.random() * 6);
    const targetObj = items[targetIdx];

    const grid = document.createElement('div');
    grid.className = 'memory-grid';

    items.forEach((obj, idx) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.innerHTML = `<span class="icon-main">${obj.icon}</span><span class="icon-label">Kotak #${idx + 1}</span>`;
        grid.appendChild(card);
    });
    workspace.appendChild(grid);

    startCountdown(15, () => {
        countdownPill.classList.add('hidden');
        testInstruction.innerHTML = `Waktu menghafal selesai! Di kotak manakah gambar <strong>${targetObj.icon} (${targetObj.label})</strong> berada tadi?`;
        state.questionStartTime = performance.now();

        const cards = grid.querySelectorAll('.memory-card');
        cards.forEach((card, idx) => {
            card.innerHTML = `<span class="icon-main">?</span><span class="icon-label">Pilih #${idx + 1}</span>`;
            card.addEventListener('click', () => {
                if (state.answered) return;
                const isCorrect = idx === targetIdx;
                const elapsed = ((performance.now() - state.questionStartTime) / 1000).toFixed(2);

                cards.forEach((c, i) => {
                    c.innerHTML = `<span class="icon-main">${items[i].icon}</span><span class="icon-label">${items[i].label}</span>`;
                });
                card.classList.add(isCorrect ? 'correct' : 'wrong');
                cards[targetIdx].classList.add('correct');

                completeQuestion(
                    isCorrect,
                    isCorrect
                        ? `Tepat! Posisi ${targetObj.label} benar (${elapsed} detik).`
                        : `Kurang tepat. ${targetObj.label} berada di Kotak #${targetIdx + 1} (${elapsed} detik).`
                );
            });
        });
    });
}

/* ==========================================================================
   SOAL 2: STROOP TEST (10 Soal Randomize, Batas Waktu 15 Detik)
   ========================================================================== */
function renderStroopTest(qIdx) {
    testTitle.textContent = 'Soal 2: Stroop Color-Word Test';
    levelBadge.textContent = `Soal ${qIdx + 1} dari 10 • Batas 15 Detik`;
    testInstruction.textContent = 'Pilih WARNA TINTA dari tulisan di bawah ini (Abaikan arti katanya!).';

    const palette = [
        { name: 'MERAH', hex: '#c0392b' },
        { name: 'BIRU', hex: '#2471a3' },
        { name: 'HIJAU', hex: '#1e8449' },
        { name: 'KUNING', hex: '#d4ac0d' },
        { name: 'UNGU', hex: '#7d3c98' }
    ];

    const wordItem = palette[Math.floor(Math.random() * palette.length)];
    let inkItem;
    do {
        inkItem = palette[Math.floor(Math.random() * palette.length)];
    } while (inkItem.name === wordItem.name);

    const wordEl = document.createElement('div');
    wordEl.className = 'stroop-word';
    wordEl.textContent = wordItem.name;
    wordEl.style.color = inkItem.hex;
    workspace.appendChild(wordEl);

    const distractors = palette.filter(c => c.name !== inkItem.name).sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [inkItem, ...distractors].sort(() => Math.random() - 0.5);

    const optGrid = document.createElement('div');
    optGrid.className = 'stroop-options';

    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'stroop-btn';
        btn.textContent = opt.name;
        btn.addEventListener('click', () => {
            if (state.answered) return;
            const isCorrect = opt.name === inkItem.name;
            const elapsed = ((performance.now() - state.questionStartTime) / 1000).toFixed(2);
            btn.style.background = isCorrect ? '#e4f3ec' : '#fae8e8';
            btn.style.borderColor = isCorrect ? '#2e7d5b' : '#c04848';

            completeQuestion(
                isCorrect,
                isCorrect
                    ? `Benar! Warna tintanya ${inkItem.name} (${elapsed} detik).`
                    : `Salah! Warna tintanya adalah ${inkItem.name} (${elapsed} detik).`
            );
        });
        optGrid.appendChild(btn);
    });

    workspace.appendChild(optGrid);
    state.questionStartTime = performance.now();

    startCountdown(15, () => {
        if (!state.answered) {
            completeQuestion(false, `Waktu habis (15 detik)! Warna tinta yang benar adalah ${inkItem.name}.`);
        }
    });
}

/* ==========================================================================
   SOAL 3: PERSEPSI VISUAL BALAPAN LABIRIN (3 -> 4 -> Max 5 Lintasan, 45 Detik)
   ========================================================================== */
function renderVisualPerceptionMaze(qIdx) {
    const ballCount = Math.min(5, 3 + qIdx);
    testTitle.textContent = 'Soal 3: Persepsi Visual Jarak & Kecepatan Labirin';
    levelBadge.textContent = `Soal ${qIdx + 1} dari 10 • ${ballCount} Lintasan Labirin • 45 Detik`;
    testInstruction.textContent = `Amati ${ballCount} bola yang bergerak di dalam lintasan labirin. Bola akan tertutup zona prediksi sebelum garis finish—tebak bola nomor berapa yang mencapai FINISH lebih dulu!`;

    const ballColors = [
        { hex: '#c0392b', name: 'Merah' },
        { hex: '#2471a3', name: 'Biru' },
        { hex: '#1e8449', name: 'Hijau' },
        { hex: '#d68910', name: 'Kuning' },
        { hex: '#7d3c98', name: 'Ungu' }
    ];

    const wrapper = document.createElement('div');
    wrapper.className = 'canvas-wrapper';

    const canvas = document.createElement('canvas');
    canvas.width = 660;
    canvas.height = 310;
    const ctx = canvas.getContext('2d');
    wrapper.appendChild(canvas);

    const tracks = [];
    const laneHeight = (canvas.height - 40) / ballCount;
    const startX = 45;
    const finishX = 615;
    const occluderX = 415;

    for (let i = 0; i < ballCount; i++) {
        const baseY = 25 + i * laneHeight + laneHeight / 2;
        const amp = Math.min(laneHeight * 0.34, 18);
        const pts = [{ x: startX, y: baseY, dist: 0 }];

        const segments = 5 + Math.floor(qIdx / 2);
        const stepX = (finishX - startX) / segments;
        let curX = startX;
        let curY = baseY;
        let totalLen = 0;

        for (let s = 0; s < segments; s++) {
            const nextX = curX + stepX;
            const midX = curX + stepX * (0.3 + Math.random() * 0.4);
            const dir = (s % 2 === 0 ? 1 : -1) * (Math.random() > 0.3 ? 1 : -1);
            const nextY = s === segments - 1 ? baseY : baseY + dir * amp;

            const corners = [
                { x: midX, y: curY },
                { x: midX, y: nextY },
                { x: nextX, y: nextY }
            ];

            corners.forEach(c => {
                totalLen += Math.hypot(c.x - curX, c.y - curY);
                pts.push({ x: c.x, y: c.y, dist: totalLen });
                curX = c.x;
                curY = c.y;
            });
        }

        const speed = 1.45 + Math.random() * 0.75;
        const finishTime = totalLen / speed;

        tracks.push({
            id: i + 1,
            color: ballColors[i].hex,
            colorName: ballColors[i].name,
            pts,
            totalLen,
            speed,
            finishTime,
            dist: 0
        });
    }

    let winnerTrack = tracks[0];
    tracks.forEach(t => {
        if (t.finishTime < winnerTrack.finishTime) winnerTrack = t;
    });

    const btnGrid = document.createElement('div');
    btnGrid.className = 'race-options';
    tracks.forEach(t => {
        const btn = document.createElement('button');
        btn.className = 'race-btn';
        btn.innerHTML = `<span class="ball-dot" style="background:${t.color}"></span> Bola #${t.id} (${t.colorName})`;
        btn.addEventListener('click', () => {
            if (state.answered) return;
            const isCorrect = t.id === winnerTrack.id;
            const elapsed = ((performance.now() - state.questionStartTime) / 1000).toFixed(2);
            completeQuestion(
                isCorrect,
                isCorrect
                    ? `Tepat! Bola #${winnerTrack.id} (${winnerTrack.colorName}) mencapai garis finish lebih dahulu (${elapsed} detik).`
                    : `Kurang tepat. Pemenangnya adalah Bola #${winnerTrack.id} (${winnerTrack.colorName}) (${elapsed} detik).`
            );
        });
        btnGrid.appendChild(btn);
    });
    wrapper.appendChild(btnGrid);
    workspace.appendChild(wrapper);

    function getPosAtDist(track, d) {
        for (let i = 1; i < track.pts.length; i++) {
            if (track.pts[i].dist >= d) {
                const p0 = track.pts[i - 1];
                const p1 = track.pts[i];
                const segLen = p1.dist - p0.dist || 1;
                const ratio = (d - p0.dist) / segLen;
                return {
                    x: p0.x + (p1.x - p0.x) * ratio,
                    y: p0.y + (p1.y - p0.y) * ratio
                };
            }
        }
        return track.pts[track.pts.length - 1];
    }

    function drawRace() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        tracks.forEach(t => {
            ctx.beginPath();
            ctx.strokeStyle = '#dce4df';
            ctx.lineWidth = Math.min(laneHeight * 0.58, 24);
            ctx.lineCap = 'square';
            t.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();

            ctx.beginPath();
            ctx.strokeStyle = t.color + '44';
            ctx.lineWidth = 2;
            t.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();

            ctx.fillStyle = '#1e2923';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText(`#${t.id}`, 12, t.pts[0].y + 4);
        });

        ctx.beginPath();
        ctx.strokeStyle = '#2e7d5b';
        ctx.lineWidth = 4;
        ctx.moveTo(finishX, 12);
        ctx.lineTo(finishX, canvas.height - 12);
        ctx.stroke();

        tracks.forEach(t => {
            const pos = getPosAtDist(t, t.dist);
            if (pos.x < occluderX || state.answered) {
                ctx.beginPath();
                ctx.fillStyle = t.color;
                ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
                ctx.fill();
            }
            t.dist += t.speed;
        });

        if (!state.answered) {
            ctx.fillStyle = 'rgba(71, 88, 79, 0.94)';
            ctx.fillRect(occluderX, 12, finishX - occluderX - 6, canvas.height - 24);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('ZONA PREDIKSI LABIRIN', (occluderX + finishX) / 2, canvas.height / 2 - 4);
            ctx.font = '11px sans-serif';
            ctx.fillText('(Estimasi jarak & kecepatan)', (occluderX + finishX) / 2, canvas.height / 2 + 14);
            ctx.textAlign = 'left';
        }

        activeRaf = requestAnimationFrame(drawRace);
    }

    state.questionStartTime = performance.now();
    drawRace();

    startCountdown(45, () => {
        if (!state.answered) {
            completeQuestion(false, `Waktu habis (45 detik)! Pemenangnya adalah Bola #${winnerTrack.id} (${winnerTrack.colorName}).`);
        }
    });
}

/* ==========================================================================
   SOAL 4: KOORDINASI MATA-TANGAN (3 Jalur Berkelok [45s] + 7 Labirin [60s])
   ========================================================================== */
function renderMotorCoordination(qIdx) {
    const isMaze = qIdx >= 3; // Soal 0,1,2 = Jalur Berkelok (3 soal); Soal 3..9 = Labirin (7 soal)
    const timeLimit = isMaze ? 60 : 45;

    testTitle.textContent = isMaze
        ? 'Soal 4: Koordinasi Mata-Tangan (Jalur Labirin)'
        : 'Soal 4: Koordinasi Mata-Tangan (Jalur Berkelok)';
    levelBadge.textContent = `Soal ${qIdx + 1} dari 10 • Batas ${timeLimit} Detik`;
    testInstruction.textContent = 'Sentuh/klik titik HIJAU (START), lalu geser kursor/jari mengikuti jalur hingga titik BIRU (FINISH) tanpa menyentuh dinding pembatas!';

    const wrapper = document.createElement('div');
    wrapper.className = 'canvas-wrapper';
    const canvas = document.createElement('canvas');
    canvas.width = 660;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    wrapper.appendChild(canvas);
    workspace.appendChild(wrapper);

    let pathPoints = [];
    let pathWidth = 34;

    if (!isMaze) {
        const waves = 2 + qIdx;
        pathWidth = 38 - qIdx * 4;
        for (let x = 55; x <= 605; x += 2) {
            const p = (x - 55) / 550;
            const y = 160 + Math.sin(p * Math.PI * waves) * 95;
            pathPoints.push({ x, y });
        }
    } else {
        const mazeIdx = qIdx - 3;
        pathWidth = Math.max(24, 34 - mazeIdx * 1.5);
        const cols = 4 + Math.floor(mazeIdx / 2);
        const colStep = 550 / cols;
        let curX = 55;
        let curY = 60 + (mazeIdx % 2) * 180;

        const waypoints = [{ x: curX, y: curY }];
        for (let c = 0; c < cols; c++) {
            const nextX = curX + colStep;
            const midX = curX + colStep * 0.5;
            const nextY = curY < 160 ? 250 - (mazeIdx % 3) * 20 : 65 + (mazeIdx % 3) * 20;

            waypoints.push({ x: midX, y: curY });
            waypoints.push({ x: midX, y: nextY });
            waypoints.push({ x: nextX, y: nextY });
            curX = nextX;
            curY = nextY;
        }

        for (let i = 1; i < waypoints.length; i++) {
            const p0 = waypoints[i - 1];
            const p1 = waypoints[i];
            const dist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
            const steps = Math.ceil(dist / 2);
            for (let s = 0; s <= steps; s++) {
                pathPoints.push({
                    x: p0.x + ((p1.x - p0.x) * s) / steps,
                    y: p0.y + ((p1.y - p0.y) * s) / steps
                });
            }
        }
    }

    const startPt = pathPoints[0];
    const endPt = pathPoints[pathPoints.length - 1];
    let isDragging = false;
    let trail = [];

    function renderTrack(trailColor = '#2d6a5b') {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#e5ebe7';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.beginPath();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = pathWidth;
        ctx.lineCap = isMaze ? 'square' : 'round';
        ctx.lineJoin = isMaze ? 'miter' : 'round';
        pathPoints.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = '#cbd6cf';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        pathPoints.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        ctx.setLineDash([]);

        if (trail.length > 1) {
            ctx.beginPath();
            ctx.strokeStyle = trailColor;
            ctx.lineWidth = 4;
            trail.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.fillStyle = '#2e7d5b';
        ctx.arc(startPt.x, startPt.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('START', startPt.x, startPt.y + 3);

        ctx.beginPath();
        ctx.fillStyle = '#3b7a9e';
        ctx.arc(endPt.x, endPt.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillText('END', endPt.x, endPt.y + 3);
        ctx.textAlign = 'left';
    }

    renderTrack();
    state.questionStartTime = performance.now();

    function getCoords(e) {
        const rect = canvas.getBoundingClientRect();
        const cx = e.touches ? e.touches[0].clientX : e.clientX;
        const cy = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: (cx - rect.left) * (canvas.width / rect.width),
            y: (cy - rect.top) * (canvas.height / rect.height)
        };
    }

    function isInsidePath(pos) {
        for (let i = 0; i < pathPoints.length; i++) {
            if (Math.hypot(pos.x - pathPoints[i].x, pos.y - pathPoints[i].y) <= pathWidth / 2 + 2) {
                return true;
            }
        }
        return false;
    }

    function onStart(e) {
        if (state.answered) return;
        const pos = getCoords(e);
        if (Math.hypot(pos.x - startPt.x, pos.y - startPt.y) <= 22) {
            isDragging = true;
            trail = [pos];
            state.questionStartTime = performance.now();
        }
    }

    function onMove(e) {
        if (!isDragging || state.answered) return;
        e.preventDefault();
        const pos = getCoords(e);
        trail.push(pos);

        if (Math.hypot(pos.x - endPt.x, pos.y - endPt.y) <= 18) {
            isDragging = false;
            renderTrack('#2e7d5b');
            const elapsed = ((performance.now() - state.questionStartTime) / 1000).toFixed(2);
            completeQuestion(true, `Berhasil menyelesaikan lintasan dalam ${elapsed} detik!`);
            return;
        }

        if (!isInsidePath(pos)) {
            isDragging = false;
            renderTrack('#c04848');
            completeQuestion(false, 'Keluar garis! Kursor/jari menyentuh batas luar lintasan.');
            return;
        }

        renderTrack('#2d6a5b');
    }

    function onEnd() {
        if (!isDragging || state.answered) return;
        isDragging = false;
        renderTrack('#c04848');
        completeQuestion(false, 'Terputus! Kursor/jari terlepas sebelum mencapai titik END.');
    }

    canvas.addEventListener('mousedown', onStart);
    canvas.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);
    canvas.addEventListener('touchstart', onStart, { passive: false });
    canvas.addEventListener('touchmove', onMove, { passive: false });
    canvas.addEventListener('touchend', onEnd);

    startCountdown(timeLimit, () => {
        if (!state.answered) {
            isDragging = false;
            completeQuestion(false, `Waktu habis (${timeLimit} detik)!`);
        }
    });
}

/* ==========================================================================
   SOAL 5: STRESS METER (5 LEVEL)
   ========================================================================== */
function renderStressMeter() {
    testTitle.textContent = 'Soal 5: Pengujian Stress Meter';
    levelBadge.textContent = 'Tahap Akhir • Skala 5 Level';
    countdownPill.classList.add('hidden');
    testInstruction.textContent = 'Pilih salah satu tingkat kondisi mental yang paling menggambarkan perasaan Anda saat ini.';

    const qText = document.createElement('div');
    qText.className = 'stress-question';
    qText.textContent = '“Bagaimana perasaan Anda setelah mengikuti tes ini?”';
    workspace.appendChild(qText);

    const levels = [
        { level: 1, emoji: '😌', label: 'Level 1', desc: 'Sangat Rileks & Nyaman' },
        { level: 2, emoji: '🙂', label: 'Level 2', desc: 'Cukup Tenang / Beban Ringan' },
        { level: 3, emoji: '😐', label: 'Level 3', desc: 'Netral / Mulai Terasa Lelah' },
        { level: 4, emoji: '😟', label: 'Level 4', desc: 'Cukup Tertekan / Tegang' },
        { level: 5, emoji: '😫', label: 'Level 5', desc: 'Sangat Stres & Lelah Mental' }
    ];

    const scaleGrid = document.createElement('div');
    scaleGrid.className = 'stress-scale';

    levels.forEach(item => {
        const card = document.createElement('div');
        card.className = 'stress-card';
        card.innerHTML = `
            <span class="stress-emoji">${item.emoji}</span>
            <span class="stress-level-num">${item.label}</span>
            <span class="stress-desc">${item.desc}</span>
        `;
        card.addEventListener('click', () => {
            scaleGrid.querySelectorAll('.stress-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            state.stressLevel = item.level;
            state.stressLabel = `${item.label} (${item.desc})`;
            completeQuestion(true, `Pilihan tercatat: ${state.stressLabel}`, true);
        });
        scaleGrid.appendChild(card);
    });

    workspace.appendChild(scaleGrid);
}

/* ==========================================================================
   KALKULASI PROFIL 5 ASPEK FUNGSI OTAK, SIMPAN SUPABASE & UNDUH PDF
   ========================================================================== */
function classifyAspect(score) {
    if (score >= 80) return { label: 'Sangat Baik', cls: 'cat-high' };
    if (score >= 60) return { label: 'Baik / Cukup', cls: 'cat-mid' };
    return { label: 'Perlu Latihan', cls: 'cat-low' };
}

async function finishAllTests() {
    testScreen.classList.add('hidden');
    resultScreen.classList.remove('hidden');
    progressFill.style.width = '100%';
    stageLabel.textContent = 'Selesai';
    questionCounter.textContent = '100%';

    const p = state.participant;
    const nowStr = new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' });
    document.getElementById('report-date').textContent = `Waktu Pengujian: ${nowStr}`;

    document.getElementById('result-identity').innerHTML = `
        <div><strong>Nama:</strong> ${p.nama}</div>
        <div><strong>NIM:</strong> ${p.nim}</div>
        <div><strong>Usia / Gender:</strong> ${p.usia} Tahun / ${p.gender}</div>
        <div><strong>Waktu Tidur:</strong> ${p.waktuTidur} Jam</div>
        <div><strong>Belanja Makan Harian:</strong> Rp ${p.belanjaMakan.toLocaleString('id-ID')}</div>
        <div><strong>Stress Meter:</strong> Level ${state.stressLevel}</div>
    `;

    const tbody = document.getElementById('result-tbody');
    tbody.innerHTML = '';

    const avgTimes = [];

    state.scores.forEach(item => {
        const avg = item.times.length
            ? parseFloat((item.times.reduce((a, b) => a + b, 0) / item.times.length).toFixed(2))
            : 0.00;
        avgTimes.push(avg);
        const acc = Math.round((item.correct / item.total) * 100);

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.name}</td>
            <td><strong>${item.correct} / ${item.total}</strong></td>
            <td>${acc}%</td>
            <td>${avg.toFixed(2)} detik</td>
        `;
        tbody.appendChild(tr);
    });

    // Hitung Skor 5 Aspek Fungsi Otak (Skala 0 - 100)
    const accMemori = state.scores[0].correct * 10;
    const accStroop = state.scores[1].correct * 10;
    const accPersepsi = state.scores[2].correct * 10;
    const accKoordinasi = state.scores[3].correct * 10;

    const speedBonus = Math.max(0, Math.min(20, Math.round((15 - avgTimes[1]) * 1.5)));
    const scoreDayaIngat = accMemori;
    const scoreKecepatanBerpikir = Math.min(100, Math.round((accStroop * 0.5 + accPersepsi * 0.3) + speedBonus));
    const scorePemecahanMasalah = accPersepsi;
    const scoreKonsentrasi = Math.round((accKoordinasi * 0.6) + (accMemori * 0.4));
    const scoreKemampuanBahasa = accStroop;

    const brainAspects = [
        {
            name: '1. Daya Ingat (Working Memory)',
            score: scoreDayaIngat,
            desc: 'Kemampuan menyimpan dan memanggil kembali informasi visual jangka pendek secara akurat.'
        },
        {
            name: '2. Kecepatan Berpikir (Processing Speed)',
            score: scoreKecepatanBerpikir,
            desc: 'Kecepatan otak merespons stimulus visual dan mengambil keputusan di bawah batasan waktu.'
        },
        {
            name: '3. Kemampuan Pemecahan Masalah (Problem Solving)',
            score: scorePemecahanMasalah,
            desc: 'Kemampuan menganalisis jalur labirin, memperkirakan jarak, serta memprediksi kecepatan objek.'
        },
        {
            name: '4. Konsentrasi (Sustained Attention)',
            score: scoreKonsentrasi,
            desc: 'Ketahanan fokus dan koordinasi mata-tangan dalam menjaga ketelitian pada tugas berkelanjutan.'
        },
        {
            name: '5. Kemampuan Bahasa (Semantic & Verbal Control)',
            score: scoreKemampuanBahasa,
            desc: 'Kemampuan memproses simbol kata dan mengendalikan interferensi makna semantik terhadap warna.'
        }
    ];

    const brainTbody = document.getElementById('brain-aspects-tbody');
    brainTbody.innerHTML = '';
    brainAspects.forEach(asp => {
        const cat = classifyAspect(asp.score);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${asp.name}</strong></td>
            <td><strong>${asp.score} / 100</strong></td>
            <td><span class="pill-cat ${cat.cls}">${cat.label}</span></td>
            <td>${asp.desc}</td>
        `;
        brainTbody.appendChild(tr);
    });

    const finalScore = Math.round(
        (scoreDayaIngat + scoreKecepatanBerpikir + scorePemecahanMasalah + scoreKonsentrasi + scoreKemampuanBahasa) / 5
    );
    document.getElementById('total-score').textContent = finalScore;
    document.getElementById('final-stress-level').textContent = `Level ${state.stressLevel}`;
    document.getElementById('final-stress-label').textContent = state.stressLabel.replace(/^Level \d+ /, '');

    latestPayload = {
        nama: p.nama,
        nim: p.nim,
        usia: p.usia,
        gender: p.gender,
        waktu_tidur: p.waktuTidur,
        belanja_makan: p.belanjaMakan,
        skor_memori: state.scores[0].correct,
        skor_stroop: state.scores[1].correct,
        skor_persepsi: state.scores[2].correct,
        skor_koordinasi: state.scores[3].correct,
        skor_total: finalScore,
        waktu_memori: avgTimes[0],
        waktu_stroop: avgTimes[1],
        waktu_persepsi: avgTimes[2],
        waktu_koordinasi: avgTimes[3],
        level_stres: state.stressLevel,
        keterangan_stres: state.stressLabel,
        detail_percobaan: {
            modul: state.scores,
            aspek_fungsi_otak: brainAspects
        }
    };

    await uploadToSupabase();
}

async function uploadToSupabase() {
    const dbBox = document.getElementById('db-status-box');
    dbBox.style.color = '#9c5b14';
    dbBox.textContent = '⏳ Menyimpan hasil pengujian & profil fungsi otak ke Supabase...';

    const { error } = await supabaseClient
        .from('hasil_tes_kognitif_v2')
        .insert([latestPayload]);

    if (error) {
        dbBox.style.color = '#8f2d2d';
        dbBox.innerHTML = `❌ Gagal menyimpan ke database (${error.message}) <br><button type="button" class="btn btn-outline" style="margin-top:8px;padding:6px 12px;font-size:0.85rem;" onclick="uploadToSupabase()">Coba Kirim Ulang</button>`;
    } else {
        dbBox.style.color = '#1e563e';
        dbBox.textContent = '✅ Seluruh data pengujian, demografi, dan profil fungsi otak berhasil tersimpan.';
    }
}

// Unduh Laporan PDF Profil Fungsi Otak (Metode Vektor jsPDF - Anti Blank)
document.getElementById('download-pdf-btn').addEventListener('click', () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    const p = state.participant;
    const nowStr = new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' });

    // Header Laporan
    doc.setFillColor(45, 106, 91);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('LAPORAN EVALUASI KOGNITIF & PROFIL FUNGSI OTAK', 14, 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(`Laboratorium Ergonomi  |  Waktu Pengujian: ${nowStr}`, 14, 21);

    // Deskripsi Singkat
    doc.setTextColor(60, 70, 65);
    doc.setFontSize(9.5);
    const introText = 'Tes ini digunakan untuk menilai potensi intelektual dan bagaimana seseorang memproses informasi melalui lima aspek utama fungsi kognitif otak.';
    const splitIntro = doc.splitTextToSize(introText, 182);
    doc.text(splitIntro, 14, 36);

    // Kotak Identitas Peserta
    doc.setFillColor(243, 246, 244);
    doc.setDrawColor(213, 223, 217);
    doc.roundedRect(14, 46, 182, 32, 3, 3, 'FD');

    doc.setTextColor(30, 41, 35);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`Nama Lengkap : ${p.nama}`, 18, 54);
    doc.text(`NIM                  : ${p.nim}`, 18, 61);
    doc.text(`Usia / Gender   : ${p.usia} Tahun / ${p.gender}`, 18, 68);

    doc.text(`Waktu Tidur     : ${p.waktuTidur} Jam`, 112, 54);
    doc.text(`Belanja Makan : Rp ${p.belanjaMakan.toLocaleString('id-ID')}`, 112, 61);
    doc.text(`Stress Meter    : Level ${state.stressLevel}`, 112, 68);

    // Ringkasan Skor Total & Stress Meter
    const finalScore = document.getElementById('total-score').textContent;
    doc.setFillColor(45, 106, 91);
    doc.roundedRect(14, 84, 88, 22, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text(`${finalScore} / 100`, 58, 94, { align: 'center' });
    doc.setFontSize(8.5);
    doc.text('Indeks Potensi Kognitif Total', 58, 101, { align: 'center' });

    doc.setFillColor(59, 122, 158);
    doc.roundedRect(108, 84, 88, 22, 3, 3, 'F');
    doc.setFontSize(13);
    doc.text(`Level ${state.stressLevel}`, 152, 94, { align: 'center' });
    doc.setFontSize(8.5);
    const shortStress = state.stressLabel.replace(/^Level \d+ /, '');
    doc.text(shortStress, 152, 101, { align: 'center' });

    // Bagian 1: Tabel 5 Aspek Fungsi Otak
    let y = 116;
    doc.setTextColor(45, 106, 91);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text('A. Profil Skor Aspek Fungsi Otak', 14, y);
    y += 5;

    doc.setFillColor(230, 239, 233);
    doc.rect(14, y, 182, 8, 'F');
    doc.setTextColor(30, 41, 35);
    doc.setFontSize(9);
    doc.text('Aspek Fungsi Otak', 16, y + 5.5);
    doc.text('Skor', 86, y + 5.5);
    doc.text('Kategori', 105, y + 5.5);
    doc.text('Keterangan Pemrosesan Informasi', 132, y + 5.5);
    y += 12;

    const aspects = latestPayload.detail_percobaan.aspek_fungsi_otak;
    aspects.forEach((asp) => {
        const cat = classifyAspect(asp.score).label;
        const nameLines = doc.splitTextToSize(asp.name, 66);
        const descLines = doc.splitTextToSize(asp.desc, 62);
        const rowH = Math.max(nameLines.length, descLines.length) * 4.5 + 4;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 35);
        doc.text(nameLines, 16, y);
        doc.text(`${asp.score}/100`, 86, y);
        doc.text(cat, 105, y);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(70, 80, 75);
        doc.text(descLines, 132, y);

        doc.setDrawColor(225, 232, 228);
        doc.line(14, y + rowH - 2, 196, y + rowH - 2);
        y += rowH + 2;
    });

    // Bagian 2: Rincian Performa Per Modul
    y += 6;
    doc.setTextColor(45, 106, 91);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text('B. Rincian Performa Modul Pengujian', 14, y);
    y += 5;

    doc.setFillColor(230, 239, 233);
    doc.rect(14, y, 182, 8, 'F');
    doc.setTextColor(30, 41, 35);
    doc.setFontSize(9);
    doc.text('Modul Pengujian', 16, y + 5.5);
    doc.text('Benar', 110, y + 5.5);
    doc.text('Akurasi', 135, y + 5.5);
    doc.text('Rata-rata Waktu', 162, y + 5.5);
    y += 12;

    state.scores.forEach((item) => {
        const avg = item.times.length
            ? (item.times.reduce((a, b) => a + b, 0) / item.times.length).toFixed(2)
            : '0.00';
        const acc = Math.round((item.correct / item.total) * 100);

        doc.setFont('helvetica', 'normal');
        doc.text(item.name, 16, y);
        doc.setFont('helvetica', 'bold');
        doc.text(`${item.correct} / ${item.total}`, 110, y);
        doc.setFont('helvetica', 'normal');
        doc.text(`${acc}%`, 135, y);
        doc.text(`${avg} detik`, 162, y);

        doc.setDrawColor(225, 232, 228);
        doc.line(14, y + 3, 196, y + 3);
        y += 8;
    });

    const filename = `Laporan_Fungsi_Otak_${p.nim}_${p.nama.replace(/\s+/g, '_')}.pdf`;
    doc.save(filename);
});

document.getElementById('restart-btn').addEventListener('click', () => {
    location.reload();
});