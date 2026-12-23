const TAB_COLORS = ['#bce6fa', '#c4f041', '#fa8e66', '#aac2aa', '#f3bd77', '#9ec3d5'];

const TASKS = [
  { id: 1, col: 'Todo', title: 'Audit Kestrel onboarding copy', tag: 'Kestrel · 2h' },
  { id: 2, col: 'Todo', title: 'Prepare Figma tokens export', tag: 'Northwind · 1.5h' },
  { id: 3, col: 'In Progress', title: 'Responsive pricing table states', tag: 'Harbor & Vale · 4h' },
  { id: 4, col: 'In Progress', title: 'Record walkthrough for v2', tag: 'Kestrel · 30m' },
  { id: 5, col: 'In Review', title: 'Component library handoff', tag: 'Northwind · Client' },
  { id: 6, col: 'Done', title: 'Kickoff notes & action items', tag: 'Harbor & Vale' },
  { id: 7, col: 'Done', title: 'Monthly invoice #048 sent', tag: 'Northwind · $3,400' },
  { id: 8, col: 'Backlog', title: 'Dark mode polish pass', tag: 'Kestrel · Up next' },
];

const PROJECTS = [
  { name: 'Component library', client: 'Northwind', stage: 'Working', hours: '24.5h', value: '$4,900' },
  { name: 'Brand & web refresh', client: 'Harbor & Vale', stage: 'Working', hours: '18.0h', value: '$3,600' },
  { name: 'Product launch kit', client: 'Kestrel', stage: 'Planning', hours: '6.5h', value: '$2,400' },
  { name: 'Design system audit', client: 'Solstice', stage: 'Negotiation', hours: '—', value: '$5,200' },
  { name: 'Marketing site v1', client: 'Veloce', stage: 'Closure', hours: '32.0h', value: '$6,400' },
];

const TOUR_STEPS = [
  { title: 'Time tracker & quick actions', text: 'Start a live timer from anywhere in your workspace or spin up a project, task, or invoice in one click.' },
  { title: 'Activity & meetings pulse', text: '91 logged activities this month alongside upcoming client calls and AI-prepared briefs.' },
  { title: 'No-bot call & screen recordings', text: 'Every call and Loom-style clip lives with its transcript, summary, and suggested follow-up tasks.' },
  { title: 'Ask Loopsii across your work', text: 'Query any meeting, task, or hour across all clients right inside the floating assistant.' },
];

const COLS = ['Todo', 'In Progress', 'In Review', 'Done', 'Backlog'];

export default class AppDemoMount {
  constructor(element, app) {
    this.element = element;
    this.app = app;
    this.canvas = element.querySelector('.adm-canvas');
    if (!this.canvas) return;
    element.querySelector('.adm')?.removeAttribute('aria-hidden');

    this.activeTab = 'home';
    this.stageFilter = 'All';
    this.timerRunning = false;
    this.timerSeconds = 0;
    this.tourIndex = -1;
    this.tasks = TASKS.map((t) => ({ ...t }));

    this.render();
    this.app.on('destroy', () => clearInterval(this.timerInterval));
  }

