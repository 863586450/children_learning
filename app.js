// 全局状态
let currentMode = null;
let currentQuestion = null;
let correctCount = 0;
let wrongCount = 0;
let history = [];
let wrongQuestions = [];
let timer = null;
let seconds = 0;
let isReviewMode = false;
let totalQuestions = 10; // 默认题目数量
let completedQuestions = 0; // 已完成题目数
let selectedModeFromModal = null; // 从弹窗选择的模式

// 从localStorage加载数据
function loadFromStorage() {
    const saved = localStorage.getItem('mathKidsData');
    if (saved) {
        const data = JSON.parse(saved);
        history = data.history || [];
        wrongQuestions = data.wrongQuestions || [];
    }
}

// 保存到localStorage
function saveToStorage() {
    localStorage.setItem('mathKidsData', JSON.stringify({
        history,
        wrongQuestions
    }));
}

// 生成随机数
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 页面切换
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
}

// 返回首页
function goHome() {
    stopTimer();
    completedQuestions = 0;
    showPage('home-page');
}

// 开始练习
function startPractice(mode) {
    if (mode === 'make-ten') {
        showPage('tutorial-page');
        return;
    }
    if (mode === 'break-ten') {
        showPage('break-tutorial-page');
        return;
    }
    // 保存选择的模式
    selectedModeFromModal = mode;
    // 显示选择题目数量弹窗
    document.getElementById('question-count-modal').classList.add('show');
}

// 选择题目数量
function selectQuestionCount(count) {
    totalQuestions = count;
    closeModal('question-count-modal');

    currentMode = selectedModeFromModal;
    correctCount = 0;
    wrongCount = 0;
    seconds = 0;
    isReviewMode = false;
    completedQuestions = 0;

    updateStats();
    updateProgress();
    startTimer();

    const titles = {
        'decomposition': '🌳 数字分解',
        'composition': '🔗 数字合并',
        'within10-add': '➕ 十以内加法',
        'within10-sub': '➖ 十以内减法',
        'within10-mixed': '🔀 十以内加减混合',
        'within20-add': '➕ 二十以内加法',
        'within20-sub': '➖ 二十以内减法',
        'within20-mixed': '🔀 二十以内加减混合',
        'make-ten': '💡 凑十法',
        'break-ten': '🔨 破十法'
    };

    document.getElementById('practice-title').textContent = titles[currentMode] || '练习';
    showPage('practice-page');
    generateQuestion();
}

// 开始凑十法练习
function startMakeTenPractice() {
    selectedModeFromModal = 'make-ten';
    // 显示选择题目数量弹窗
    document.getElementById('question-count-modal').classList.add('show');
}

// 开始破十法练习
function startBreakTenPractice() {
    selectedModeFromModal = 'break-ten';
    // 显示选择题目数量弹窗
    document.getElementById('question-count-modal').classList.add('show');
}

// 生成题目
function generateQuestion() {
    hideFeedback();
    updateProgress();

    switch (currentMode) {
        case 'decomposition':
            generateDecomposition();
            break;
        case 'composition':
            generateComposition();
            break;
        case 'within10-add':
            generateWithin10Add();
            break;
        case 'within10-sub':
            generateWithin10Sub();
            break;
        case 'within10-mixed':
            generateWithin10Mixed();
            break;
        case 'within20-add':
            generateWithin20Add();
            break;
        case 'within20-sub':
            generateWithin20Sub();
            break;
        case 'within20-mixed':
            generateWithin20Mixed();
            break;
        case 'make-ten':
            generateMakeTen();
            break;
        case 'break-ten':
            generateBreakTen();
            break;
    }
}

// 重新生成题目
function regenerateQuestion() {
    isReviewMode = false;
    generateQuestion();
}

// 数字分解
function generateDecomposition() {
    const total = randomInt(3, 10);
    const known = randomInt(1, total - 1);
    const answer = total - known;

    currentQuestion = {
        type: 'decomposition',
        total,
        known,
        answer,
        question: `${total} 可以分解成 ${known} 和 ?`
    };

    document.getElementById('instruction-box').textContent = '把数字分解，看看8可以分成几和几？';

    const html = `
        <div class="tree-container">
            <div class="tree-row">
                <div class="tree-node result">${total}</div>
            </div>
            <div class="tree-row">
                <div class="tree-branch"></div>
            </div>
            <div class="tree-row">
                <div class="tree-node">${known}</div>
                <div class="tree-node input">?</div>
            </div>
        </div>
    `;

    document.getElementById('question-area').innerHTML = html;
    generateAnswerButtons(10, answer);
}

