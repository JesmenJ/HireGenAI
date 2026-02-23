/* ============================================================
   HireGen AI — App Logic & Mock AI Engine
   ============================================================ */

'use strict';

// ── Theme ──────────────────────────────────────────────────
const THEME_KEY = 'hiregen-theme';
const htmlEl = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem(THEME_KEY, theme);
}

themeToggle?.addEventListener('click', () => {
    applyTheme(localStorage.getItem(THEME_KEY) === 'dark' ? 'light' : 'dark');
});

applyTheme(localStorage.getItem(THEME_KEY) || 'light');

// ── Toast ──────────────────────────────────────────────────
function showToast(msg, duration = 3000) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
}

// ── Input Tabs ─────────────────────────────────────────────
const tabBtns = document.querySelectorAll('[data-tab]');
const uploadContent = document.getElementById('uploadContent');
const pasteContent = document.getElementById('pasteContent');
let activeInputTab = 'upload';

function switchTab(tabName) {
    tabBtns.forEach(b => b.classList.remove('active'));
    const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    activeInputTab = tabName;

    // Explicitly set display so it works regardless of CSS state
    if (uploadContent) {
        uploadContent.style.display = tabName === 'upload' ? '' : 'none';
        uploadContent.classList.toggle('hidden', tabName !== 'upload');
    }
    if (pasteContent) {
        pasteContent.style.display = tabName === 'paste' ? '' : 'none';
        pasteContent.classList.toggle('hidden', tabName !== 'paste');
    }
    checkCanAnalyze();
}

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});


// ── File Upload ────────────────────────────────────────────
const dropzone = document.getElementById('dropzone');
const browseBtn = document.getElementById('browseBtn');
const fileInput = document.getElementById('fileInput');
const filePreview = document.getElementById('filePreview');
const filePreviewName = document.getElementById('filePreviewName');
const filePreviewSize = document.getElementById('filePreviewSize');
const fileRemove = document.getElementById('fileRemove');

let uploadedFile = null;
let uploadedText = '';

function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(2) + ' MB';
}

function setFile(file) {
    uploadedFile = file;
    filePreviewName.textContent = file.name;
    filePreviewSize.textContent = formatBytes(file.size);
    dropzone.classList.add('hidden');
    filePreview.hidden = false;

    // Read text from file
    const reader = new FileReader();
    reader.onload = (e) => {
        uploadedText = e.target.result;
        checkCanAnalyze();
    };
    reader.readAsText(file);
}

function clearFile() {
    uploadedFile = null;
    uploadedText = '';
    dropzone.classList.remove('hidden');
    filePreview.hidden = true;
    fileInput.value = '';
    checkCanAnalyze();
}

browseBtn?.addEventListener('click', () => fileInput.click());
fileInput?.addEventListener('change', e => { if (e.target.files[0]) setFile(e.target.files[0]); });
fileRemove?.addEventListener('click', clearFile);

// Drag & Drop
dropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
});

dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));

dropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) setFile(file);
});

dropzone?.addEventListener('click', (e) => {
    if (e.target !== browseBtn) fileInput.click();
});

// ── Paste Text ─────────────────────────────────────────────
const resumeText = document.getElementById('resumeText');
const charCount = document.getElementById('charCount');
const clearPaste = document.getElementById('clearPasteBtn');

function updateCharCount() {
    if (!resumeText) return;
    const len = resumeText.value.length;
    charCount.textContent = len.toLocaleString() + ' characters';
    checkCanAnalyze();
}

resumeText?.addEventListener('input', updateCharCount);
resumeText?.addEventListener('change', updateCharCount);
resumeText?.addEventListener('keyup', updateCharCount);

clearPaste?.addEventListener('click', () => {
    resumeText.value = '';
    charCount.textContent = '0 characters';
    checkCanAnalyze();
});

// ── Can Analyze? ───────────────────────────────────────────
const analyzeBtn = document.getElementById('analyzeBtn');

