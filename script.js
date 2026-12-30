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
    currentStage: 0,    // 0: HA (10), 1: HB (10), 2: LP (10), 3: MP (10), 4: Stress Meter (1)
    currentQuestion: 0, // 0..9 untuk tahap 0-3, 0 untuk tahap 4
    answered: false,
    questionStartTime: 0,
    stressLevel: null,
    stressLabel: '',
    scores: [
        { code: 'HA', name: 'Hafalan Angka / Visual (Tebak Gambar)', total: 10, correct: 0, times: [], trials: [] },
        { code: 'HB', name: 'Hafalan Wujud Benda / Warna (Stroop Test)', total: 10, correct: 0, times: [], trials: [] },
        { code: 'LP', name: 'Logika Perintah / Persepsi (Balapan Labirin)', total: 10, correct: 0, times: [], trials: [] },
        { code: 'MP', name: 'Motorik Mengikuti Alur (Kelok & Labirin)', total: 10, correct: 0, times: [], trials: [], outOfBounds: 0, incomplete: 0 }
    ]
};

// Konten Penjelasan Tiap Tahap & Break 30 Detik
const MODULE_BRIEFINGS = [
    {
        badge: 'Tahap 1 dari 5 • Penjelasan Soal 1',
        title: 'Penjelasan Soal 1 (HA): Interval Tebak Gambar',
        subtitle: 'Simak cara pengerjaan tes memori visual bertingkat sebelum memulai.',
        hasBreak: false,
        html: `
            <p>Modul <strong>HA (Hafalan Angka / Visual)</strong> mengukur daya ingat jangka pendek Anda secara bertingkat:</p>
            <ul>
                <li>Terdapat <strong>10 soal</strong> acak yang berbeda untuk setiap peserta.</li>
                <li>Jumlah gambar meningkat bertahap: dimulai dari <strong>3 gambar</strong>, bertambah menjadi <strong>4</strong>, lalu <strong>6</strong>, hingga maksimal <strong>8 gambar</strong>.</li>
                <li>Gambar diperlihatkan selama <strong>5 detik</strong> untuk dihafal, lalu Anda diberi waktu <strong>5 detik</strong> untuk memilih kotak gambar yang benar.</li>
            </ul>
        `
    },
    {
        badge: 'Istirahat 30 Detik & Penjelasan Soal 2',
        title: 'Break 30 Detik & Penjelasan Soal 2 (HB): Stroop Test',
        subtitle: 'Istirahatkan mata 30 detik sambil menyimak aturan Stroop Color-Word Test.',
        hasBreak: true,
        html: `
            <p>Modul <strong>HB (Hafalan Wujud Benda / Warna)</strong> menguji kecepatan berpikir dan kontrol fokus:</p>
            <ul>
                <li>Terdapat <strong>10 soal</strong> acak berbeda tiap peserta dengan batas waktu menjawab <strong>5 detik</strong> per soal.</li>
                <li>Muncul nama warna (contoh: tulisan <em>"BIRU"</em>) dengan warna tinta berbeda (tinta <em>MERAH</em>).</li>
                <li><strong>Pilih WARNA TINTA-nya</strong> (Merah), abaikan arti kata tulisannya!</li>
            </ul>
        `
    },
    {
        badge: 'Istirahat 30 Detik & Penjelasan Soal 3',
        title: 'Break 30 Detik & Penjelasan Soal 3 (LP): Persepsi Visual',
        subtitle: 'Istirahatkan mata 30 detik sambil menyimak aturan balapan bola labirin.',
        hasBreak: true,
        html: `
            <p>Modul <strong>LP (Logika Perintah / Persepsi Visual)</strong> menguji estimasi jarak dan kecepatan:</p>
            <ul>
                <li>Terdapat <strong>10 soal</strong> berurutan dengan waktu menjawab <strong>15 detik</strong> per soal.</li>
                <li>Dimulai dari <strong>3 bola</strong> pada soal ke-1, bertambah +1 tiap soal hingga <strong>maksimal 5 lintasan</strong>.</li>
                <li>Seluruh bola diluncurkan <strong>bersamaan</strong> dan akan muncul kembali setiap jeda <strong>2 detik</strong> setelah balapan selesai hingga Anda memilih pemenangnya!</li>
            </ul>
        `
    },
    {
        badge: 'Istirahat 30 Detik & Penjelasan Soal 4',
        title: 'Break 30 Detik & Penjelasan Soal 4 (MP): Koordinasi Mata',
        subtitle: 'Istirahatkan mata 30 detik sambil menyimak aturan penelusuran jalur.',
        hasBreak: true,
        html: `
            <p>Modul <strong>MP (Motorik Mengikuti Alur)</strong> mengukur koordinasi mata-tangan dan ketelitian:</p>
            <ul>
                <li>Terdiri dari <strong>3 soal jalur berkelok</strong> (<strong>45 detik</strong>/soal) dan <strong>7 soal jalur labirin</strong> (<strong>30 detik</strong>/soal).</li>
                <li>Klik/sentuh titik <strong>START (Hijau)</strong> lalu geser menuju <strong>END (Biru)</strong> tanpa keluar jalur.</li>
                <li>Sistem mencatat <strong>waktu tempuh (detik)</strong>, <strong>jumlah keluar jalur</strong>, dan <strong>lintasan tidak selesai</strong>.</li>
            </ul>
        `
    },
    {
        badge: 'Istirahat 30 Detik • Tahap Akhir',
        title: 'Istirahat 30 Detik Sebelum Pengujian Stress Meter',
        subtitle: 'Tenangkan pikiran sejenak selama 30 detik sebelum mengisi evaluasi perasaan pasca-tes.',
        hasBreak: true,
        html: `
            <p>Seluruh pengujian kognitif & motorik telah selesai. Setelah jeda 30 detik, pilih salah satu dari <strong>5 level skala Stress Meter</strong> mengenai perasaan Anda setelah mengikuti tes ini.</p>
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
const breakTimerPill = document.getElementById('break-timer-pill');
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
let summaryMetrics = null;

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
let questionDeadline;
function startCountdown(seconds, onExpire) {
    countdownPill.classList.remove('hidden', 'urgent');
    const deadline = performance.now() + seconds * 1000;
    questionDeadline = deadline;
    let remaining = seconds;
    countdownText.textContent = `${remaining.toFixed(1)}s`;

    const intervalId = setInterval(() => {
        if (state.answered) {
            clearInterval(intervalId);
            return;
        }
        remaining = Math.max(0, (deadline - performance.now()) / 1000);
        countdownText.textContent = `${remaining.toFixed(1)}s`;
        if (remaining <= 3) countdownPill.classList.add('urgent');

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
// ANIMASI PENJELASAN & BREAK 30 DETIK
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
        const t = (now - startTime) / 1000;
        const loop = t % 6;
        ctx.clearRect(0, 0, w, h);

        ctx.fillStyle = '#f4f8f6';
        ctx.fillRect(0, 0, w, h);

        if (stageIdx === 0) {
            const icons = ['🌿', '🧭', '🔑', '💡', '📷', '🍎'];
            const startX = 180;
            const startY = 26;
            const size = 60;
            const gap = 12;

            ctx.fillStyle = '#2d6a5b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';

            if (loop < 2.5) {
                ctx.fillText('Fase 1 (5 Detik): Hafalkan posisi gambar (3 → 4 → 6 → 8 gambar)', w / 2, 18);
            } else if (loop < 4.2) {
                ctx.fillText('Fase 2 (5 Detik): Gambar tertutup! Cari posisi Kunci (🔑)', w / 2, 18);
            } else {
                ctx.fillText('Klik kotak yang benar sebelum waktu 5 detik habis!', w / 2, 18);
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
                ctx.font = '22px sans-serif';
                ctx.fillStyle = '#1e2923';
                ctx.fillText(label, bx + size / 2, by + size / 2 + 8);
            });

        } else if (stageIdx === 1) {
            ctx.fillStyle = '#2d6a5b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Batas 5 Detik: Abaikan arti kata "BIRU" — Pilih WARNA TINTA (MERAH)!', w / 2, 22);

            drawRoundedBox(w / 2 - 110, 38, 220, 62, 12, '#ffffff', '#d5dfd9');
            ctx.font = '900 32px sans-serif';
            ctx.fillStyle = '#c0392b';
            ctx.fillText('BIRU', w / 2, 80);

            const opts = ['BIRU', 'MERAH', 'HIJAU'];
            opts.forEach((opt, i) => {
                const bx = 135 + i * 135;
                const by = 124;
                const isTarget = opt === 'MERAH' && loop > 2.8;
                drawRoundedBox(bx, by, 120, 42, 9, isTarget ? '#d6efe4' : '#ffffff', isTarget ? '#2e7d5b' : '#cbd6cf');
                ctx.font = 'bold 14px sans-serif';
                ctx.fillStyle = '#1e2923';
                ctx.fillText(opt, bx + 60, by + 26);
            });

            if (loop > 2.8) {
                ctx.fillStyle = '#2e7d5b';
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText('✔ Benar! Warna tintanya MERAH', w / 2, 195);
            }

        } else if (stageIdx === 2) {
            ctx.fillStyle = '#2d6a5b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Semua bola meluncur BERSAMAAN & berulang tiap jeda 2 detik (Batas 15 detik)', w / 2, 22);

            const lanes = [
                { y: 62, color: '#c0392b', speed: 120, label: '#1' },
                { y: 112, color: '#2471a3', speed: 165, label: '#2' },
                { y: 162, color: '#1e8449', speed: 135, label: '#3' }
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

            if (loop <= 4.6) {
                ctx.fillStyle = 'rgba(71, 88, 79, 0.92)';
                ctx.fillRect(400, 40, 185, 146);
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 12px sans-serif';
                ctx.fillText('ZONA PREDIKSI', 492, 112);
            } else {
                ctx.fillStyle = '#2e7d5b';
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText('✔ Bola #2 mencapai garis FINISH lebih dahulu!', w / 2, 204);
            }

            ctx.beginPath();
            ctx.strokeStyle = '#2e7d5b';
            ctx.lineWidth = 3;
            ctx.moveTo(590, 38);
            ctx.lineTo(590, 190);
            ctx.stroke();

        } else if (stageIdx === 3) {
            ctx.fillStyle = '#2d6a5b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Tarik dari START (Hijau) ke END (Biru): 3 Kelok (45d) & 7 Labirin (30d)', w / 2, 22);

            drawRoundedBox(70, 38, 520, 148, 10, '#e3e9e5', '#cbd6cf');

            ctx.beginPath();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 34;
            ctx.lineCap = 'square';
            ctx.moveTo(110, 80);
            ctx.lineTo(310, 80);
            ctx.lineTo(310, 148);
            ctx.lineTo(540, 148);
            ctx.stroke();

            const prog = Math.min(1, loop / 4.5);
            ctx.beginPath();
            ctx.strokeStyle = '#2d6a5b';
            ctx.lineWidth = 4;
            ctx.moveTo(110, 80);
            if (prog < 0.4) {
                ctx.lineTo(110 + (prog / 0.4) * 200, 80);
            } else if (prog < 0.6) {
                ctx.lineTo(310, 80);
                ctx.lineTo(310, 80 + ((prog - 0.4) / 0.2) * 68);
            } else {
                ctx.lineTo(310, 80);
                ctx.lineTo(310, 148);
                ctx.lineTo(310 + ((prog - 0.6) / 0.4) * 230, 148);
            }
            ctx.stroke();

            ctx.beginPath(); ctx.fillStyle = '#2e7d5b'; ctx.arc(110, 80, 12, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.fillStyle = '#3b7a9e'; ctx.arc(540, 148, 12, 0, Math.PI * 2); ctx.fill();

            if (prog >= 1) {
                ctx.fillStyle = '#2e7d5b';
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText('✔ Jalur selesai tanpa keluar batas!', w / 2, 206);
            }

        } else {
            ctx.fillStyle = '#2d6a5b';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Istirahatkan mata 30 detik sebelum memilih skala Stress Meter (Level 1–5)', w / 2, 24);

            const emojis = ['😌', '🙂', '😐', '😟', '😫'];
            const activeIdx = Math.floor(loop) % 5;

            emojis.forEach((em, idx) => {
                const bx = 95 + idx * 98;
                const by = 56;
                const isSel = idx === activeIdx;
                drawRoundedBox(bx, by, 82, 102, 12, isSel ? '#d6efe4' : '#ffffff', isSel ? '#2d6a5b' : '#cbd6cf');
                ctx.font = '30px sans-serif';
                ctx.fillText(em, bx + 41, by + 48);
                ctx.font = 'bold 12px sans-serif';
                ctx.fillStyle = '#1e2923';
                ctx.fillText(`Level ${idx + 1}`, bx + 41, by + 80);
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
    showScene(stageIdx, info.hasBreak);
    window.scrollTo(0,0);
    startModuleBtn.disabled = info.hasBreak;

    if (info.hasBreak) {
        breakTimerPill.classList.remove('hidden');
        motionProgressFill.parentElement.classList.remove('hidden');
        questionCounter.textContent = 'Istirahat 30 Detik';

        const end = Date.now() + 30000;
        function tick() {
            const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
            breakCountdownEl.textContent = left + 's';
            motionProgressFill.style.width = left / 30 * 100 + '%';
            startModuleBtn.textContent = 'Istirahat · ' + left + ' detik';
            if (!left) {
                clearInterval(breakInterval);
                breakTimerPill.classList.add('hidden');
                motionProgressFill.parentElement.classList.add('hidden');
                briefingBadge.textContent = questionCounter.textContent = 'Penjelasan modul';
                briefingTitle.textContent = ['','Stroop Test','Persepsi Visual','Koordinasi Mata & Tangan','Stress Meter'][stageIdx];
                briefingSubtitle.textContent = 'Baca petunjuk dan mulai saat Anda siap.';
                showScene(stageIdx,false);
                startModuleBtn.disabled = false;
                startModuleBtn.textContent = 'Mulai →';
            }
        }
        const breakInterval = setInterval(tick, 200);
        tick();
        activeTimers.push(breakInterval);
    } else {
        breakTimerPill.classList.add('hidden');
        motionProgressFill.parentElement.classList.add('hidden');
        questionCounter.textContent = 'Penjelasan Soal 1';
        startModuleBtn.textContent = 'Mulai Soal 1 (Tebak Gambar) →';
    }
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

function completeQuestion(isCorrect, customMessage, skipScoreRecording = false, motorFailReason = null) {
    if (state.answered) return;
    state.answered = true;
    clearAllTimers();

    if (!skipScoreRecording && state.currentStage < 4) {
        const elapsed = parseFloat(((Math.min(performance.now(),questionDeadline) - state.questionStartTime) / 1000).toFixed(2));
        const mod = state.scores[state.currentStage];
        mod.times.push(elapsed);

        let statusText = isCorrect ? 'Benar (1)' : 'Salah (0)';
        if (state.currentStage === 3) {
            if (isCorrect) {
                statusText = 'Selesai (1)';
            } else if (motorFailReason === 'out_of_bounds') {
                statusText = 'Keluar Jalur (0)';
            } else {
                statusText = 'Tdk Selesai (0)';
            }
        }

        // Simpan raw data tiap percobaan (Trial 1..10) untuk keperluan uji ANOVA
        mod.trials.push({
            soal: state.currentQuestion + 1,
            waktu: elapsed,
            skor: isCorrect ? 1 : 0,
            status: statusText,
            ...(state.currentStage === 3 ? {keluar_jalur: state.exits, tidak_selesai: Number(!isCorrect)} : {})
        });

        if (isCorrect) {
            mod.correct++;
        } else if (state.currentStage === 3) {
            mod.incomplete++;
        }
    }

    feedbackMsg.textContent = customMessage;
    feedbackMsg.className = `feedback ${isCorrect ? 'ok' : 'err'}`;
    feedbackMsg.classList.remove('hidden');

    if (state.currentStage === 4) {
        nextBtn.textContent = 'Lihat & Unduh Laporan Hasil Tes →';
    } else if (state.currentQuestion === 9) {
        nextBtn.textContent = 'Selesai Modul & Lanjut Istirahat 30 Detik →';
    } else {
        nextBtn.textContent = 'Lanjut ke Soal Berikutnya →';
    }
    nextBtn.disabled = false;
}

function loadQuestion() {
    window.scrollTo(0,0);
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
   SOAL 1 (HA): TEBAK GAMBAR (3 -> 4 -> 6 -> Max 8 Gambar | 5d Hafal + 5d Jawab)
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

const seenLayouts = new Set();
const stroopDeck = [];
function shuffle(list) {
    for(let i=list.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [list[i], list[j]]=[list[j], list[i]];
    }
    return list;
}
const MEMORY_CARD_PROGRESSION = [3, 4, 6, 8, 8, 8, 8, 8, 8, 8];

function renderMemoryTest(qIdx) {
    const cardCount = MEMORY_CARD_PROGRESSION[qIdx];
    testTitle.textContent = 'Soal 1 (HA): Interval Tebak Gambar';
    levelBadge.textContent = `Soal ${qIdx + 1} dari 10 • ${cardCount} Gambar • 5d Hafal / 5d Jawab`;
    testInstruction.textContent = `Amati posisi ke-${cardCount} gambar berikut selama 5 detik. Setelah tertutup, Anda punya waktu 5 detik untuk menebak posisi gambar target!`;

    let items;
    do {
        items = shuffle([...MEMORY_SYMBOL_BANK]).slice(0,cardCount);
    } while(seenLayouts.has(JSON.stringify(items)));
    seenLayouts.add(JSON.stringify(items));
    const targetIdx = Math.floor(Math.random() * cardCount);
    const targetObj = items[targetIdx];

    const grid = document.createElement('div');
    grid.className = cardCount <= 6 ? 'memory-grid cols-3' : 'memory-grid';

    items.forEach((obj, idx) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.innerHTML = `<span class="icon-main">${obj.icon}</span><span class="icon-label">Kotak #${idx + 1}</span>`;
        grid.appendChild(card);
    });
    workspace.appendChild(grid);

    startCountdown(5, () => {
        if (state.answered) return;
        testInstruction.innerHTML = `Waktu menghafal selesai! Di kotak manakah gambar <strong>${targetObj.icon} (${targetObj.label})</strong> berada tadi? (Waktu jawab 5 detik)`;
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

        startCountdown(5, () => {
            if (!state.answered) {
                cards.forEach((c, i) => {
                    c.innerHTML = `<span class="icon-main">${items[i].icon}</span><span class="icon-label">${items[i].label}</span>`;
                });
                cards[targetIdx].classList.add('correct');
                completeQuestion(false, `Waktu menjawab habis (5 detik)! ${targetObj.label} berada di Kotak #${targetIdx + 1}.`);
            }
        });
    });
}

