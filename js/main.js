let currentIndex = 0;
let userAnswers = {};
let isPassageSubmitted = {};

function initApp() {
    part6Data.forEach((_, idx) => isPassageSubmitted[idx] = false);
    loadPassage(currentIndex);
}

function loadPassage(index) {
    currentIndex = index;
    const passage = part6Data[index];
    document.getElementById('passage-counter').innerText = `${index + 1} / ${part6Data.length}`;
    document.getElementById('passage-type').innerText = passage.type;

    renderPassageText(passage);
    updateNavButtons();
}

function renderPassageText(passage) {
    const submitted = isPassageSubmitted[currentIndex];
    let processedText = passage.rawText;

    processedText = processedText.replace(/\{(\d+)\}/g, (match, blankId) => {
        const answer = userAnswers[blankId];
        const qData = passage.questions[blankId];

        if (submitted) {
            const isCorrect = answer === qData.correctAnswer;
            if (isCorrect) {
                return `<span class="inline-block mx-1 px-3 py-1 font-semibold text-green-800 bg-green-100 border-2 border-green-500 rounded-lg max-w-[90%] truncate align-middle shadow-sm cursor-default">${answer}</span>`;
            } else {
                return `<span class="inline-flex flex-wrap items-center gap-1.5 mx-1 align-middle max-w-[95%]">
                            <span class="px-3 py-1 font-semibold text-red-800 bg-red-100 border-2 border-red-500 rounded-lg truncate line-through cursor-default shrink">${answer || 'Chưa điền'}</span>
                            <span class="px-2 py-1 bg-green-100 border-2 border-green-500 text-green-800 font-bold rounded-lg text-sm shadow-sm cursor-default shrink-0">✓ ${qData.correctAnswer}</span>
                        </span>`;
            }
        }

        const btnText = answer ? answer : `[ Câu ${blankId} ]`;
        const isAnsweredClass = answer ? 'bg-blue-50 border-blue-300 text-blue-700 shadow-sm' : 'bg-gray-100 border-dashed border-gray-400 text-gray-500 hover:bg-gray-200';

        return `<button onclick="openModal(${blankId})" class="inline-block mx-1 px-3 py-1 font-semibold text-base md:text-lg border-2 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-blue-400 ${isAnsweredClass} align-baseline max-w-[90%] truncate align-middle">${btnText}</button>`;
    });

    document.getElementById('passage-content').innerHTML = processedText;

    const feedbackSection = document.getElementById('feedback-section');
    if (submitted) {
        renderFeedback(passage);
        feedbackSection.classList.remove('hidden');
    } else {
        feedbackSection.classList.add('hidden');
    }
}

// ---- XỬ LÝ MODAL CHỌN ĐÁP ÁN ----
function openModal(blankId) {
    if (isPassageSubmitted[currentIndex]) return;
    document.getElementById('modal-title').innerText = `Chọn đáp án cho câu (${blankId})`;
    const optionsContainer = document.getElementById('modal-options');
    optionsContainer.innerHTML = '';

    const labels = ['A', 'B', 'C', 'D'];
    const currentSelected = userAnswers[blankId];
    const passage = part6Data[currentIndex];

    passage.questions[blankId].options.forEach((option, index) => {
        const isSelected = option === currentSelected;
        const activeClass = isSelected ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : 'border-gray-200 hover:bg-gray-50';

        const btn = document.createElement('button');
        btn.className = `w-full text-left p-4 border-2 rounded-xl transition-all flex items-start gap-3 ${activeClass}`;
        btn.onclick = () => {
            userAnswers[blankId] = option;
            closeModal();
            renderPassageText(part6Data[currentIndex]);
            updateNavButtons();
        };

        btn.innerHTML = `
                    <span class="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded bg-gray-200 text-gray-700 font-bold text-sm mt-0.5">${labels[index]}</span>
                    <span class="font-medium text-gray-800 text-base leading-snug">${option}</span>
                `;
        optionsContainer.appendChild(btn);
    });
    document.getElementById('option-modal').classList.remove('hidden');
}

function closeModal() { document.getElementById('option-modal').classList.add('hidden'); }