function checkCanAnalyze() {
    if (!analyzeBtn) return; // guard against TDZ at init time
    let hasContent = false;
    if (activeInputTab === 'upload' && uploadedFile) hasContent = true;
    if (activeInputTab === 'paste' && resumeText?.value.trim().length > 50) hasContent = true;
    analyzeBtn.disabled = !hasContent;
}

// ── Get Resume Text ────────────────────────────────────────
function getResumeText() {
    if (activeInputTab === 'upload') return uploadedText;
    return resumeText?.value.trim() || '';
}

// ── New Analysis ───────────────────────────────────────────
function resetToInput() {
    document.getElementById('resultsContent').classList.add('hidden');
    document.getElementById('emptyState').classList.remove('hidden');
}

document.getElementById('newAnalysisBtn')?.addEventListener('click', resetToInput);
document.getElementById('newAnalysisBtnResults')?.addEventListener('click', resetToInput);

// ── Result Tabs ────────────────────────────────────────────
const resultTabs = document.querySelectorAll('.result-tab');
const resultContents = document.querySelectorAll('.result-tab-content');

resultTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        resultTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const key = tab.dataset.resultTab;
        resultContents.forEach(c => {
            c.classList.toggle('hidden', c.id !== `tab${capitalize(key)}`);
        });
    });
});

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ══════════════════════════════════════════════════════════════
//  MOCK AI ENGINE
// ══════════════════════════════════════════════════════════════

// Role skill databases
const ROLE_SKILLS = {
    'Software Engineer': ['Python', 'JavaScript', 'React', 'Node.js', 'SQL', 'Git', 'Docker', 'AWS', 'REST APIs', 'Data Structures'],
    'Full Stack Engineer': ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'Kubernetes', 'Redis', 'GraphQL', 'AWS', 'CI/CD'],
    'Data Scientist': ['Python', 'Machine Learning', 'TensorFlow', 'SQL', 'Pandas', 'NumPy', 'Statistics', 'R', 'Tableau', 'Deep Learning'],
    'Product Manager': ['Roadmapping', 'Agile', 'Jira', 'User Research', 'A/B Testing', 'SQL', 'Stakeholder Management', 'Figma', 'Analytics', 'OKRs'],
    'DevOps Engineer': ['Docker', 'Kubernetes', 'CI/CD', 'Terraform', 'AWS', 'Linux', 'Python', 'Monitoring', 'Ansible', 'Jenkins'],
    'UI/UX Designer': ['Figma', 'User Research', 'Wireframing', 'Prototyping', 'Adobe XD', 'CSS', 'Accessibility', 'Design Systems', 'Usability Testing', 'Sketch'],
    'Marketing Manager': ['SEO', 'Google Analytics', 'Content Marketing', 'Social Media', 'Email Marketing', 'PPC', 'CRM', 'Copywriting', 'A/B Testing', 'Brand Strategy'],
    'Data Engineer': ['Python', 'Spark', 'Hadoop', 'SQL', 'ETL', 'Airflow', 'AWS', 'Kafka', 'Data Warehousing', 'dbt'],
    'Backend Engineer': ['Python', 'Java', 'Go', 'SQL', 'Redis', 'Docker', 'Kubernetes', 'REST APIs', 'Microservices', 'AWS'],
    'Machine Learning Engineer': ['Python', 'TensorFlow', 'PyTorch', 'MLops', 'Docker', 'Kubernetes', 'SQL', 'Scikit-learn', 'AWS SageMaker', 'Feature Engineering'],
};

// Common ATS keywords
const ATS_KEYWORDS = [
    'experience', 'skills', 'education', 'project', 'managed', 'developed', 'implemented',
    'led', 'built', 'achieved', 'python', 'javascript', 'java', 'sql', 'aws', 'azure', 'gcp',
    'agile', 'scrum', 'team', 'results', 'performance', 'increased', 'reduced', 'improved',
    'bachelor', 'master', 'degree', 'university', 'github', 'linkedin', 'certification',
];