/* ==========================================================================
   SOAL 2 (HB): STROOP TEST (10 Soal Randomize, Batas Waktu 5 Detik)
   ========================================================================== */
function renderStroopTest(qIdx) {
    testTitle.textContent = 'Soal 2 (HB): Stroop Color-Word Test';
    levelBadge.textContent = `Soal ${qIdx + 1} dari 10 • Batas 5 Detik`;
    testInstruction.textContent = 'Pilih WARNA TINTA dari tulisan di bawah ini dalam 5 detik (Abaikan arti katanya!).';

    const palette = [
        { name: 'MERAH', hex: '#c0392b' },
        { name: 'BIRU', hex: '#2471a3' },
        { name: 'HIJAU', hex: '#1e8449' },
        { name: 'KUNING', hex: '#d4ac0d' },
        { name: 'UNGU', hex: '#7d3c98' }
    ];

    if(!stroopDeck.length){
        for(const word of palette) for(const ink of palette)
            if(word !== ink) stroopDeck.push([word,ink]);
        shuffle(stroopDeck);
    }
    const [wordItem, inkItem] = stroopDeck.pop();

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
            if (state.answered || performance.now() >= questionDeadline) return;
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

    startCountdown(5, () => {
        if (!state.answered) {
            completeQuestion(false, `Waktu habis (5 detik)! Warna tinta yang benar adalah ${inkItem.name}.`);
        }
    });
}

