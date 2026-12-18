import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://ksywqxvfghkvzgxssnlz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_xtXN91V46rBFCktVNOsZNQ_cPrqDfpD';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Her istifadeci ve ders ucun taslak acari
function getDraftStorageKey(userId, lessonId) {
    return `exam_draft_${userId}_${lessonId}`;
}

// Cavab yazildiqca veya secildikce localStorage-a kaydeder
window.saveQuestionDraft = function(userId, lessonId, qId, qType, value) {
    const key = getDraftStorageKey(userId, lessonId);
    let draft = {};
    try {
        draft = JSON.parse(localStorage.getItem(key) || "{}");
    } catch (e) {
        draft = {};
    }

    draft[qId] = { type: qType, value: value };
    localStorage.setItem(key, JSON.stringify(draft));
};

// Sehife yenilendikde taslaqlari geri yukleyir
function restoreQuestionDrafts(userId, lessonId) {
    const key = getDraftStorageKey(userId, lessonId);
    let draft = {};
    try {
        draft = JSON.parse(localStorage.getItem(key) || "{}");
    } catch (e) {
        return;
    }

    Object.entries(draft).forEach(([qId, item]) => {
        if (!item) return;

        if (item.type === "multiple_choice") {
            const radio = document.querySelector(`input[name="q-${qId}"][value="${CSS.escape(item.value)}"]`);
            if (radio) radio.checked = true;
        } else {
            const field = document.getElementById(`q-input-${qId}`);
            if (field) field.value = item.value;
        }
    });
}

// Cavablar ugurla gonderildikde taslagi silir
function clearQuestionDraft(userId, lessonId) {
    localStorage.removeItem(getDraftStorageKey(userId, lessonId));
}

// Dərs daxilində "status" və "current" bölmələri arasında keçid
window.switchLessonView = function(lessonId, viewType) {
    const statusPanel = document.getElementById(`panel-status-${lessonId}`);
    const currentPanel = document.getElementById(`panel-current-${lessonId}`);
    const statusBtn = document.getElementById(`btn-status-${lessonId}`);
    const currentBtn = document.getElementById(`btn-current-${lessonId}`);

    if (!statusPanel || !currentPanel || !statusBtn || !currentBtn) return;

    if (viewType === "current") {
        statusPanel.style.display = "none";
        currentPanel.style.display = "block";
        currentBtn.classList.add("active");
        statusBtn.classList.remove("active");
    } else {
        statusPanel.style.display = "block";
        currentPanel.style.display = "none";
        statusBtn.classList.add("active");
        currentBtn.classList.remove("active");
    }
};

document.addEventListener("DOMContentLoaded", function () {
    createFallingLogos();
    initCodeRain();

    const currentUser = localStorage.getItem("currentUser");
    const userDisplay = document.getElementById("user-display");
    if (currentUser && userDisplay) {
        userDisplay.textContent = currentUser;
    }

    const htmlCode = document.getElementById("html-code");
    const cssCode = document.getElementById("css-code");

    if (htmlCode && cssCode) {
        updatePreview();
        htmlCode.addEventListener("input", updatePreview);
        cssCode.addEventListener("input", updatePreview);
    }

    const loginBtn = document.getElementById("login-btn");
    if (loginBtn) {
        loginBtn.addEventListener("click", async () => {
            const userInput = document.getElementById("username").value.trim();
            const passInput = document.getElementById("password").value.trim();
            const errorMsg = document.getElementById("error-msg");

            if (!userInput || !passInput) {
                if (errorMsg) errorMsg.textContent = "Zəhmət olmasa bütün xanaları doldurun!";
                return;
            }

            if (errorMsg) errorMsg.textContent = "Yoxlanılır...";
            const formattedEmail = `${userInput}@nework.edu`;

            try {
                const { error } = await supabase.auth.signInWithPassword({
                    email: formattedEmail,
                    password: passInput,
                });

                if (error) throw error;

                localStorage.setItem("currentUser", userInput);
                window.location.href = "second.html";

            } catch (error) {
                console.error("Giriş xətası:", error.message);
                if (errorMsg) {
                    errorMsg.textContent = "İstifadəçi adı və ya şifrə yanlışdır!";
                }
            }
        });
    }

    if (document.getElementById("courses-container")) {
        loadUserCourses();
    }
});