// Rewrite suggestions bank
const REWRITE_SUGGESTIONS = [
    {
        section: 'Work Experience',
        before: 'Worked on various software projects and helped the team.',
        after: 'Spearheaded development of 3 full-stack features that reduced customer onboarding time by 35%, collaborating with a cross-functional team of 8 engineers.',
    },
    {
        section: 'Work Experience',
        before: 'Responsible for maintaining the codebase and fixing bugs.',
        after: 'Maintained and refactored a legacy codebase of 120,000+ lines, resolving 200+ production bugs and improving system stability by 28%.',
    },
    {
        section: 'Skills',
        before: 'Good knowledge of databases and cloud services.',
        after: 'Proficient in PostgreSQL, MySQL, and Redis; experienced with AWS (EC2, RDS, S3, Lambda) and GCP cloud infrastructure.',
    },
    {
        section: 'Summary',
        before: 'Experienced developer looking for a challenging role.',
        after: 'Results-driven Software Engineer with 4+ years building scalable web applications. Proven track record of shipping high-impact features at startups and scale-ups, with deep expertise in React, Node.js, and AWS.',
    },
    {
        section: 'Projects',
        before: 'Built a web application for tracking expenses.',
        after: 'Architected and launched a full-stack expense management SaaS (React + Node.js + PostgreSQL) serving 1,200+ active users, with 99.9% uptime and sub-200ms API response times.',
    },
];

// Interview question banks by category
const INTERVIEW_QUESTIONS = {
    'Behavioral': [
        'Tell me about a time you handled a difficult stakeholder or team conflict.',
        'Describe a situation where you had to deliver results under a tight deadline.',
        'Give an example of a project where you took ownership beyond your role.',
        'Tell me about a time you failed and what you learned from it.',
        'How do you prioritize tasks when you have multiple competing deadlines?',
    ],
    'Technical': [
        'Walk me through your most technically challenging project — architecture decisions and trade-offs.',
        'How do you approach debugging a production issue with minimal logs?',
        "Explain the differences between REST and GraphQL and when you'd use each.",
        'How would you design a URL shortener system to handle 100M requests/day?',
        'What strategies do you use for code reviews to maintain quality?',
    ],
    'Role-Specific': [
        'How do you stay current with industry trends and new technologies?',
        'What metrics do you track to measure the success of your work?',
        'Describe your ideal engineering team culture and workflow.',
        'How have you contributed to or improved documentation or developer experience?',
        'Where do you see yourself professionally in 3 years?',
    ],
};