/* ==========================================================================
   SOAL 3 (LP): PERSEPSI VISUAL BALAPAN LABIRIN
   - Semua bola muncul dan meluncur BERSAMAAN
   - Setelah balapan selesai (semua sampai finish), jeda 2 detik lalu muncul lagi
   - Waktu menjawab: 15 detik per soal
   ========================================================================== */
function renderVisualPerceptionMaze(qIdx) {
    const ballCount = Math.min(5, 3 + qIdx);
    const repeatPauseSec = 2.0;
    testTitle.textContent = 'Soal 3 (LP): Persepsi Visual Jarak & Kecepatan Labirin';
    levelBadge.textContent = `Soal ${qIdx + 1} dari 10 • ${ballCount} Lintasan • Batas 15 Detik`;
    testInstruction.textContent = `Amati ${ballCount} bola yang meluncur bersamaan di lintasan labirin (balapan akan berulang tiap jeda 2 detik). Tebak bola nomor berapa yang mencapai FINISH lebih dulu dalam 15 detik!`;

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
    const occluderX = 425;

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

        const speedPxPerSec = 150 + Math.random() * 85;
        const finishTimeSec = totalLen / speedPxPerSec;

        tracks.push({
            id: i + 1,
            color: ballColors[i].hex,
            colorName: ballColors[i].name,
            pts,
            totalLen,
            speedPxPerSec,
            finishTimeSec
        });
    }

    let winnerTrack = tracks[0];
    let slowestFinishSec = tracks[0].finishTimeSec;
    tracks.forEach(t => {
        if (t.finishTimeSec < winnerTrack.finishTimeSec) winnerTrack = t;
        if (t.finishTimeSec > slowestFinishSec) slowestFinishSec = t.finishTimeSec;
    });

    const cycleDurationSec = slowestFinishSec + repeatPauseSec;

    const btnGrid = document.createElement('div');
    btnGrid.className = 'race-options';
    tracks.forEach(t => {
        const btn = document.createElement('button');
        btn.className = 'race-btn';
        btn.innerHTML = `<span class="ball-dot" style="background:${t.color}"></span> Bola #${t.id} (${t.colorName})`;
        btn.addEventListener('click', () => {
            if (state.answered || performance.now() >= questionDeadline) return;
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

    state.questionStartTime = performance.now();

    function drawRace(now) {
        const totalElapsedSec = (now - state.questionStartTime) / 1000;
        const cycleTime = totalElapsedSec % cycleDurationSec;
        const isWaitingNextRound = cycleTime > slowestFinishSec;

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
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 3;
        ctx.moveTo(startX,12);
        ctx.lineTo(startX,canvas.height-12);
        ctx.stroke();
        ctx.beginPath();
        ctx.strokeStyle = '#2e7d5b';
        ctx.lineWidth = 4;
        ctx.moveTo(finishX, 12);
        ctx.lineTo(finishX, canvas.height - 12);
        ctx.stroke();

        tracks.forEach(t => {
            if (isWaitingNextRound && !state.answered) {
                ctx.beginPath();
                ctx.strokeStyle = t.color;
                ctx.lineWidth = 2.5;
                ctx.arc(startX, t.pts[0].y, 8, 0, Math.PI * 2);
                ctx.stroke();
                return;
            }

            const currentDist = Math.min(t.totalLen, cycleTime * t.speedPxPerSec);
            const pos = getPosAtDist(t, currentDist);

            if (pos.x < occluderX || state.answered) {
                ctx.beginPath();
                ctx.fillStyle = t.color;
                ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        if (!state.answered) {
            ctx.fillStyle = 'rgba(71, 88, 79, 0.94)';
            ctx.fillRect(occluderX, 12, finishX - occluderX - 6, canvas.height - 24);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';

            if (isWaitingNextRound) {
                const remainPause = Math.max(0, cycleDurationSec - cycleTime).toFixed(1);
                ctx.fillText('MENGULANG BALAPAN...', (occluderX + finishX) / 2, canvas.height / 2 - 4);
                ctx.font = '11px sans-serif';
                ctx.fillText(`Muncul bersamaan dalam ${remainPause}s`, (occluderX + finishX) / 2, canvas.height / 2 + 14);
            } else {
                ctx.fillText('ZONA PREDIKSI LABIRIN', (occluderX + finishX) / 2, canvas.height / 2 - 4);
                ctx.font = '11px sans-serif';
                ctx.fillText('(Estimasi jarak & kecepatan)', (occluderX + finishX) / 2, canvas.height / 2 + 14);
            }
            ctx.textAlign = 'left';
        }

        activeRaf = requestAnimationFrame(drawRace);
    }

    activeRaf = requestAnimationFrame(drawRace);

    startCountdown(15, () => {
        if (!state.answered) {
            completeQuestion(false, `Waktu habis (15 detik)! Pemenangnya adalah Bola #${winnerTrack.id} (${winnerTrack.colorName}).`);
        }
    });
}

/* ==========================================================================
   SOAL 4 (MP): MOTORIK MENGIKUTI ALUR (3 Kelok [45s] + 7 Labirin [30s])
   ========================================================================== */
function renderMotorCoordination(qIdx) {
    const isMaze = qIdx >= 3;
    const timeLimit = isMaze ? 30 : 45;

    testTitle.textContent = isMaze
        ? 'Soal 4 (MP): Motorik Mengikuti Alur (Jalur Labirin)'
        : 'Soal 4 (MP): Motorik Mengikuti Alur (Jalur Berkelok)';
    levelBadge.textContent = `Soal ${qIdx + 1} dari 10 • Batas ${timeLimit} Detik`;
    testInstruction.textContent = 'Sentuh/klik titik HIJAU (START), lalu geser kursor/jari mengikuti jalur hingga titik BIRU (FINISH) tanpa keluar jalur!';

    const wrapper = document.createElement('div');
    wrapper.className = 'canvas-wrapper';
    const canvas = document.createElement('canvas');
    canvas.width = 660;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    wrapper.appendChild(canvas);
    workspace.appendChild(wrapper);

    state.exits = 0;
    let outside = false;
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
        pathWidth = Math.max(25, 34 - mazeIdx * 1.2);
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
        if (state.answered || !e.isPrimary || isDragging) return;
        if(performance.now() >= questionDeadline) return;
        const pos = getCoords(e);
        if (Math.hypot(pos.x - startPt.x, pos.y - startPt.y) <= 22) {
            canvas.setPointerCapture(e.pointerId);
            isDragging = true;
            trail = [pos];
            state.questionStartTime = performance.now();
        }
    }

    function onMove(e) {
        if (performance.now() >= questionDeadline || !e.isPrimary || !isDragging || state.answered) return;
        const pos = getCoords(e);
        const prev = trail.at(-1);
        const steps = Math.ceil(Math.hypot(pos.x-prev.x,pos.y-prev.y)/4);
        for(let i=1;i<=steps;i++){
            const point = {x:prev.x+(pos.x-prev.x)*i/steps,y:prev.y+(pos.y-prev.y)*i/steps};
            const off = !isInsidePath(point) && Math.hypot(point.x-endPt.x,point.y-endPt.y)>18;
            if(off && !outside){
                state.exits++;
                state.scores[3].outOfBounds++;
            }
            outside = off;
        }
        trail.push(pos);

        if (Math.hypot(pos.x - endPt.x, pos.y - endPt.y) <= 18) {
            isDragging = false;
            renderTrack('#2e7d5b');
            const elapsed = ((performance.now() - state.questionStartTime) / 1000).toFixed(2);
            completeQuestion(true, `Berhasil menyelesaikan lintasan dalam ${elapsed} detik!`);
            return;
        }

        renderTrack(outside ? '#c04848' : '#2d6a5b');
    }

    function onEnd(e) {
        if(!e.isPrimary) return;
        if (!isDragging || state.answered) return;
        isDragging = false;
        renderTrack('#c04848');
        completeQuestion(false, 'Lintasan tidak selesai! Kursor/jari terlepas sebelum titik END.', false, 'incomplete');
    }

    canvas.style.touchAction='none';
    canvas.addEventListener('pointerdown',onStart);
    canvas.addEventListener('pointermove',onMove);
    canvas.addEventListener('pointerup',onEnd);
    canvas.addEventListener('pointercancel',onEnd);

    startCountdown(timeLimit, () => {
        if (!state.answered) {
            isDragging = false;
            completeQuestion(false, `Waktu habis (${timeLimit} detik)! Lintasan tidak selesai.`, false, 'incomplete');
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
        const card = document.createElement('button');
        card.className = 'stress-card';
        card.innerHTML = `
            <span class="stress-emoji">${face(item.level)}</span>
            <span class="stress-level-num">${item.label}</span>
            <span class="stress-desc">${item.desc}</span>
        `;
        card.addEventListener('click', () => {
            if(state.answered) return;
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
   KALKULASI REKAPITULASI & RAW DATA PERCOBAAN (UNTUK UJI ANOVA)
   ========================================================================== */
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
        <div><strong>Nama Lengkap:</strong> <span id="result-name"></span></div>
        <div><strong>NIM:</strong> <span id="result-nim"></span></div>
        <div><strong>Usia / Gender:</strong> ${p.usia} Tahun / ${p.gender}</div>
        <div><strong>Waktu Tidur Semalam:</strong> ${p.waktuTidur} Jam</div>
        <div><strong>Belanja Makan Harian:</strong> Rp ${p.belanjaMakan.toLocaleString('id-ID')}</div>
        <div><strong>Stress Meter:</strong> ${state.stressLabel}</div>
    `;

    document.querySelector('#result-name').textContent = p.nama;
    document.querySelector('#result-nim').textContent = p.nim;
    const totalTimes = state.scores.map(item =>
        parseFloat(item.times.reduce((a, b) => a + b, 0).toFixed(2))
    );

    const avgTimes = state.scores.map(item =>
        item.times.length
            ? parseFloat((item.times.reduce((a, b) => a + b, 0) / item.times.length).toFixed(2))
            : 0.00
    );

    const scoreHA = state.scores[0].correct;
    const scoreHB = state.scores[1].correct;
    const scoreLP = state.scores[2].correct;
    const totalKognitif = scoreHA + scoreHB + scoreLP;
    showChart([scoreHA,scoreHB,scoreLP,totalKognitif]);

    const mpOutOfBounds = state.scores[3].outOfBounds;
    const mpIncomplete = state.scores[3].incomplete;

    summaryMetrics = {
        scoreHA,
        scoreHB,
        scoreLP,
        totalKognitif,
        totalTimes,
        avgTimes,
        mpTotalSeconds: totalTimes[3],
        mpAvgSeconds: avgTimes[3],
        mpOutOfBounds,
        mpIncomplete
    };

    // 1. Tabel Rekapitulasi Matriks
    const matrixTbody = document.getElementById('matrix-result-tbody');
    matrixTbody.innerHTML = `
        <tr>
            <td>${scoreHA}</td>
            <td>${scoreHB}</td>
            <td>${scoreLP}</td>
            <td>${totalTimes[3].toFixed(2)} dtk</td>
            <td>${mpOutOfBounds}</td>
            <td>${mpIncomplete}</td>
            <td class="total-cell">${totalKognitif} / 30</td>
        </tr>
    `;

    // 2. Tabel Raw Data Soal 1-10 untuk ANOVA
    const rawTbody = document.getElementById('raw-data-tbody');
    let rawRowsHtml = '';
    for (let i = 0; i < 10; i++) {
        const tHA = state.scores[0].trials[i] || { waktu: 0, skor: 0 };
        const tHB = state.scores[1].trials[i] || { waktu: 0, skor: 0 };
        const tLP = state.scores[2].trials[i] || { waktu: 0, skor: 0 };
        const tMP = state.scores[3].trials[i] || { waktu: 0, status: '-' };

        rawRowsHtml += `
            <tr>
                <td><strong>#${i + 1}</strong></td>
                <td>${tHA.waktu.toFixed(2)}</td>
                <td>${tHA.skor}</td>
                <td>${tHB.waktu.toFixed(2)}</td>
                <td>${tHB.skor}</td>
                <td>${tLP.waktu.toFixed(2)}</td>
                <td>${tLP.skor}</td>
                <td>${tMP.waktu.toFixed(2)}</td>
                <td><small>${tMP.status}</small></td>
            </tr>
        `;
    }
    // Baris Total & Rata-rata di bawah Raw Data
    rawRowsHtml += `
        <tr style="background:#f3f7f5;">
            <td><strong>Total</strong></td>
            <td><strong>${totalTimes[0].toFixed(2)}</strong></td>
            <td><strong>${scoreHA}</strong></td>
            <td><strong>${totalTimes[1].toFixed(2)}</strong></td>
            <td><strong>${scoreHB}</strong></td>
            <td><strong>${totalTimes[2].toFixed(2)}</strong></td>
            <td><strong>${scoreLP}</strong></td>
            <td><strong>${totalTimes[3].toFixed(2)}</strong></td>
            <td><strong>${state.scores[3].correct}/10</strong></td>
        </tr>
        <tr style="background:#e8f3ee;">
            <td><strong>Rata-rata</strong></td>
            <td><strong>${avgTimes[0].toFixed(2)}</strong></td>
            <td><strong>${(scoreHA / 10).toFixed(2)}</strong></td>
            <td><strong>${avgTimes[1].toFixed(2)}</strong></td>
            <td><strong>${(scoreHB / 10).toFixed(2)}</strong></td>
            <td><strong>${avgTimes[2].toFixed(2)}</strong></td>
            <td><strong>${(scoreLP / 10).toFixed(2)}</strong></td>
            <td><strong>${avgTimes[3].toFixed(2)}</strong></td>
            <td><strong>${(state.scores[3].correct / 10).toFixed(2)}</strong></td>
        </tr>
    `;
    rawTbody.innerHTML = rawRowsHtml;

    latestPayload = {
        nama: p.nama,
        nim: p.nim,
        usia: p.usia,
        gender: p.gender,
        waktu_tidur: p.waktuTidur,
        belanja_makan: p.belanjaMakan,
        skor_memori: scoreHA,
        skor_stroop: scoreHB,
        skor_persepsi: scoreLP,
        skor_koordinasi: state.scores[3].correct,
        skor_total: totalKognitif,
        waktu_memori: avgTimes[0],
        waktu_stroop: avgTimes[1],
        waktu_persepsi: avgTimes[2],
        waktu_koordinasi: totalTimes[3],
        level_stres: state.stressLevel,
        keterangan_stres: state.stressLabel,
        detail_percobaan: {
            raw_trials_per_modul: state.scores,
            rekap_matriks: summaryMetrics
        }
    };

    await uploadToSupabase();
}

async function uploadToSupabase() {
    const dbBox = document.getElementById('db-status-box');
    dbBox.style.color = '#9c5b14';
    dbBox.textContent = '⏳ Menyimpan hasil & raw data ANOVA ke Supabase...';

    const { error } = await supabaseClient
        .from('hasil_tes_kognitif_v2')
        .insert([latestPayload]);

    if (error) {
        dbBox.style.color = '#8f2d2d';
        dbBox.innerHTML = `❌ Gagal menyimpan ke database · Periksa koneksi dan konfigurasi tabel. Jangan tutup halaman sebelum mengirim ulang. <br><button type="button" class="btn btn-outline" style="margin-top:8px;padding:6px 12px;font-size:0.85rem;" onclick="uploadToSupabase()">Coba Kirim Ulang</button>`;
    } else {
        dbBox.style.color = '#1e563e';
        dbBox.textContent = '✅ Seluruh skor & raw data percobaan (Soal 1–10) berhasil tersimpan.';
    }
}

// ==========================================================================
// UNDUH LAPORAN PDF (HALAMAN 1: MATRIKS REKAP | HALAMAN 2: RAW DATA ANOVA)
// ==========================================================================
document.getElementById('download-pdf-btn').addEventListener('click', () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    const p = state.participant;
    const m = summaryMetrics;
    const nowStr = new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' });

    // ==================== HALAMAN 1: IDENTITAS & MATRIKS UTAMA ====================
    doc.setFillColor(45, 106, 91);
    doc.rect(0, 0, 297, 24, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('LAPORAN HASIL PENGUJIAN KOGNITIF & MOTORIK — LABORATORIUM ERGONOMI', 14, 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(`Waktu Pengujian: ${nowStr}   |   Halaman 1 dari 2 (Rekapitulasi Skor)`, 14, 18);

    // Kotak Identitas Responden
    doc.setFillColor(243, 246, 244);
    doc.setDrawColor(213, 223, 217);
    doc.roundedRect(14, 30, 269, 25, 2.5, 2.5, 'FD');

    doc.setTextColor(30, 41, 35);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(`Nama Lengkap : ${p.nama}`, 18, 37);
    doc.text(`NIM                  : ${p.nim}`, 18, 44);
    doc.text(`Usia / Gender   : ${p.usia} Tahun / ${p.gender}`, 18, 51);

    doc.text(`Waktu Tidur Semalam : ${p.waktuTidur} Jam`, 155, 37);
    doc.text(`Belanja Makan Harian : Rp ${p.belanjaMakan.toLocaleString('id-ID')}`, 155, 44);
    doc.text(`Stress Meter               : ${state.stressLabel}`, 155, 51);

    // Judul Tabel Matriks
    doc.setTextColor(45, 106, 91);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('1. REKAPITULASI SKOR KOGNITIF & PERFORMA MOTORIK (HA, HB, LP, MP)', 14, 66);

    const startX = 14;
    const topY = 70;
    const cols = [
        { w: 34, title1: 'HA', title2: 'Hafalan Angka', sub: 'Skor (0-10)', val: `${m.scoreHA}` },
        { w: 36, title1: 'HB', title2: 'Hafalan Wujud Benda', sub: 'Skor (0-10)', val: `${m.scoreHB}` },
        { w: 34, title1: 'LP', title2: 'Logika Perintah', sub: 'Skor (0-10)', val: `${m.scoreLP}` },
        { w: 38, title1: 'MP', title2: 'Motorik Mengikuti Alur', sub: 'Total Waktu (dtk)', val: `${m.mpTotalSeconds.toFixed(2)} dtk` },
        { w: 40, title1: '', title2: '', sub: 'Jumlah Keluar Jalur', val: `${m.mpOutOfBounds}` },
        { w: 43, title1: '', title2: '', sub: 'Lintasan Tidak Selesai', val: `${m.mpIncomplete}` },
        { w: 44, title1: 'Total Skor Kognitif', title2: '(HA + HB + LP)', sub: 'Skor (0-30)', val: `${m.totalKognitif}` }
    ];

    const hRow1 = 13;
    const hRow2 = 9;
    const hRow3 = 14;

    let curX = startX;
    doc.setDrawColor(180, 195, 187);
    doc.setLineWidth(0.3);

    for (let i = 0; i < 3; i++) {
        doc.setFillColor(226, 236, 231);
        doc.rect(curX, topY, cols[i].w, hRow1, 'FD');
        doc.setTextColor(27, 54, 45);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(cols[i].title1, curX + cols[i].w / 2, topY + 5.5, { align: 'center' });
        doc.setFontSize(8);
        doc.text(cols[i].title2, curX + cols[i].w / 2, topY + 10.5, { align: 'center' });
        curX += cols[i].w;
    }

    const mpWidth = cols[3].w + cols[4].w + cols[5].w;
    doc.setFillColor(226, 236, 231);
    doc.rect(curX, topY, mpWidth, hRow1, 'FD');
    doc.setTextColor(27, 54, 45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('MP — Motorik Mengikuti Alur', curX + mpWidth / 2, topY + 8, { align: 'center' });
    curX += mpWidth;

    doc.setFillColor(214, 232, 224);
    doc.rect(curX, topY, cols[6].w, hRow1, 'FD');
    doc.setFontSize(9.5);
    doc.text(cols[6].title1, curX + cols[6].w / 2, topY + 5.5, { align: 'center' });
    doc.setFontSize(8.5);
    doc.text(cols[6].title2, curX + cols[6].w / 2, topY + 10.5, { align: 'center' });

    curX = startX;
    const row2Y = topY + hRow1;
    cols.forEach((c) => {
        doc.setFillColor(243, 247, 245);
        doc.rect(curX, row2Y, c.w, hRow2, 'FD');
        doc.setTextColor(70, 85, 78);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(c.sub, curX + c.w / 2, row2Y + 6, { align: 'center' });
        curX += c.w;
    });

    curX = startX;
    const row3Y = row2Y + hRow2;
    cols.forEach((c, idx) => {
        doc.setFillColor(idx === 6 ? 232 : 255, idx === 6 ? 243 : 255, idx === 6 ? 238 : 255);
        doc.rect(curX, row3Y, c.w, hRow3, 'FD');
        doc.setTextColor(30, 41, 35);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(idx === 6 ? 12 : 11);
        doc.text(c.val, curX + c.w / 2, row3Y + 9, { align: 'center' });
        curX += c.w;
    });

    // Ringkasan Total Waktu Akumulasi per Modul
    const noteY = row3Y + hRow3 + 12;
    doc.setTextColor(45, 106, 91);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Ringkasan Akumulasi Waktu & Statistik Dasar:', 14, noteY);

    doc.setTextColor(50, 60, 55);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(`• HA (Hafalan Angka / Visual)     : Total Waktu = ${m.totalTimes[0].toFixed(2)} detik  |  Rata-rata = ${m.avgTimes[0].toFixed(2)} detik/soal  |  Skor = ${m.scoreHA}/10`, 14, noteY + 7);
    doc.text(`• HB (Hafalan Wujud Benda)        : Total Waktu = ${m.totalTimes[1].toFixed(2)} detik  |  Rata-rata = ${m.avgTimes[1].toFixed(2)} detik/soal  |  Skor = ${m.scoreHB}/10`, 14, noteY + 13.5);
    doc.text(`• LP (Logika Perintah / Persepsi) : Total Waktu = ${m.totalTimes[2].toFixed(2)} detik  |  Rata-rata = ${m.avgTimes[2].toFixed(2)} detik/soal  |  Skor = ${m.scoreLP}/10`, 14, noteY + 20);
    doc.text(`• MP (Motorik Mengikuti Alur)     : Total Waktu = ${m.totalTimes[3].toFixed(2)} detik  |  Rata-rata = ${m.avgTimes[3].toFixed(2)} detik/soal  |  Selesai = ${state.scores[3].correct}/10`, 14, noteY + 26.5);
    doc.text(`• Catatan: Rincian Raw Data per percobaan (Soal 1 s.d. Soal 10) untuk perhitungan uji ANOVA tersedia pada Halaman 2.`, 14, noteY + 35);

    // ==================== HALAMAN 2: RAW DATA PERCOBAAN (SOAL 1-10) UNTUK ANOVA ====================
    doc.addPage('a4', 'landscape');

    doc.setFillColor(45, 106, 91);
    doc.rect(0, 0, 297, 22, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(`RAW DATA PERCOBAAN (SOAL 1–10) UNTUK UJI ANOVA — ${p.nama.toUpperCase()} (${p.nim})`, 14, 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Halaman 2 dari 2   |   Waktu Pengujian: ${nowStr}`, 14, 17);

    // Definisi 9 Kolom Raw Data (Total lebar = 269 mm, mulai X = 14)
    const rawCols = [
        { w: 23, group: 'Trial', sub: 'Soal Ke-' },
        { w: 30, group: 'HA (Tebak Gambar)', sub: 'Waktu (dtk)' },
        { w: 26, group: '', sub: 'Skor (1/0)' },
        { w: 30, group: 'HB (Stroop Test)', sub: 'Waktu (dtk)' },
        { w: 26, group: '', sub: 'Skor (1/0)' },
        { w: 30, group: 'LP (Persepsi Labirin)', sub: 'Waktu (dtk)' },
        { w: 26, group: '', sub: 'Skor (1/0)' },
        { w: 32, group: 'MP (Motorik Mengikuti Alur)', sub: 'Waktu (dtk)' },
        { w: 46, group: '', sub: 'Status / Skor' }
    ];

    const rTopY = 28;
    const rHead1H = 9;
    const rHead2H = 8;
    const rRowH = 10.5;

    // Header Grup (Baris 1)
    curX = startX;
    doc.setDrawColor(180, 195, 187);
    doc.setLineWidth(0.3);

    // Kolom 0: Trial
    doc.setFillColor(226, 236, 231);
    doc.rect(curX, rTopY, rawCols[0].w, rHead1H, 'FD');
    doc.setTextColor(27, 54, 45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('Trial', curX + rawCols[0].w / 2, rTopY + 6, { align: 'center' });
    curX += rawCols[0].w;

    // Grup HA, HB, LP, MP (masing-masing gabung 2 kolom)
    const groups = [
        { w: rawCols[1].w + rawCols[2].w, label: 'HA — Hafalan Angka / Visual' },
        { w: rawCols[3].w + rawCols[4].w, label: 'HB — Hafalan Wujud Benda' },
        { w: rawCols[5].w + rawCols[6].w, label: 'LP — Logika Perintah' },
        { w: rawCols[7].w + rawCols[8].w, label: 'MP — Motorik Mengikuti Alur' }
    ];

    groups.forEach(g => {
        doc.setFillColor(226, 236, 231);
        doc.rect(curX, rTopY, g.w, rHead1H, 'FD');
        doc.setTextColor(27, 54, 45);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.text(g.label, curX + g.w / 2, rTopY + 6, { align: 'center' });
        curX += g.w;
    });

    // Sub-Header (Baris 2)
    curX = startX;
    const rSubY = rTopY + rHead1H;
    rawCols.forEach(c => {
        doc.setFillColor(243, 247, 245);
        doc.rect(curX, rSubY, c.w, rHead2H, 'FD');
        doc.setTextColor(65, 80, 73);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(c.sub, curX + c.w / 2, rSubY + 5.5, { align: 'center' });
        curX += c.w;
    });

    // Isi Data Soal 1 s.d. 10
    let curY = rSubY + rHead2H;
    for (let i = 0; i < 10; i++) {
        const tHA = state.scores[0].trials[i] || { waktu: 0, skor: 0 };
        const tHB = state.scores[1].trials[i] || { waktu: 0, skor: 0 };
        const tLP = state.scores[2].trials[i] || { waktu: 0, skor: 0 };
        const tMP = state.scores[3].trials[i] || { waktu: 0, status: '-' };

        const rowVals = [
            `Soal ${i + 1}`,
            tHA.waktu.toFixed(2),
            `${tHA.skor}`,
            tHB.waktu.toFixed(2),
            `${tHB.skor}`,
            tLP.waktu.toFixed(2),
            `${tLP.skor}`,
            tMP.waktu.toFixed(2),
            tMP.status
        ];

        curX = startX;
        doc.setFillColor(i % 2 === 0 ? 255 : 250, i % 2 === 0 ? 255 : 252, i % 2 === 0 ? 255 : 251);
        rowVals.forEach((val, cIdx) => {
            doc.rect(curX, curY, rawCols[cIdx].w, rRowH, 'FD');
            doc.setTextColor(30, 41, 35);
            doc.setFont('helvetica', cIdx === 0 ? 'bold' : 'normal');
            doc.setFontSize(8.5);
            doc.text(val, curX + rawCols[cIdx].w / 2, curY + 6.8, { align: 'center' });
            curX += rawCols[cIdx].w;
        });
        curY += rRowH;
    }

    // Baris Total (Sum)
    const sumVals = [
        'TOTAL',
        m.totalTimes[0].toFixed(2),
        `${m.scoreHA}`,
        m.totalTimes[1].toFixed(2),
        `${m.scoreHB}`,
        m.totalTimes[2].toFixed(2),
        `${m.scoreLP}`,
        m.totalTimes[3].toFixed(2),
        `${state.scores[3].correct} / 10`
    ];

    curX = startX;
    sumVals.forEach((val, cIdx) => {
        doc.setFillColor(240, 245, 242);
        doc.rect(curX, curY, rawCols[cIdx].w, rRowH, 'FD');
        doc.setTextColor(27, 54, 45);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.text(val, curX + rawCols[cIdx].w / 2, curY + 6.8, { align: 'center' });
        curX += rawCols[cIdx].w;
    });
    curY += rRowH;

    // Baris Rata-rata (Mean)
    const meanVals = [
        'MEAN',
        m.avgTimes[0].toFixed(2),
        (m.scoreHA / 10).toFixed(2),
        m.avgTimes[1].toFixed(2),
        (m.scoreHB / 10).toFixed(2),
        m.avgTimes[2].toFixed(2),
        (m.scoreLP / 10).toFixed(2),
        m.avgTimes[3].toFixed(2),
        (state.scores[3].correct / 10).toFixed(2)
    ];

    curX = startX;
    meanVals.forEach((val, cIdx) => {
        doc.setFillColor(226, 239, 233);
        doc.rect(curX, curY, rawCols[cIdx].w, rRowH, 'FD');
        doc.setTextColor(27, 54, 45);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.text(val, curX + rawCols[cIdx].w / 2, curY + 6.8, { align: 'center' });
        curX += rawCols[cIdx].w;
    });

    const filename = `Hasil_Kognitif_ANOVA_${p.nim}_${p.nama.replace(/\s+/g, '_')}.pdf`;
    doc.save(filename);
});

document.getElementById('restart-btn').addEventListener('click', () => {
    location.reload();
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.warn);

const colors=['#3B9BFF','#FF5E4D','#FFC83D','#8C6BFF','#fd8741'];
function face(level=1, look=0){
    const mouths=['M33 41 Q50 68 67 41 Z','M35 44 Q50 58 65 44','M36 48 H64','M36 52 Q50 37 64 52','M32 54 Q50 24 68 54 Z'];
    return `<svg viewBox="0 0 100 65" aria-hidden="true">
    <g class="eyes">${[30,70].map(x=>`<circle cx="${x}" cy="21" r="20" fill="white"/><circle cx="${x+look}" cy="23" r="12"/><circle cx="${x+look-4}" cy="18" r="3" fill="white"/>`).join('')}</g>
    <path d="${mouths[level-1]}" fill="${level===1||level===5?'black':'none'}" stroke="black" stroke-width="4" stroke-linecap="round"/></svg>`;
}
function mascot(c,look=0){
    return `<div class="buddy" style="background:${colors[c]}">${face(1,look)}</div>`;
}
const intro = `<svg viewBox="0 0 340 125" aria-hidden="true">
<path fill="#3b9bff" d="M14 84Q7 84 11 74L42 18Q48 8 54 18L83 74Q89 84 78 84Z"/>
<path fill="#ffc83d" stroke="#ffc83d" stroke-width="8" stroke-linejoin="round" d="M273 9l10 20 23 3-17 16 4 22-20-11-21 11 4-23-16-15 23-3Z"/>
<path fill="#ff5e4d" d="M230 88C204 61 177 96 230 121C284 96 257 61 230 88"/>
<g fill="#8c6bff"><circle cx="87" cy="99" r="17"/><circle cx="108" cy="91" r="24"/><circle cx="130" cy="98" r="18"/><rect x="87" y="95" width="43" height="21"/></g>
<g fill="#3b9bff" transform="translate(310 96)"><circle r="18"/>${Array.from({length:8},(_,i)=>`<rect x="-5" y="-24" width="10" height="13" rx="3" transform="rotate(${45*i})"/>`).join('')}</g>
${[[47,59],[273,44],[230,97],[109,95],[310,97],[161,38]].map(([x,y],i)=>{const w=i===5?112:31;return `<g transform="translate(${x-w/2} ${y-w*.32})"><svg width="${w}" height="${w*.65}" viewBox="0 0 100 65">${face(2,i%2?4:-4)}</svg></g>`}).join('')}
</svg>`;
document.querySelector('.intro').innerHTML=intro;
function dots(index){
    document.querySelector('#dots').innerHTML=Array.from({length:7},(_,i)=>'<i class="'+(i===index?'active':'')+'"></i>').join('');
}
dots(0);
function showScene(i,rest){
    dots(i+1);
    const scene=document.querySelector('#scene');
    scene.className='art '+(rest?'party':i===0?'intro':'duel');
    scene.innerHTML=rest?mascot(0)+mascot(1)+mascot(2):i===0?intro:
        mascot(4,6)+'<strong>✦<br>⚔</strong>'+mascot(2,-6);
    motionCanvas.hidden=rest;
    if(!rest) runMotionGraphic(i);
}
function showChart(scores){
    dots(6);
    window.scrollTo(0,0);
    const chart=document.querySelector('#chart');
    const labels=['HA','HB','LP','Total'];
    scores.forEach((score,i)=>{
        const max=i===3?30:10;
        const button=document.createElement('button');
        button.innerHTML=`<b>${score}/${max}</b>${mascot(i)}${labels[i]}`;
        button.style.setProperty('--height',48+score/max*85+'px');
        button.onclick=()=>document.querySelector('#detail').textContent=
            (i===3?'Total kognitif':state.scores[i].name)+' · '+score+' dari '+max;
        chart.append(button);
    });
    chart.lastChild.click();
}
