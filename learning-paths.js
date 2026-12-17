(() => {
    const PATHS = [
        {
            id: 'school', title: 'School Foundation', subtitle: 'Matric / O-Levels', icon: 'fa-school',
            description: 'Build a strong foundation in maths, science, English and core subjects.',
            outcome: 'Revise core Matric or O-Level concepts and build a steady study routine.',
            steps: ['Concept lesson', 'Reading summary', 'Practice drills', 'Weekly revision']
        },
        {
            id: 'college', title: 'College Exam Prep', subtitle: 'FSc / ICS / FA', icon: 'fa-graduation-cap',
            description: 'Combine board preparation with conceptual depth and targeted practice.',
            outcome: 'Cover important FSc / ICS / FA concepts and practise exam-style questions.',
            steps: ['Topic lecture', 'Chapter notes', 'Past-paper practice', 'Weak-area review']
        },
        {
            id: 'entry', title: 'Entry Test Sprint', subtitle: 'MDCAT / ECAT / NTS', icon: 'fa-stopwatch',
            description: 'Improve speed and accuracy with focused revision, MCQs and timed tests.',
            outcome: 'Build a repeatable revision, timed-practice and error-review routine.',
            steps: ['Revision capsule', 'Mixed MCQs', 'Timed mock', 'Error-log retry']
        },
        {
            id: 'it-skills', title: 'IT & Digital Skills Starter', subtitle: 'Programming / Web / Data / Digital Work', icon: 'fa-laptop-code',
            description: 'Build practical digital confidence through coding basics, web skills, data tools and safe online habits.',
            outcome: 'Complete a beginner-friendly sequence and choose a focused next skill to practise.',
            steps: ['Learn programming and computer basics', 'Build a simple web page', 'Explore spreadsheets, SQL or data tools', 'Practise online safety and publish a small project']
        },
        {
            id: 'university', title: 'University CS Skills', subtitle: 'CS / SE / IT', icon: 'fa-code',
            description: 'Move from programming fundamentals to projects and portfolio-ready work.',
            outcome: 'Strengthen CS fundamentals and finish with a small project you can demonstrate.',
            steps: ['Learn concepts', 'Solve problems', 'Build mini-project', 'Ship a capstone']
        }
    ];

    const KEY = 'educore_v1_path_progress';
    const LEGACY_KEY = 'educore-path-progress';
    const getProgress = () => {
        try {
            const stored = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY) ?? '{}';
            const parsed = JSON.parse(stored) || {};
            if (!localStorage.getItem(KEY) && localStorage.getItem(LEGACY_KEY)) localStorage.setItem(KEY, JSON.stringify(parsed));
            return parsed;
        } catch { return {}; }
    };
    const saveProgress = progress => {
        try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch {}
    };

    function render() {
        const root = document.getElementById('learningPathGrid');
        if (!root) return;
        const progress = getProgress();

        root.innerHTML = PATHS.map((path, pathIndex) => {
            const current = Math.min(Number(progress[path.id] || 0), path.steps.length);
            const percent = Math.round((current / path.steps.length) * 100);
            const completed = current === path.steps.length;
            const nextPath = PATHS[(pathIndex + 1) % PATHS.length];
            return `<article class="path-card" id="path-${path.id}" data-path="${path.id}">
                <div class="path-icon"><i class="fas ${path.icon}" aria-hidden="true"></i></div>
                <span class="path-subtitle">${path.subtitle}</span>
                <h2>${path.title}</h2>
                <p>${path.description}</p>
                <p class="path-outcome"><strong>Expected outcome:</strong> ${path.outcome}</p>
                <button class="path-share" type="button" data-share-path="${path.id}"><i class="fas fa-link" aria-hidden="true"></i> Copy path link</button>
                <div class="path-progress-row"><span>${completed ? 'Completed' : 'Progress'}</span><strong>${percent}%</strong></div>
                <div class="path-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" aria-label="${path.title} progress"><span style="width:${percent}%"></span></div>
                <ol class="path-steps">${path.steps.map((step, index) => `<li class="${index < current ? 'done' : ''}"><button type="button" data-step="${index}" aria-label="${index < current ? 'Mark incomplete' : 'Mark complete'}: ${step}"><i class="fas ${index < current ? 'fa-circle-check' : 'fa-circle'}" aria-hidden="true"></i>${step}</button></li>`).join('')}</ol>
                ${completed ? `<div class="path-complete"><i class="fas fa-check-circle" aria-hidden="true"></i> Path completed — keep practicing and building.<a class="path-next" href="?path=${nextPath.id}">Next suggested path: ${nextPath.title} →</a></div>` : ''}
            </article>`;
        }).join('');

        root.querySelectorAll('[data-share-path]').forEach(button => {
            button.addEventListener('click', async () => {
                const shareUrl = new URL(window.location.href);
                shareUrl.search = '';
                shareUrl.searchParams.set('path', button.dataset.sharePath);
                try {
                    await navigator.clipboard.writeText(shareUrl.toString());
                    button.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Link copied';
                } catch {
                    button.textContent = shareUrl.toString();
                }
            });
        });

        root.querySelectorAll('[data-step]').forEach(button => {
            button.addEventListener('click', () => {
                const card = button.closest('[data-path]');
                const path = card?.dataset.path;
                const step = Number(button.dataset.step);
                if (!path) return;
                const next = getProgress();
                const current = Number(next[path] || 0);
                next[path] = current === step + 1 ? step : step + 1;
                saveProgress(next);
                render();
            });
        });
    }

    const resetButton = document.getElementById('resetProgress');
    if (resetButton) {
        resetButton.addEventListener('click', () => {
            if (!window.confirm('Reset progress for all learning paths on this device?')) return;
            saveProgress({});
            render();
        });
    }

    function renderAndOpenSharedPath() {
        render();
        const pathId = new URLSearchParams(window.location.search).get('path');
        if (pathId && PATHS.some(path => path.id === pathId)) {
            document.getElementById(`path-${pathId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderAndOpenSharedPath, { once: true });
    else renderAndOpenSharedPath();
})();