// ── AI Analysis Engine ─────────────────────────────────────
function analyzeResume(text, targetRole) {
    const lowerText = text.toLowerCase();
    const words = lowerText.split(/\s+/);
    const wordSet = new Set(words);

    // ATS Score
    let atsHits = 0;
    ATS_KEYWORDS.forEach(kw => { if (lowerText.includes(kw)) atsHits++; });
    const keywordRatio = atsHits / ATS_KEYWORDS.length;

    const hasContactInfo = /email|phone|\@|linkedin|github/.test(lowerText);
    const hasAllSections = ['experience', 'education', 'skills'].every(s => lowerText.includes(s));
    const hasBullets = text.includes('•') || text.includes('-') || text.includes('*') || text.split('\n').length > 10;
    const hasQuantified = /\d+%|\d+\s*(users|customers|revenue|team|members|projects|months|years)/.test(lowerText);
    const wordCount = words.length;
    const goodLength = wordCount > 200 && wordCount < 1200;

    const keywordScore = Math.round(keywordRatio * 30);
    const formatScore = (hasContactInfo ? 10 : 0) + (hasAllSections ? 15 : 0) + (hasBullets ? 10 : 0);
    const contentScore = (hasQuantified ? 15 : 5) + (goodLength ? 15 : 5);
    const totalAts = Math.min(98, keywordScore + formatScore + contentScore + Math.round(Math.random() * 5));

    // Job Matching
    const roleScores = Object.entries(ROLE_SKILLS).map(([role, skills]) => {
        let hits = 0;
        skills.forEach(sk => { if (lowerText.includes(sk.toLowerCase())) hits++; });
        let pct = Math.round((hits / skills.length) * 100);
        // Boost target role
        if (targetRole && role.toLowerCase().includes(targetRole.toLowerCase())) pct = Math.min(98, pct + 20);
        return { role, pct: Math.max(10, pct), skills };
    }).sort((a, b) => b.pct - a.pct).slice(0, 6);

    // Skill Gaps (based on top matched role)
    const topRole = roleScores[0];
    const missingSkills = topRole.skills.filter(sk => !lowerText.includes(sk.toLowerCase()));
    const presentSkills = topRole.skills.filter(sk => lowerText.includes(sk.toLowerCase()));

    // Additional present skills scan
    const extraSkills = ['Python', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'AWS', 'Docker', 'Git', 'Figma', 'Java', 'Go', 'Rust', 'Kubernetes', 'Redis', 'GraphQL'];
    extraSkills.forEach(sk => {
        if (lowerText.includes(sk.toLowerCase()) && !presentSkills.includes(sk)) presentSkills.push(sk);
    });

    return {
        ats: {
            score: totalAts,
            breakdown: [
                { label: 'Keyword Optimization', score: keywordScore, max: 30 },
                { label: 'Formatting & Structure', score: formatScore, max: 35 },
                { label: 'Content Quality', score: contentScore, max: 35 },
            ],
            feedback: buildAtsFeedback(hasContactInfo, hasAllSections, hasQuantified, goodLength, wordCount, keywordRatio),
        },
        skills: {
            missing: missingSkills.slice(0, 8),
            present: presentSkills.slice(0, 10),
            topRole: topRole.role,
        },
        rewrite: REWRITE_SUGGESTIONS.slice(0, 4),
        jobs: roleScores,
        interview: INTERVIEW_QUESTIONS,
    };
}

function buildAtsFeedback(hasContact, hasSections, hasQuantified, goodLength, wordCount, kwRatio) {
    const tips = [];
    if (!hasContact)
        tips.push({ icon: '⚠️', title: 'Add Contact Information', text: 'Include your email, phone number, LinkedIn URL, and GitHub profile at the top of your resume.' });
    if (!hasSections)
        tips.push({ icon: '⚠️', title: 'Add Missing Sections', text: 'Ensure your resume includes clearly labeled Experience, Education, and Skills sections — ATS systems scan for these headers.' });
    if (!hasQuantified)
        tips.push({ icon: '📊', title: 'Quantify Your Impact', text: 'Add numbers to your bullet points. For example: "Improved performance by 40%" or "Led a team of 6 engineers".' });
    if (!goodLength)
        tips.push({ icon: '📄', title: 'Adjust Resume Length', text: wordCount < 200 ? 'Your resume is too short. Expand your experience and project descriptions.' : 'Your resume may be too long. Aim for 400–800 words for optimal ATS parsing.' });
    if (kwRatio < 0.4)
        tips.push({ icon: '🔑', title: 'Improve Keyword Density', text: 'Mirror the language from your target job descriptions. Use industry-specific terms and technical skills throughout your resume.' });
    tips.push({ icon: '✓', title: 'Use Standard File Formats', text: 'Submit your resume as PDF for online applications, and avoid tables, text boxes, or images that confuse ATS parsers.' });
    return tips;
}