// 数字合并
function generateComposition() {
    const num1 = randomInt(1, 5);
    const num2 = randomInt(1, 5);
    const answer = num1 + num2;

    currentQuestion = {
        type: 'composition',
        num1,
        num2,
        answer,
        question: `${num1} 和 ${num2} 合起来是多少？`
    };

    document.getElementById('instruction-box').textContent = '两个数合起来，看看等于多少？';

    const html = `
        <div class="tree-container">
            <div class="tree-row">
                <div class="tree-node input">?</div>
            </div>
            <div class="tree-row">
                <div class="tree-branch"></div>
            </div>
            <div class="tree-row">
                <div class="tree-node">${num1}</div>
                <div class="tree-node">${num2}</div>
            </div>
        </div>
    `;

    document.getElementById('question-area').innerHTML = html;
    generateAnswerButtons(10, answer);
}

// 十以内加法
function generateWithin10Add() {
    const num1 = randomInt(0, 10);
    const num2 = randomInt(0, 10 - num1);
    const answer = num1 + num2;

    currentQuestion = {
        type: 'addition',
        num1,
        num2,
        answer,
        question: `${num1} + ${num2} = ?`
    };

    document.getElementById('instruction-box').textContent = '十以内的加法，算出答案！';
    document.getElementById('question-area').innerHTML = `
        <div class="expression">
            <span class="number">${num1}</span>
            <span class="operator">+</span>
            <span class="number">${num2}</span>
            <span class="equals">=</span>
            <span class="answer-box">?</span>
        </div>
    `;

    generateAnswerButtons(10, currentQuestion.answer);
}

// 十以内减法
function generateWithin10Sub() {
    const num1 = randomInt(1, 10);
    const num2 = randomInt(0, num1);
    const answer = num1 - num2;

    currentQuestion = {
        type: 'subtraction',
        num1,
        num2,
        answer,
        question: `${num1} - ${num2} = ?`
    };

    document.getElementById('instruction-box').textContent = '十以内的减法，算出答案！';
    document.getElementById('question-area').innerHTML = `
        <div class="expression">
            <span class="number">${num1}</span>
            <span class="operator">-</span>
            <span class="number">${num2}</span>
            <span class="equals">=</span>
            <span class="answer-box">?</span>
        </div>
    `;

    generateAnswerButtons(10, currentQuestion.answer);
}

// 十以内加减混合
function generateWithin10Mixed() {
    const isAddition = Math.random() > 0.5;

    if (isAddition) {
        const num1 = randomInt(0, 10);
        const num2 = randomInt(0, 10 - num1);
        const answer = num1 + num2;

        currentQuestion = {
            type: 'addition',
            num1,
            num2,
            answer,
            question: `${num1} + ${num2} = ?`
        };

        document.getElementById('instruction-box').textContent = '十以内的加法，算出答案！';
        document.getElementById('question-area').innerHTML = `
            <div class="expression">
                <span class="number">${num1}</span>
                <span class="operator">+</span>
                <span class="number">${num2}</span>
                <span class="equals">=</span>
                <span class="answer-box">?</span>
            </div>
        `;
    } else {
        const num1 = randomInt(1, 10);
        const num2 = randomInt(0, num1);
        const answer = num1 - num2;

        currentQuestion = {
            type: 'subtraction',
            num1,
            num2,
            answer,
            question: `${num1} - ${num2} = ?`
        };

        document.getElementById('instruction-box').textContent = '十以内的减法，算出答案！';
        document.getElementById('question-area').innerHTML = `
            <div class="expression">
                <span class="number">${num1}</span>
                <span class="operator">-</span>
                <span class="number">${num2}</span>
                <span class="equals">=</span>
                <span class="answer-box">?</span>
            </div>
        `;
    }

    generateAnswerButtons(10, currentQuestion.answer);
}