function createFallingLogos() {
    const container = document.getElementById("bgShapes");
    if (!container) return;

    const logoFiles = [
        "logos/APlus.svg", "logos/CSharp.svg", "logos/Java.svg", "logos/Python.svg",
        "logos/JS.png", "logos/PHP.svg", "logos/Rust.png", "logos/CPP.png"
    ];

    for (let i = 0; i < 15; i++) {
        const item = document.createElement("div");
        item.className = "falling-logo";
        const randomLogo = logoFiles[Math.floor(Math.random() * logoFiles.length)];
        const img = document.createElement("img");
        img.src = randomLogo;
        img.onerror = () => item.style.display = "none";
        item.appendChild(img);

        item.style.left = `${Math.random() * 95}%`;
        const duration = Math.random() * 8 + 6;
        item.style.animationDuration = `${duration}s`;
        item.style.animationDelay = `${-(Math.random() * duration)}s`;

        container.appendChild(item);
    }
}

window.logout = async function() {
    await supabase.auth.signOut();
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
};

window.openFullscreen = function(iframeId) {
    const iframe = document.getElementById(iframeId);
    if (!iframe) return;

    if (iframe.requestFullscreen) iframe.requestFullscreen();
    else if (iframe.webkitRequestFullscreen) iframe.webkitRequestFullscreen();
};

function updatePreview() {
    const htmlCode = document.getElementById("html-code");
    const cssCode = document.getElementById("css-code");
    const previewFrame = document.getElementById("live-preview");

    if (!htmlCode || !cssCode || !previewFrame) return;

    const previewDoc = previewFrame.contentDocument || previewFrame.contentWindow.document;
    previewDoc.open();
    previewDoc.write(`<!DOCTYPE html><html><head><style>${cssCode.value}</style></head><body>${htmlCode.value}</body></html>`);
    previewDoc.close();
}

function initCodeRain() {
    const canvas = document.getElementById('MATRIXAhThing');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const chars = '01101001 ABCDEF <html> </html> {code}';
    const fontSize = 14;
    let columns = 0;
    let drops = [];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        columns = Math.floor(canvas.width / fontSize);
        drops = Array(columns).fill(1);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    setInterval(() => {
        ctx.fillStyle = 'rgba(11, 2, 2, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ef4444';
        ctx.font = `${fontSize}px monospace`;

        for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);
            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
        }
    }, 40);
}