function checkCurrentPassage() {
    isPassageSubmitted[currentIndex] = true;
    renderPassageText(part6Data[currentIndex]);
    updateNavButtons();
    setTimeout(() => {
        document.getElementById('feedback-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

function renderFeedback(passage) {
    document.getElementById('full-translation').innerText = passage.fullTranslation;
    const explContainer = document.getElementById('explanations-container');
    explContainer.innerHTML = '';

    Object.keys(passage.questions).forEach(blankId => {
        const qData = passage.questions[blankId];
        const userAnswer = userAnswers[blankId];
        const isCorrect = userAnswer === qData.correctAnswer;

        const explBox = document.createElement('div');
        explBox.className = `p-5 rounded-xl border-l-4 ${isCorrect ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`;
        explBox.innerHTML = `
                    <div class="flex items-center gap-2 mb-2">
                        <span class="font-bold text-lg ${isCorrect ? 'text-green-700' : 'text-red-700'}">Chỗ trống (${blankId}):</span>
                        <span class="${isCorrect ? 'text-green-600' : 'text-red-600'} font-medium">${isCorrect ? 'Chính xác!' : 'Chưa chính xác'}</span>
                    </div>
                    <p class="text-gray-800 mb-2"><strong>Đáp án đúng:</strong> <span class="text-green-700 font-semibold">${qData.correctAnswer}</span></p>
                    <p class="text-gray-600 italic">" ${qData.explanation} "</p>
                `;
        explContainer.appendChild(explBox);
    });
}

function changePassage(step) {
    const newIndex = currentIndex + step;
    if (newIndex >= 0 && newIndex < part6Data.length) {
        loadPassage(newIndex);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function updateNavButtons() {
    document.getElementById('btn-prev').disabled = currentIndex === 0;
    document.getElementById('btn-next').disabled = currentIndex === part6Data.length - 1;

    const checkBtn = document.getElementById('btn-check');
    const passage = part6Data[currentIndex];
    const questionsIds = Object.keys(passage.questions);
    const answeredCount = questionsIds.filter(id => userAnswers[id]).length;
    const totalQuestions = questionsIds.length;

    if (isPassageSubmitted[currentIndex]) {
        checkBtn.disabled = true;
        checkBtn.innerText = "Đã nộp bài";
        checkBtn.className = "flex-1 py-3 bg-green-500 text-white font-bold rounded-xl cursor-default shadow-md";
    } else if (answeredCount === totalQuestions) {
        checkBtn.disabled = false;
        checkBtn.innerText = "Nộp bài & Xem giải thích";
        checkBtn.className = "flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg cursor-pointer transform hover:-translate-y-0.5 transition-all";
    } else {
        checkBtn.disabled = true;
        checkBtn.innerText = `Đang điền (${answeredCount}/${totalQuestions})`;
        checkBtn.className = "flex-1 py-3 bg-gray-300 text-gray-500 font-bold rounded-xl transition-all cursor-not-allowed";
    }
}

// ---- TÍNH NĂNG MỚI: RESET & MAP ----

function resetCurrentPassage() {
    if (!confirm("Bạn có chắc chắn muốn xóa đáp án và làm lại đoạn này?")) return;

    // Xóa đáp án của đoạn hiện tại
    const passage = part6Data[currentIndex];
    Object.keys(passage.questions).forEach(qId => { userAnswers[qId] = null; });

    // Chuyển state về chưa nộp bài
    isPassageSubmitted[currentIndex] = false;

    // Render lại
    loadPassage(currentIndex);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetAllPassages() {
    if (!confirm("Cảnh báo: Toàn bộ quá trình làm bài sẽ bị xóa. Bạn có chắc muốn làm lại từ đầu?")) return;

    userAnswers = {};
    part6Data.forEach((_, idx) => isPassageSubmitted[idx] = false);

    closeNavMap();
    loadPassage(0); // Quay về đoạn 1
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openNavMap() {
    const grid = document.getElementById('nav-map-grid');
    grid.innerHTML = '';

    part6Data.forEach((passage, idx) => {
        const isCurrent = idx === currentIndex;
        const isSub = isPassageSubmitted[idx];

        // Trạng thái màu sắc của nút trong grid
        let btnClass = "border-2 font-bold rounded-xl h-12 flex items-center justify-center transition-all ";
        if (isCurrent) {
            btnClass += "border-blue-600 bg-blue-600 text-white shadow-md ring-2 ring-blue-200 ring-offset-1";
        } else if (isSub) {
            btnClass += "border-green-500 bg-green-50 text-green-700 hover:bg-green-100";
        } else {
            btnClass += "border-gray-200 bg-white text-gray-600 hover:border-gray-400";
        }

        const btn = document.createElement('button');
        btn.className = btnClass;
        btn.innerText = idx + 1;
        btn.onclick = () => {
            closeNavMap();
            loadPassage(idx);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        grid.appendChild(btn);
    });

    document.getElementById('nav-map-modal').classList.remove('hidden');
}

function closeNavMap() { document.getElementById('nav-map-modal').classList.add('hidden'); }

// Khởi động
window.onload = initApp;