// 二十以内加法
function generateWithin20Add() {
    // 确保结果在10-20之间
    const answer = randomInt(10, 20);
    const num1 = randomInt(Math.max(1, answer - 9), 9);
    const num2 = answer - num1;

    // 计算凑十法的分解
    const toMakeTen = 10 - num1;
    const remaining = num2 - toMakeTen;

    currentQuestion = {
        type: 'addition_within20',
        num1,
        num2,
        answer,
        question: `${num1} + ${num2} = ?`,
        hint: generateMakeTenHint(num1, num2, true)
    };

    document.getElementById('instruction-box').textContent = '二十以内的加法，试试凑十法！';
    document.getElementById('question-area').innerHTML = `
        <div class="method-diagram">
            <div class="expression">
                <span class="number">${num1}</span>
                <span class="operator">+</span>
                <span class="number">${num2}</span>
                <span class="equals">=</span>
                <span class="answer-box">?</span>
            </div>
            <button class="hint-toggle-btn" onclick="toggleHint('within20-add-hint')">
                💡 查看提示
            </button>
            <div class="method-explanation" id="within20-add-hint" style="display: none;">
                <p>💡 凑十法：把 <strong>${num2}</strong> 拆成 <strong>${toMakeTen}</strong> 和 <strong>${remaining}</strong></p>
                <p>① ${num1} + ${toMakeTen} = <strong>10</strong></p>
                <p>② 10 + ${remaining} = <strong class="answer-highlight">?</strong></p>
            </div>
        </div>
    `;

    generateAnswerButtons(20, currentQuestion.answer);
}

// 二十以内减法
function generateWithin20Sub() {
    // 15-8=7 类型，十几减个位
    const num1 = randomInt(11, 18);
    const num2 = randomInt(num1 - 10, 9);
    const answer = num1 - num2;

    // 计算破十法的分解
    const ones = num1 - 10;
    const temp = 10 - num2;

    currentQuestion = {
        type: 'subtraction_within20',
        num1,
        num2,
        answer,
        question: `${num1} - ${num2} = ?`,
        hint: generateBreakTenHint(num1, num2)
    };

    document.getElementById('instruction-box').textContent = '二十以内的减法，试试破十法！';
    document.getElementById('question-area').innerHTML = `
        <div class="method-diagram">
            <div class="expression">
                <span class="number">${num1}</span>
                <span class="operator">-</span>
                <span class="number">${num2}</span>
                <span class="equals">=</span>
                <span class="answer-box">?</span>
            </div>
            <button class="hint-toggle-btn" onclick="toggleHint('within20-sub-hint')">
                💡 查看提示
            </button>
            <div class="method-explanation" id="within20-sub-hint" style="display: none;">
                <p>💡 破十法：把 <strong>${num1}</strong> 拆成 <strong>${ones}</strong> 和 <strong>10</strong></p>
                <p>① 10 - ${num2} = <strong>${temp}</strong></p>
                <p>② ${temp} + ${ones} = <strong class="answer-highlight">?</strong></p>
            </div>
        </div>
    `;

    generateAnswerButtons(20, currentQuestion.answer);
}

// 二十以内加减混合
function generateWithin20Mixed() {
    const isAddition = Math.random() > 0.5;

    if (isAddition) {
        // 确保结果在10-20之间
        const answer = randomInt(10, 20);
        const num1 = randomInt(Math.max(1, answer - 9), 9);
        const num2 = answer - num1;

        currentQuestion = {
            type: 'addition_within20',
            num1,
            num2,
            answer,
            question: `${num1} + ${num2} = ?`,
            hint: generateMakeTenHint(num1, num2, true)
        };

        document.getElementById('instruction-box').textContent = '二十以内的加法，试试凑十法！';
        document.getElementById('question-area').innerHTML = `
            <div class="expression">
                <span class="number">${num1}</span>
                <span class="operator">+</span>
                <span class="number">${num2}</span>
                <span class="equals">=</span>
                <span class="answer-box">?</span>
            </div>
        `;
    } else {
        // 15-8=7 类型，十几减个位
        const num1 = randomInt(11, 18);
        const num2 = randomInt(num1 - 10, 9);
        const answer = num1 - num2;

        currentQuestion = {
            type: 'subtraction_within20',
            num1,
            num2,
            answer,
            question: `${num1} - ${num2} = ?`,
            hint: generateBreakTenHint(num1, num2)
        };

        document.getElementById('instruction-box').textContent = '二十以内的减法，试试破十法！';
        document.getElementById('question-area').innerHTML = `
            <div class="expression">
                <span class="number">${num1}</span>
                <span class="operator">-</span>
                <span class="number">${num2}</span>
                <span class="equals">=</span>
                <span class="answer-box">?</span>
            </div>
        `;
    }

    generateAnswerButtons(20, currentQuestion.answer);
}