async function loadUserCourses() {
    const container = document.getElementById("courses-container");
    if (!container) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        window.location.href = "index.html";
        return;
    }

    const { data: lessons } = await supabase.from('istifadeci_kurslariT0T').select('*').eq('istifadeci_id', user.id);
    const { data: questions } = await supabase.from('lesson_questions').select('*');
    const { data: submissions } = await supabase.from('student_submissions').select('*').eq('student_id', user.id);

    container.innerHTML = "";
    if (!lessons || lessons.length === 0) {
        container.innerHTML = "<p style='color: #fca5a5;'>Aktiv dərsiniz yoxdur.</p>";
        return;
    }

    for (let index = 0; index < lessons.length; index++) {
        const lesson = lessons[index];

        if (!lesson.acildi) {
            container.innerHTML += `
                <div class="lesson-row-card" style="opacity: 0.5;">
                    <h3 style="color: #ef4444; font-size: 16px;">${lesson.ders_adi}</h3>
                    <p style="color: #ef4444; margin-top: 6px;">🔒 Bu dərs hələ kilidlidir.</p>
                </div>
            `;
            continue;
        }

        const existingSubmission = submissions?.find(s => s.lesson_id === lesson.id);
        const progressVal = lesson.irerleyis || 0;

        // --- STATUS PANELİ ---
        let submissionInfoHTML = `<p style="font-size: 13px; color: #94a3b8;">Bu dərs üzrə hələ cavab göndərilməyib.</p>`;
        if (existingSubmission) {
            const statusColor = existingSubmission.status === 'Təsdiqləndi' ? '#86efac' : '#fde047';
            submissionInfoHTML = `
                <div style="margin-top: 12px; padding: 12px; background: rgba(0,0,0,0.35); border-radius: 6px; border: 1px solid rgba(255,255,255,0.1);">
                    <p style="color: #86efac; font-weight: 600; font-size: 14px; margin-bottom: 5px;">Cavablar göndərilib</p>
                    <p style="font-size: 13px; color: #fca5a5;">Status: <span style="color: ${statusColor};">${existingSubmission.status}</span></p>
                    <p style="font-size: 13px; color: #fca5a5; margin-top: 3px;">Bal: <b>${existingSubmission.score || 0} / 100</b></p>
                </div>
            `;
        }

        const statusPanelHTML = `
            <div id="panel-status-${lesson.id}" class="panel-box">
                <h4 style="font-size: 15px; color: #ef4444; margin-bottom: 10px;">Dərs Statusu və İrəliləyiş</h4>
                <p style="font-size: 14px; color: #cbd5e1; margin: 8px 0;">Tamamlanma: <b>%${progressVal}</b></p>
                <div style="width: 100%; background: rgba(255,255,255,0.1); height: 8px; border-radius: 4px; overflow: hidden; margin-bottom: 12px;">
                    <div style="width: ${progressVal}%; background: #ef4444; height: 100%;"></div>
                </div>
                ${submissionInfoHTML}
            </div>
        `;

        // --- CURRENT (TEST / İMTAHAN) PANELİ ---
        const allLessonQuestions = questions?.filter(q =>
            q.ders_adi && lesson.ders_adi &&
            q.ders_adi.trim().toLowerCase() === lesson.ders_adi.trim().toLowerCase()
        ) || [];

        let assignedLessonQuestions = [];

        if (allLessonQuestions.length > 0) {
            if (lesson.assigned_questions && Array.isArray(lesson.assigned_questions) && lesson.assigned_questions.length > 0) {
                assignedLessonQuestions = lesson.assigned_questions
                    .map(qId => allLessonQuestions.find(q => q.id === qId))
                    .filter(Boolean);
            } else {
                const shuffled = [...allLessonQuestions].sort(() => 0.5 - Math.random());
                assignedLessonQuestions = shuffled.slice(0, 10);
                const selectedIds = assignedLessonQuestions.map(q => q.id);

                await supabase
                    .from('istifadeci_kurslariT0T')
                    .update({ assigned_questions: selectedIds })
                    .eq('id', lesson.id);
            }
        }

        let currentBodyHTML = "";

        if (existingSubmission) {
            const statusColor = existingSubmission.status === 'Təsdiqləndi' ? '#86efac' : '#fde047';
            currentBodyHTML = `
                <div style="padding: 12px; background: rgba(0,0,0,0.35); border-radius: 6px; border: 1px solid rgba(255,255,255,0.1);">
                    <p style="color: #86efac; font-weight: 600; font-size: 14px; margin-bottom: 5px;">Bu dərsin test cavabları artıq göndərilib</p>
                    <p style="font-size: 13px; color: #fca5a5;">Status: <span style="color: ${statusColor};">${existingSubmission.status}</span></p>
                    <p style="font-size: 13px; color: #fca5a5; margin-top: 3px;">Bal: <b>${existingSubmission.score || 0} / 100</b></p>
                </div>
            `;
        } else if (assignedLessonQuestions.length > 0) {
            let formHTML = `<div style="display: flex; flex-direction: column; gap: 12px;">`;

            assignedLessonQuestions.forEach((q, qIdx) => {
                let inputWidget = "";
                if (q.question_type === 'multiple_choice' && q.options) {
                    let optionsArray = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
                    inputWidget = `<div style="margin-top: 6px;">`;
                    optionsArray.forEach(opt => {
                        const safeOpt = String(opt).replace(/"/g, '&quot;');
                        inputWidget += `
                            <label class="radio-label">
                                <input type="radio" name="q-${q.id}" value="${safeOpt}" onchange="saveQuestionDraft('${user.id}', ${lesson.id}, ${q.id}, 'multiple_choice', this.value)"> ${opt}
                            </label>`;
                    });
                    inputWidget += `</div>`;
                } else if (q.question_type === 'code') {
                    inputWidget = `<textarea id="q-input-${q.id}" data-qid="${q.id}" placeholder="Kodunuzu bura yazın..." style="height: 85px; font-family: monospace;" oninput="saveQuestionDraft('${user.id}', ${lesson.id}, ${q.id}, 'code', this.value)"></textarea>`;
                } else {
                    inputWidget = `<input type="text" id="q-input-${q.id}" data-qid="${q.id}" placeholder="Cavabınızı yazın..." oninput="saveQuestionDraft('${user.id}', ${lesson.id}, ${q.id}, 'text', this.value)">`;
                }

                formHTML += `
                    <div class="question-item" data-qtype="${q.question_type}" data-qid="${q.id}" data-qtext="${q.question_text}">
                        <p style="font-weight: 600; font-size: 13px; color: #fca5a5;">${qIdx + 1}. ${q.question_text}</p>
                        ${inputWidget}
                    </div>
                `;
            });

            formHTML += `
                <button class="btn-primary" style="width: 100%; margin-top: 5px;" onclick="submitAllAnswers(${lesson.id}, this)">Cavabları Göndər</button>
                <p id="msg-${lesson.id}" style="font-size: 12px; text-align: center; margin-top: 5px;"></p>
            </div>`;
            currentBodyHTML = formHTML;
        } else {
            currentBodyHTML = `<p style="font-size: 13px; color: #94a3b8;">Bu dərs üçün sual yoxdur.</p>`;
        }

        const currentPanelHTML = `
            <div id="panel-current-${lesson.id}" class="panel-box" style="display: none;">
                <h4 style="font-size: 15px; color: #ef4444; margin-bottom: 12px;">İmtahan (${assignedLessonQuestions.length} Sual)</h4>
                ${currentBodyHTML}
            </div>
        `;

        container.innerHTML += `
            <div class="lesson-row-card" data-lesson-id="${lesson.id}">
                <div class="lesson-header-bar">
                    <h3 style="color: #ef4444; font-size: 17px; margin: 0;">${lesson.ders_adi}</h3>
                    <div class="mode-switch-group">
                        <button id="btn-status-${lesson.id}" class="mode-btn active" onclick="switchLessonView(${lesson.id}, 'status')">Status</button>
                        <button id="btn-current-${lesson.id}" class="mode-btn" onclick="switchLessonView(${lesson.id}, 'current')">İmtahan</button>
                    </div>
                </div>
                ${statusPanelHTML}
                ${currentPanelHTML}
            </div>
        `;

        if (!existingSubmission && assignedLessonQuestions.length > 0) {
            restoreQuestionDrafts(user.id, lesson.id);
        }
    }
}