  formatTimer(sec) {
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  render() {
    this.canvas.innerHTML = `
      <div class="adm-shell">
        <div class="adm-tabs-back">
          ${TAB_COLORS.map((c) => `<div class="adm-tab-back" style="background:${c}"></div>`).join('')}
        </div>
        <button class="adm-tour-btn" type="button" data-tour-start>Show tour</button>
        <div class="adm-window" data-lenis-prevent>
          <aside class="adm-sidebar">
            <button class="adm-logo-btn" data-view="home" title="Loopsii — home">
              <img src="/dashboard/logo-mark.svg" alt="Loopsii" />
            </button>
            <button class="adm-nav-btn" data-view="home" title="Search">
              <img src="/dashboard/icon-search.svg" alt="Search" />
            </button>
            <button class="adm-nav-btn is-active" data-view="home" title="Home">
              <img src="/dashboard/icon-home.svg" alt="Home" />
            </button>
            <button class="adm-nav-btn" data-view="activity" title="Activity">
              <img src="/dashboard/icon-timer.svg" alt="Activity" />
            </button>
            <button class="adm-nav-btn" data-view="tasks" title="Tasks">
              <img src="/dashboard/icon-blocks.svg" alt="Tasks" />
            </button>
            <button class="adm-nav-btn" data-view="projects" title="Projects">
              <img src="/dashboard/glyph-folder.svg" alt="Projects" />
            </button>
            <button class="adm-nav-btn" data-view="clients" title="Clients">
              <img src="/dashboard/icon-users.svg" alt="Clients" />
            </button>
            <button class="adm-nav-btn" data-view="recordings" title="Recordings">
              <img src="/dashboard/icon-play.svg" alt="Recordings" />
            </button>
            <button class="adm-nav-btn" data-view="documents" title="Documents">
              <img src="/dashboard/invoice-paper.svg" alt="Documents" />
            </button>
            <div class="adm-sidebar-spacer"></div>
            <div class="adm-avatar" title="Maya Okafor">MO</div>
          </aside>

          <div class="adm-main">
            <header class="adm-topbar">
              <div class="adm-topbar-left">
                <span class="adm-view-title" data-view-title>Home</span>
              </div>
              <div class="adm-topbar-actions">
                <button class="adm-timer-pill" type="button" data-timer-btn>
                  <span class="adm-timer-dot"></span>
                  <span data-timer-label>Start Timer</span>
                </button>
                <button class="adm-new-btn" type="button" data-new-btn>+ New</button>
                <div class="adm-new-menu" data-new-menu>
                  <button class="adm-new-item" type="button" data-jump="projects">New project</button>
                  <button class="adm-new-item" type="button" data-jump="tasks">New task</button>
                  <button class="adm-new-item" type="button" data-jump="recordings">Record call</button>
                  <button class="adm-new-item" type="button" data-jump="documents">Create invoice</button>
                </div>
              </div>
            </header>

            <div class="adm-content" data-content></div>

            <button class="adm-ask-btn" type="button" data-ask-toggle>✦ Ask Loopsii</button>
            <div class="adm-ask-drawer" data-ask-drawer>
              <div class="adm-ask-head">
                <span>How can Loopsii help?</span>
                <button type="button" data-ask-close style="border:none;background:none;cursor:pointer;font-size:14px">×</button>
              </div>
              <div class="adm-ask-body" data-ask-body>
                <button class="adm-ask-chip" type="button" data-prompt="Summarize my recent meetings">Summarize my recent meetings</button>
                <button class="adm-ask-chip" type="button" data-prompt="Create a new project">Create a new project</button>
                <button class="adm-ask-chip" type="button" data-prompt="Prepare me for my next meeting">Prepare me for my next meeting</button>
              </div>
              <form class="adm-ask-form" data-ask-form>
                <input id="adm-ask-input" name="ask" type="text" placeholder="Ask about clients, calls, hours..." />
                <button type="submit">Send</button>
              </form>
            </div>

            <div class="adm-tour-card" data-tour-card>
              <h4 data-tour-title></h4>
              <p data-tour-text></p>
              <div class="adm-tour-foot">
                <span data-tour-step></span>
                <button type="button" data-tour-next>Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
    this.renderView();
  }

  bindEvents() {
    this.canvas.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.view;
        this.canvas.querySelectorAll('.adm-nav-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        this.renderView();
      });
    });

    const timerBtn = this.canvas.querySelector('[data-timer-btn]');
    const timerLabel = this.canvas.querySelector('[data-timer-label]');
    timerBtn.addEventListener('click', () => {
      this.timerRunning = !this.timerRunning;
      timerBtn.classList.toggle('is-running', this.timerRunning);
      if (this.timerRunning) {
        timerLabel.textContent = this.formatTimer(this.timerSeconds);
        this.timerInterval = setInterval(() => {
          this.timerSeconds++;
          timerLabel.textContent = this.formatTimer(this.timerSeconds);
        }, 1000);
      } else {
        clearInterval(this.timerInterval);
        timerLabel.textContent = this.timerSeconds ? `Paused ${this.formatTimer(this.timerSeconds)}` : 'Start Timer';
      }
    });

    const newBtn = this.canvas.querySelector('[data-new-btn]');
    const newMenu = this.canvas.querySelector('[data-new-menu]');
    newBtn.addEventListener('click', () => newMenu.classList.toggle('is-open'));
    newMenu.querySelectorAll('[data-jump]').forEach((item) => {
      item.addEventListener('click', () => {
        newMenu.classList.remove('is-open');
        this.activeTab = item.dataset.jump;
        this.renderView();
      });
    });

    const askDrawer = this.canvas.querySelector('[data-ask-drawer]');
    const askBody = this.canvas.querySelector('[data-ask-body]');
    this.canvas.querySelector('[data-ask-toggle]').addEventListener('click', () => askDrawer.classList.toggle('is-open'));
    this.canvas.querySelector('[data-ask-close]').addEventListener('click', () => askDrawer.classList.remove('is-open'));

    const replyTo = (prompt) => {
      const userMsg = document.createElement('div');
      userMsg.className = 'adm-ask-msg user';
      userMsg.textContent = prompt;
      const botMsg = document.createElement('div');
      botMsg.className = 'adm-ask-msg bot';
      botMsg.textContent =
        prompt.includes('Summarize')
          ? '3 recent calls summarized: Northwind approved the button tokens; Harbor & Vale requested mobile spacing tweaks.'
          : prompt.includes('Prepare')
          ? 'Next up: Component workshop with Northwind (10:00 – 11:00). 2 tasks in review, 6.5h logged this week.'
          : 'Ready — tell me the client name and stage (Negotiation, Planning, Working, Closure) and I will set it up.';
      askBody.append(userMsg, botMsg);
      askBody.scrollTop = askBody.scrollHeight;
    };

    askBody.querySelectorAll('[data-prompt]').forEach((chip) => {
      chip.addEventListener('click', () => replyTo(chip.dataset.prompt));
    });
    this.canvas.querySelector('[data-ask-form]').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = e.currentTarget.querySelector('input');
      const val = input.value.trim();
      if (!val) return;
      input.value = '';
      replyTo(val);
    });

    const tourCard = this.canvas.querySelector('[data-tour-card]');
    const updateTour = () => {
      if (this.tourIndex < 0 || this.tourIndex >= TOUR_STEPS.length) {
        tourCard.classList.remove('is-open');
        this.tourIndex = -1;
        return;
      }
      const step = TOUR_STEPS[this.tourIndex];
      tourCard.querySelector('[data-tour-title]').textContent = step.title;
      tourCard.querySelector('[data-tour-text]').textContent = step.text;
      tourCard.querySelector('[data-tour-step]').textContent = `${this.tourIndex + 1} / ${TOUR_STEPS.length}`;
      tourCard.querySelector('[data-tour-next]').textContent =
        this.tourIndex === TOUR_STEPS.length - 1 ? 'Done' : 'Next';
      tourCard.classList.add('is-open');
    };
    this.canvas.querySelector('[data-tour-start]').addEventListener('click', () => {
      this.tourIndex = this.tourIndex === -1 ? 0 : -1;
      updateTour();
    });
    this.canvas.querySelector('[data-tour-next]').addEventListener('click', () => {
      this.tourIndex++;
      updateTour();
    });
  }

  renderView() {
    const titleEl = this.canvas.querySelector('[data-view-title]');
    const content = this.canvas.querySelector('[data-content]');
    const labels = {
      home: 'Home',
      activity: 'Activity',
      tasks: 'Tasks',
      projects: 'Projects',
      clients: 'Clients',
      recordings: 'Recordings',
      documents: 'Documents',
    };
    titleEl.textContent = labels[this.activeTab] || 'Home';

    if (this.activeTab === 'tasks') {
      content.innerHTML = `
        <div class="adm-kanban">
          ${COLS.map((col) => {
            const list = this.tasks.filter((t) => t.col === col);
            return `
              <div class="adm-col">
                <div class="adm-col-head"><span>${col}</span><span>${list.length}</span></div>
                ${list
                  .map(
                    (t) => `
                  <div class="adm-task" data-advance="${t.id}" title="Click to move to next column">
                    <div>${t.title}</div>
                    <span class="adm-task-tag">${t.tag}</span>
                  </div>`
                  )
                  .join('')}
              </div>`;
          }).join('')}
        </div>`;
      content.querySelectorAll('[data-advance]').forEach((el) => {
        el.addEventListener('click', () => {
          const item = this.tasks.find((t) => t.id === Number(el.dataset.advance));
          if (item) {
            item.col = COLS[(COLS.indexOf(item.col) + 1) % COLS.length];
            this.renderView();
          }
        });
      });
      return;
    }

    if (this.activeTab === 'projects') {
      const stages = ['All', 'Negotiation', 'Planning', 'Working', 'Closure', 'Archive'];
      const filtered = this.stageFilter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.stage === this.stageFilter);
      content.innerHTML = `
        <div class="adm-stages">
          ${stages
            .map((s) => {
              const count = s === 'All' ? PROJECTS.length : PROJECTS.filter((p) => p.stage === s).length;
              return `<button type="button" class="adm-stage-pill ${this.stageFilter === s ? 'is-active' : ''}" data-stage="${s}">
                <strong>${count}</strong><span>${s === 'All' ? 'All projects' : s}</span>
              </button>`;
            })
            .join('')}
        </div>
        <table class="adm-table">
          <thead><tr><th>Project</th><th>Client</th><th>Stage</th><th>Logged</th><th>Value</th></tr></thead>
          <tbody>
            ${filtered
              .map(
                (p) => `<tr><td><strong>${p.name}</strong></td><td>${p.client}</td><td>${p.stage}</td><td>${p.hours}</td><td>${p.value}</td></tr>`
              )
              .join('')}
          </tbody>
        </table>`;
      content.querySelectorAll('[data-stage]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.stageFilter = btn.dataset.stage;
          this.renderView();
        });
      });
      return;
    }

    if (this.activeTab === 'clients' || this.activeTab === 'documents' || this.activeTab === 'recordings' || this.activeTab === 'activity') {
      content.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><span class="adm-card-title">${labels[this.activeTab]}</span><span class="adm-badge">Synced</span></div>
          <table class="adm-table">
            <thead><tr><th>Item</th><th>Client</th><th>Status</th><th>Updated</th></tr></thead>
            <tbody>
              <tr><td>Component library walkthrough</td><td>Northwind</td><td>Transcribed · 3 tasks</td><td>Today</td></tr>
              <tr><td>Brand & web refresh agreement</td><td>Harbor & Vale</td><td>Signed</td><td>Yesterday</td></tr>
              <tr><td>Monthly retainer #048</td><td>Northwind</td><td>Paid · $3,400</td><td>Dec 18</td></tr>
              <tr><td>Kestrel product launch brief</td><td>Kestrel</td><td>Ready for review</td><td>Dec 16</td></tr>
            </tbody>
          </table>
        </div>`;
      return;
    }

    const levels = [1, 2, 0, 2, 1, 3, 1, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 1, 0, 2, 3, 2, 1];
    content.innerHTML = `
      <div class="adm-greeting">
        <h3>Right on pace, Maya</h3>
        <span>Dec 23, 2026</span>
      </div>
      <div class="adm-grid-2">
        <div class="adm-card">
          <div class="adm-card-head">
            <span class="adm-card-title">Upcoming meetings</span>
            <span class="adm-badge">24 Dec Tomorrow</span>
          </div>
          <div class="adm-meeting">
            <span><strong>Component workshop</strong> · Northwind</span>
            <span class="adm-meeting-time">10:00 – 11:00</span>
          </div>
          <div class="adm-meeting">
            <span><strong>Weekly sync</strong> · Harbor & Vale</span>
            <span class="adm-meeting-time">15:30 – 16:00</span>
          </div>
        </div>

        <div class="adm-card">
          <div class="adm-card-head">
            <span class="adm-card-title">Total this month</span>
            <span class="adm-badge">91 activities</span>
          </div>
          <div class="adm-cal-grid">
            ${levels
              .map(
                (lvl, i) =>
                  `<div class="adm-cal-day" data-lvl="${lvl}" title="Dec ${i + 1}: ${lvl * 3 + 2} activities">${i + 1}</div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <span class="adm-card-title">Recent recordings</span>
          <span class="adm-badge">No-bot capture</span>
        </div>
        <div class="adm-recordings">
          <div class="adm-rec-card">
            <div class="adm-rec-thumb"><img src="/images/photo-1.webp" alt="Recording" /></div>
            <div class="adm-rec-body">
              <div class="adm-rec-name">Northwind design sync</div>
              <div class="adm-rec-meta">32:14 · 4 tasks</div>
            </div>
          </div>
          <div class="adm-rec-card">
            <div class="adm-rec-thumb"><img src="/images/photo-2.webp" alt="Recording" /></div>
            <div class="adm-rec-body">
              <div class="adm-rec-name">Harbor kickoff</div>
              <div class="adm-rec-meta">48:05 · Summary ready</div>
            </div>
          </div>
          <div class="adm-rec-card">
            <div class="adm-rec-thumb">
              <div class="adm-rec-wave">${[18, 34, 24, 42, 28, 38, 16, 30, 22].map((h) => `<span style="height:${h}px"></span>`).join('')}</div>
            </div>
            <div class="adm-rec-body">
              <div class="adm-rec-name">Pricing feedback clip</div>
              <div class="adm-rec-meta">04:18 · Screencast</div>
            </div>
          </div>
          <div class="adm-rec-card">
            <div class="adm-rec-thumb">
              <div class="adm-rec-wave">${[14, 28, 40, 20, 36, 26, 34, 18, 24].map((h) => `<span style="height:${h}px"></span>`).join('')}</div>
            </div>
            <div class="adm-rec-body">
              <div class="adm-rec-name">Kestrel handoff note</div>
              <div class="adm-rec-meta">02:45 · Audio note</div>
            </div>
          </div>
        </div>
      </div>`;
  }
}