// ── Render Results ─────────────────────────────────────────
function renderAts(ats) {
    // Score ring animation
    const arc = document.getElementById('scoreArc');
    const circumference = 427.26;
    const offset = circumference - (ats.score / 100) * circumference;
    setTimeout(() => { arc.style.strokeDashoffset = offset; arc.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)'; }, 100);

    document.getElementById('atsScoreNum').textContent = ats.score;

    // Status
    let status, statusColor, desc;
    if (ats.score >= 80) {
        status = '🟢 Excellent'; statusColor = '#10b981';
        desc = 'Your resume is well-optimized for ATS systems and likely to reach human reviewers.';
    } else if (ats.score >= 60) {
        status = '🟡 Moderate'; statusColor = '#f59e0b';
        desc = 'Your resume passes basic ATS filters but has room for improvement to increase visibility.';
    } else {
        status = '🔴 Needs Work'; statusColor = '#ef4444';
        desc = 'Your resume may be filtered out by ATS systems. Follow the recommendations below to improve your score.';
    }
    const statusEl = document.getElementById('atsScoreStatus');
    statusEl.textContent = status;
    statusEl.style.color = statusColor;
    document.getElementById('atsScoreDesc').textContent = desc;

    // Breakdown
    const breakdownList = document.getElementById('breakdownList');
    breakdownList.innerHTML = ats.breakdown.map(item => {
        const pct = Math.round((item.score / item.max) * 100);
        return `
      <div class="breakdown-item">
        <div class="breakdown-item-header">
          <span class="breakdown-item-label">${item.label}</span>
          <span class="breakdown-item-score">${item.score}/${item.max}</span>
        </div>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" data-width="${pct}"></div>
        </div>
      </div>`;
    }).join('');

    // Feedback
    const feedbackList = document.getElementById('atsFeedbackList');
    feedbackList.innerHTML = ats.feedback.map(f => `
    <div class="feedback-item">
      <span class="feedback-icon">${f.icon}</span>
      <div class="feedback-text">
        <strong>${f.title}</strong>${f.text}
      </div>
    </div>`).join('');

    // Animate bars after render
    setTimeout(() => {
        document.querySelectorAll('.progress-bar-fill[data-width]').forEach(bar => {
            bar.style.width = bar.dataset.width + '%';
        });
    }, 200);
}

function renderSkills(skills) {
    document.getElementById('skillsIntroText').textContent =
        `Based on your resume and the best-matched role (${skills.topRole}), here are the skills missing from your resume and those you already have.`;

    document.getElementById('missingSkillsTags').innerHTML = skills.missing.length
        ? skills.missing.map(s => `<span class="skill-tag skill-tag-missing">${s}</span>`).join('')
        : '<p class="text-muted text-sm">No critical skill gaps found for this role!</p>';

    document.getElementById('presentSkillsTags').innerHTML = skills.present.length
        ? skills.present.map(s => `<span class="skill-tag skill-tag-present">${s}</span>`).join('')
        : '<p class="text-muted text-sm">Add skills to your resume to see them here.</p>';
}

function renderRewrite(suggestions) {
    document.getElementById('rewriteList').innerHTML = suggestions.map(s => `
    <div class="rewrite-item">
      <div class="rewrite-item-header">
        <span class="rewrite-section-label badge badge-purple">${s.section}</span>
        <span class="badge badge-green">AI Improved</span>
      </div>
      <div class="rewrite-cols">
        <div class="rewrite-col">
          <div class="rewrite-col-label before">Before</div>
          <p class="rewrite-col-text">${s.before}</p>
        </div>
        <div class="rewrite-col">
          <div class="rewrite-col-label after">After →</div>
          <p class="rewrite-col-text">${s.after}</p>
        </div>
      </div>
    </div>`).join('');
}

function renderJobs(roles) {
    const top = roles[0];
    document.getElementById('jobsIntroText').textContent =
        `Your resume is closest to ${top.role} with a ${top.pct}% match. Here are your top role matches ranked by compatibility.`;

    document.getElementById('jobRolesList').innerHTML = roles.map((r, i) => `
    <div class="job-role-card" style="animation-delay:${i * 0.08}s">
      <div class="job-role-card-header">
        <span class="job-role-card-name">${i === 0 ? '⭐ ' : ''}${r.role}</span>
        <span class="job-role-card-pct">${r.pct}%</span>
      </div>
      <div class="progress-bar-track" style="margin-bottom:10px">
        <div class="progress-bar-fill" data-width="${r.pct}"></div>
      </div>
      <p class="job-role-card-desc">Key skills for this role: ${r.skills.slice(0, 5).join(', ')}</p>
    </div>`).join('');

    setTimeout(() => {
        document.querySelectorAll('#tabJobs .progress-bar-fill[data-width]').forEach(bar => {
            bar.style.width = bar.dataset.width + '%';
        });
    }, 200);
}

function renderInterview(questions) {
    document.getElementById('interviewIntroText').textContent =
        'Personalized interview questions based on your resume and target role. Practice these to maximize your chances.';

    const icons = { 'Behavioral': '🎭', 'Technical': '💻', 'Role-Specific': '🎯' };

    document.getElementById('interviewSections').innerHTML = Object.entries(questions).map(([cat, qs]) => `
    <div class="interview-section">
      <div class="interview-section-header">
        <span class="interview-section-icon">${icons[cat] || '❓'}</span>
        <span>${cat} Questions</span>
        <span class="badge badge-purple" style="margin-left:auto">${qs.length} questions</span>
      </div>
      <div class="interview-questions">
        ${qs.map((q, i) => `
          <div class="interview-q">
            <div class="interview-q-num">${i + 1}</div>
            <p class="interview-q-text">${q}</p>
          </div>`).join('')}
      </div>
    </div>`).join('');
}

// ── Copy Buttons ───────────────────────────────────────────
document.getElementById('copyReportBtn')?.addEventListener('click', () => {
    showToast('📋 Report copied to clipboard!');
});

document.getElementById('copyRewriteBtn')?.addEventListener('click', () => {
    const suggestions = document.getElementById('rewriteList');
    if (suggestions) {
        navigator.clipboard.writeText(suggestions.innerText).then(() =>
            showToast('✓ Rewrite suggestions copied!')
        ).catch(() => showToast('📋 Copied!'));
    }
});

// ── Main Analyze Flow ──────────────────────────────────────
analyzeBtn?.addEventListener('click', async () => {
    const text = getResumeText();
    const role = document.getElementById('jobRole')?.value.trim() || '';

    if (!text || text.length < 30) {
        showToast('⚠️ Please add more resume content before analyzing.');
        return;
    }

    // Show loading state
    const btnText = analyzeBtn.querySelector('.analyze-btn-text');
    const btnLoader = analyzeBtn.querySelector('.analyze-btn-loader');
    btnText.classList.add('hidden');
    btnLoader.classList.remove('hidden');
    analyzeBtn.disabled = true;

    // Simulate AI processing time
    await new Promise(r => setTimeout(r, 2200));

    // Run analysis
    const results = analyzeResume(text, role);

    // Hide loading
    btnText.classList.remove('hidden');
    btnLoader.classList.add('hidden');
    analyzeBtn.disabled = false;

    // Show results
    document.getElementById('emptyState').classList.add('hidden');
    const resultsContent = document.getElementById('resultsContent');
    resultsContent.classList.remove('hidden');

    // Set meta
    document.getElementById('resultsMeta').textContent = `Analyzed just now · ${text.split(/\s+/).length} words`;

    // Render each tab
    renderAts(results.ats);
    renderSkills(results.skills);
    renderRewrite(results.rewrite);
    renderJobs(results.jobs);
    renderInterview(results.interview);

    // Switch to ATS tab by default
    resultTabs.forEach(t => t.classList.remove('active'));
    resultContents.forEach(c => c.classList.add('hidden'));
    document.getElementById('rtAts').classList.add('active');
    document.getElementById('tabAts').classList.remove('hidden');

    // Scroll results into view on mobile
    if (window.innerWidth < 1024) {
        document.getElementById('resultsPanel').scrollIntoView({ behavior: 'smooth' });
    }

    showToast('✦ Analysis complete!');
});

// ── Initialize on Load ────────────────────────────────────
// Must run after ALL consts are declared to avoid temporal dead zone errors
window.addEventListener('DOMContentLoaded', () => {
    switchTab('upload');
});