// Bütün cavabları toplayıb tək paket halında göndərmək
window.submitAllAnswers = async function(lessonId, btnElement) {
    const cardEl = btnElement.closest('.lesson-row-card');
    const questionBoxes = cardEl.querySelectorAll('.question-item');
    const msgEl = cardEl.querySelector(`#msg-${lessonId}`);

    let combinedAnswers = "";
    let allAnswered = true;

    questionBoxes.forEach((box, index) => {
        const qText = box.getAttribute('data-qtext');
        const qType = box.getAttribute('data-qtype');
        const qId = box.getAttribute('data-qid');

        let ans = "";
        if (qType === 'multiple_choice') {
            const selectedOpt = box.querySelector(`input[name="q-${qId}"]:checked`);
            if (selectedOpt) ans = selectedOpt.value;
        } else {
            const inputField = box.querySelector(`#q-input-${qId}`);
            if (inputField) ans = inputField.value.trim();
        }

        if (!ans) {
            allAnswered = false;
        }

        combinedAnswers += `Sual ${index + 1}: ${qText}\nCavab: ${ans}\n-----------------------------------\n`;
    });

    if (!allAnswered) {
        msgEl.style.color = "#fca5a5";
        msgEl.textContent = "Zəhmət olmasa bütün sualları cavablandırın!";
        return;
    }

    if (!confirm("Bütün cavabları göndərməyə əminsiniz? Göndərdikdən sonra dəyişdirə bilməyəcəksiniz.")) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    msgEl.style.color = "#fff";
    msgEl.textContent = "Göndərilir...";
    btnElement.disabled = true;

    const { error } = await supabase.from('student_submissions').insert([
        { student_id: user.id, lesson_id: lessonId, user_answer: combinedAnswers, status: 'Gözləmədə' }
    ]);

    if (error) {
        msgEl.style.color = "#ef4444";
        msgEl.textContent = "Xəta: " + error.message;
        btnElement.disabled = false;
        return;
    }

    clearQuestionDraft(user.id, lessonId);
    msgEl.style.color = "#86efac";
    msgEl.textContent = "Cavablarınız uğurla göndərildi!";
    setTimeout(() => loadUserCourses(), 1500);
};