// 凑十法练习（只生成加法）
function generateMakeTen() {
    // 凑十法加法
    const answer = randomInt(11, 18);
    const num1 = randomInt(Math.max(6, answer - 9), 9);
    const num2 = answer - num1;

    // 计算分解
    const toMakeTen = 10 - num1;
    const remaining = num2 - toMakeTen;

    currentQuestion = {
        type: 'make_ten_addition',
        num1,
        num2,
        toMakeTen,
        remaining,
        answer,
        question: `${num1} + ${num2} = ?`,
        hint: generateMakeTenHint(num1, num2, true)
    };

    document.getElementById('instruction-box').textContent = '用凑十法计算：先把一个数拆开，凑成十，再加上剩下的！';

    const diagram = `
        <div class="method-diagram">
            <!-- 主算式 -->
            <div class="main-expression">
                <span class="expr-num">${num1}</span>
                <span class="expr-op">+</span>
                <span class="expr-num">${num2}</span>
                <span class="expr-equals">=</span>
                <span class="answer-box-inline">?</span>
            </div>

            <!-- 查看提示按钮 -->
            <button class="hint-toggle-btn" onclick="toggleHint('make-ten-hint')">
                💡 查看提示
            </button>

            <!-- 提示说明（默认隐藏） -->
            <div class="method-explanation" id="make-ten-hint" style="display: none;">
                <p>💡 把 <strong>${num2}</strong> 拆成 <strong>${toMakeTen}</strong> 和 <strong>${remaining}</strong></p>
                <p>① ${num1} + ${toMakeTen} = <strong>10</strong></p>
                <p>② 10 + ${remaining} = <strong class="answer-highlight">?</strong></p>
            </div>
        </div>
    `;

    document.getElementById('question-area').innerHTML = diagram;

    generateAnswerButtons(20, currentQuestion.answer);
}

// 破十法练习（只生成减法）
function generateBreakTen() {
    // 破十法减法
    const num1 = randomInt(11, 18);
    const num2 = randomInt(num1 - 9, 9);
    const answer = num1 - num2;

    // 分解
    const ones = num1 - 10;
    const temp = 10 - num2;

    currentQuestion = {
        type: 'break_ten_subtraction',
        num1,
        num2,
        ones,
        temp,
        answer,
        question: `${num1} - ${num2} = ?`,
        hint: generateBreakTenHint(num1, num2)
    };

    document.getElementById('instruction-box').textContent = '用破十法计算：把十几拆成十和几，先用十减，再加回剩下的！';

    const diagram = `
        <div class="method-diagram">
            <!-- 主算式 -->
            <div class="main-expression">
                <span class="expr-num">${num1}</span>
                <span class="expr-op">-</span>
                <span class="expr-num">${num2}</span>
                <span class="expr-equals">=</span>
                <span class="answer-box-inline">?</span>
            </div>

            <!-- 查看提示按钮 -->
            <button class="hint-toggle-btn" onclick="toggleHint('break-ten-hint')">
                💡 查看提示
            </button>

            <!-- 提示说明（默认隐藏） -->
            <div class="method-explanation" id="break-ten-hint" style="display: none;">
                <p>💡 把 <strong>${num1}</strong> 拆成 <strong>${ones}</strong> 和 <strong>10</strong></p>
                <p>① 10 - ${num2} = <strong>${temp}</strong></p>
                <p>② ${temp} + ${ones} = <strong class="answer-highlight">?</strong></p>
            </div>
        </div>
    `;

    document.getElementById('question-area').innerHTML = diagram;

    generateAnswerButtons(20, currentQuestion.answer);
}

// 生成凑十法提示
function generateMakeTenHint(num1, num2, isAddition) {
    // 找到能凑成10的数
    const toMakeTen = 10 - num1;
    const remaining = num2 - toMakeTen;

    if (remaining < 0) {
        // 换个方式，拆num1
        const newToMakeTen = 10 - num2;
        const newRemaining = num1 - newToMakeTen;
        return `把 ${num1} 拆成 ${newToMakeTen} 和 ${newRemaining}\n${num2} + ${newToMakeTen} = 10 （凑成十）\n10 + ${newRemaining} = ${num2 + newToMakeTen + newRemaining}`;
    }

    return `把 ${num2} 拆成 ${toMakeTen} 和 ${remaining}\n${num1} + ${toMakeTen} = 10 （凑成十）\n10 + ${remaining} = ${num1 + toMakeTen + remaining}`;
}

// 生成破十法提示
function generateBreakTenHint(num1, num2) {
    const tens = Math.floor(num1 / 10) * 10;
    const ones = num1 % 10;
    const temp = tens - num2;
    const result = temp + ones;

    return `把 ${num1} 拆成 ${tens} 和 ${ones}\n${tens} - ${num2} = ${temp} （破了十）\n${temp} + ${ones} = ${result}`;
}

// 生成答案按钮
function generateAnswerButtons(max, correctAnswer) {
    const container = document.getElementById('answer-buttons');
    container.innerHTML = '';

    // 生成所有选项（升序排列）
    for (let i = 0; i <= max; i++) {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.textContent = i;
        btn.onclick = () => checkAnswer(i);
        container.appendChild(btn);
    }
}

// 检查答案
function checkAnswer(userAnswer) {
    const isCorrect = userAnswer === currentQuestion.answer;
    const feedbackEl = document.getElementById('feedback');

    // 记录
    const record = {
        question: currentQuestion.question,
        userAnswer,
        correctAnswer: currentQuestion.answer,
        isCorrect,
        time: formatTime(seconds),
        timestamp: new Date().toLocaleString()
    };

    if (isCorrect) {
        correctCount++;
        completedQuestions++;
        feedbackEl.className = 'feedback correct show';
        feedbackEl.textContent = '🎉 太棒了！回答正确！';

        if (!isReviewMode) {
            history.push(record);
            saveToStorage();
        }

        updateStats();
        updateProgress();

        // 检查是否完成所有题目
        if (completedQuestions >= totalQuestions) {
            setTimeout(() => {
                showResult();
            }, 600);
        } else {
            // 0.6秒后下一题
            setTimeout(() => {
                generateQuestion();
            }, 600);
        }
    } else {
        wrongCount++;
        completedQuestions++;
        feedbackEl.className = 'feedback wrong show';

        // 如果有提示信息，显示提示
        if (currentQuestion.hint) {
            feedbackEl.textContent = `❌ 不对哦，再想想！\n\n💡 提示：\n${currentQuestion.hint}`;
        } else {
            feedbackEl.textContent = `❌ 不对哦，正确答案是 ${currentQuestion.answer}，再试一次吧！`;
        }

        if (!isReviewMode) {
            history.push(record);
            wrongQuestions.push({...record, hint: currentQuestion.hint});
            saveToStorage();
        }

        updateStats();
        updateProgress();

        // 检查是否完成所有题目
        if (completedQuestions >= totalQuestions) {
            setTimeout(() => {
                showResult();
            }, 1500);
        }
    }
}

// 更新统计
function updateStats() {
    document.getElementById('correct-count').textContent = correctCount;
    document.getElementById('wrong-count').textContent = wrongCount;
}

// 更新进度
function updateProgress() {
    const progress = Math.min(completedQuestions + 1, totalQuestions);
    document.getElementById('progress-display').textContent = `${progress}/${totalQuestions}`;
}

// 计时器
function startTimer() {
    stopTimer();
    seconds = 0;
    updateTimerDisplay();
    timer = setInterval(() => {
        seconds++;
        updateTimerDisplay();
    }, 1000);
}

function stopTimer() {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
}

function updateTimerDisplay() {
    document.getElementById('timer').textContent = formatTime(seconds);
}

function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// 隐藏反馈
function hideFeedback() {
    const feedbackEl = document.getElementById('feedback');
    feedbackEl.className = 'feedback';
}

// 重新开始
function restartPractice() {
    if (confirm('确定要重新开始吗？所有记录将被清空。')) {
        correctCount = 0;
        wrongCount = 0;
        seconds = 0;
        history = [];
        wrongQuestions = [];
        isReviewMode = false;
        completedQuestions = 0;

        updateStats();
        updateProgress();
        saveToStorage();

        stopTimer();
        startTimer();

        hideFeedback();
        generateQuestion();
    }
}

// 显示结果
function showResult() {
    stopTimer();

    // 计算正确率
    const total = correctCount + wrongCount;
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    // 更新结果页面
    document.getElementById('final-score').textContent = accuracy + '%';
    document.getElementById('final-correct').textContent = correctCount;
    document.getElementById('final-wrong').textContent = wrongCount;
    document.getElementById('final-time').textContent = formatTime(seconds);

    // 如果有错题，显示错题回顾按钮
    const reviewBtn = document.getElementById('review-wrong-btn');
    if (wrongCount > 0) {
        reviewBtn.style.display = 'block';
    } else {
        reviewBtn.style.display = 'none';
    }

    showPage('result-page');
}

// 从结果页面回顾错题
function reviewWrongQuestions() {
    if (wrongQuestions.length === 0) {
        alert('太棒了！没有错题！');
        return;
    }

    // 显示错题回顾弹窗
    showWrongReview();
}

// 重新开始相同的练习
function restartSamePractice() {
    correctCount = 0;
    wrongCount = 0;
    seconds = 0;
    completedQuestions = 0;
    history = [];
    wrongQuestions = [];
    isReviewMode = false;

    updateStats();
    updateProgress();
    saveToStorage();

    // 隐藏错题回顾按钮
    document.getElementById('review-wrong-btn').style.display = 'none';

    startTimer();
    showPage('practice-page');
    generateQuestion();
}

// 切换提示显示/隐藏
function toggleHint(hintId) {
    const hintElement = document.getElementById(hintId);
    const button = event.target;

    if (hintElement.style.display === 'none') {
        hintElement.style.display = 'block';
        button.textContent = '🙈 隐藏提示';
    } else {
        hintElement.style.display = 'none';
        button.textContent = '💡 查看提示';
    }
}


// 显示答题记录
function showHistory() {
    const modal = document.getElementById('history-modal');
    const list = document.getElementById('history-list');

    if (history.length === 0) {
        list.innerHTML = '<div class="no-items">还没有答题记录哦～</div>';
    } else {
        list.innerHTML = history.slice().reverse().map(item => `
            <div class="history-item ${item.isCorrect ? 'correct' : 'wrong'}">
                <div class="item-content">
                    <div class="item-question">${item.question}</div>
                    <div class="item-detail">
                        你的答案: ${item.userAnswer} |
                        ${item.isCorrect ?
                            '<span style="color: #4CAF50;">✓ 正确</span>' :
                            `<span style="color: #f44336;">✗ 错误 (正确: ${item.correctAnswer})</span>`
                        }
                    </div>
                    <div class="item-time">⏱ ${item.time} | ${item.timestamp}</div>
                </div>
            </div>
        `).join('');
    }

    modal.classList.add('show');
}

// 显示错题回顾
function showWrongReview() {
    const modal = document.getElementById('review-modal');
    const list = document.getElementById('review-list');

    if (wrongQuestions.length === 0) {
        list.innerHTML = '<div class="no-items">太棒了！还没有错题哦～</div>';
    } else {
        list.innerHTML = wrongQuestions.slice().reverse().map((item, index) => `
            <div class="review-item wrong">
                <div class="item-content">
                    <div class="item-question">${item.question}</div>
                    <div class="item-detail">
                        你的答案: ${item.userAnswer} |
                        正确答案: ${item.correctAnswer}
                    </div>
                    ${item.hint ? `<div class="item-detail" style="color: #FF9800; margin-top: 8px;">💡 ${item.hint.replace(/\n/g, '<br>')}</div>` : ''}
                </div>
                <button class="action-btn" style="margin-left: 10px;" onclick="practiceWrongQuestion(${wrongQuestions.length - 1 - index})">练习</button>
            </div>
        `).join('');
    }

    modal.classList.add('show');
}

// 练习错题
function practiceWrongQuestion(index) {
    closeModal('review-modal');
    isReviewMode = true;

    const wrongItem = wrongQuestions[index];
    // 解析问题
    const match = wrongItem.question.match(/(\d+)\s*([+\-])\s*(\d+)/);
    if (match) {
        const num1 = parseInt(match[1]);
        const operator = match[2];
        const num2 = parseInt(match[3]);

        currentQuestion = {
            type: operator === '+' ? 'addition' : 'subtraction',
            num1,
            num2,
            answer: wrongItem.correctAnswer,
            question: wrongItem.question,
            hint: wrongItem.hint
        };

        document.getElementById('instruction-box').textContent = '错题练习，这次一定能对！';
        document.getElementById('question-area').innerHTML = `
            <div class="expression">
                <span class="number">${num1}</span>
                <span class="operator">${operator}</span>
                <span class="number">${num2}</span>
                <span class="equals">=</span>
                <span class="answer-box">?</span>
            </div>
        `;

        const max = operator === '+' ? 20 : 20;
        generateAnswerButtons(max, currentQuestion.answer);
    }
}

// 关闭弹窗
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

// 点击弹窗背景关闭
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
});

// 初始化
loadFromStorage();
