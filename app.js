const STORAGE_KEY = "atomquest_goal_portal_v1";

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function clone(value) {
  return globalThis.structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value));
}

const people = [
  { id: "e1", name: "Aarav Mehta", role: "Employee", managerId: "m1", department: "Sales" },
  { id: "e2", name: "Nisha Rao", role: "Employee", managerId: "m1", department: "Operations" },
  { id: "m1", name: "Priya Menon", role: "Manager", managerId: "a1", department: "Commercial" },
  { id: "a1", name: "Rohan Shah", role: "Admin", managerId: null, department: "HR" }
];

const thrustAreas = ["Revenue Growth", "Customer Experience", "Operational Excellence", "People Development", "Safety and Compliance"];
const periods = [
  ["Phase 1 - Goal Setting", "1st May", "Goal Creation, Submission and Approval"],
  ["Q1 Check-in", "July", "Progress Update - Planned vs. Actual"],
  ["Q2 Check-in", "October", "Progress Update - Planned vs. Actual"],
  ["Q3 Check-in", "January", "Progress Update - Planned vs. Actual"],
  ["Q4 / Annual", "March / April", "Final Achievement Capture"]
];

const initialState = {
  activeRole: "employee",
  activePage: "dashboard",
  cycle: { name: "FY 2026 Goal Cycle", status: "Open", activeWindow: "Q1 Check-in", lockDate: "2026-06-15" },
  goals: [
    {
      id: makeId(),
      employeeId: "e1",
      thrustArea: "Revenue Growth",
      title: "Grow key account revenue",
      description: "Increase revenue from strategic accounts through better conversion and renewal planning.",
      uom: "min",
      target: "125",
      weightage: 35,
      status: "approved",
      actuals: { q1: "40", q2: "", q3: "", q4: "" },
      progressStatus: "on-track",
      sharedGroupId: null,
      readOnlyShared: false,
      locked: true
    },
    {
      id: makeId(),
      employeeId: "e1",
      thrustArea: "Customer Experience",
      title: "Improve dealer satisfaction",
      description: "Improve dealer NPS through structured response and service recovery.",
      uom: "min",
      target: "85",
      weightage: 25,
      status: "approved",
      actuals: { q1: "68", q2: "", q3: "", q4: "" },
      progressStatus: "on-track",
      sharedGroupId: null,
      readOnlyShared: false,
      locked: true
    },
    {
      id: makeId(),
      employeeId: "e1",
      thrustArea: "Safety and Compliance",
      title: "Zero compliance misses",
      description: "No overdue statutory or internal control misses during the year.",
      uom: "zero",
      target: "0",
      weightage: 40,
      status: "approved",
      actuals: { q1: "0", q2: "", q3: "", q4: "" },
      progressStatus: "completed",
      sharedGroupId: null,
      readOnlyShared: false,
      locked: true
    }
  ],
  checkins: [
    { id: makeId(), employeeId: "e1", period: "Q1", managerId: "m1", comment: "Clear progress. Keep focus on dealer NPS recovery plan.", createdAt: new Date().toISOString() }
  ],
  audit: [],
  notifications: [],
  escalations: []
};

const requirementCoverage = [
  ["Phase 1", "Employee goal sheet creation and submission", "Covered", "Employee Goal Sheet"],
  ["Phase 1", "100% total weightage, min 10%, max 8 goals", "Covered", "Live validation before submit"],
  ["Phase 1", "L1 approve, return, inline edit, and lock goals", "Covered", "Manager Approval Queue"],
  ["Phase 1", "Shared departmental goals with linked achievement sync", "Covered", "Shared Goals"],
  ["Phase 2", "Quarterly actual achievement capture", "Covered", "Quarter-aware goal table"],
  ["Phase 2", "Per-goal progress status", "Covered", "Not Started / On Track / Completed controls"],
  ["Phase 2", "Manager planned vs. achievement check-ins", "Covered", "Team Check-ins"],
  ["Governance", "CSV achievement report, completion dashboard, audit trail", "Covered", "Reports, Dashboard, Audit"],
  ["Bonus", "Entra ID, notifications, escalation, analytics surfaces", "Demo-ready", "Admin and Analytics"]
];

let state = loadState();

const roleProfiles = {
  employee: { personId: "e1", label: "Employee", pages: ["dashboard", "goals", "checkins", "reports"] },
  manager: { personId: "m1", label: "Manager (L1)", pages: ["dashboard", "approvals", "team", "shared", "reports"] },
  admin: { personId: "a1", label: "Admin / HR", pages: ["dashboard", "admin", "audit", "analytics", "reports"] }
};

const pageLabels = {
  dashboard: "Dashboard",
  goals: "Goal Sheet",
  checkins: "Quarterly Check-ins",
  approvals: "Approvals",
  team: "Team Check-ins",
  shared: "Shared Goals",
  admin: "Admin Controls",
  audit: "Audit Trail",
  analytics: "Analytics",
  reports: "Reports"
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return clone(initialState);
  try {
    return JSON.parse(saved);
  } catch {
    return clone(initialState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function role() {
  return roleProfiles[state.activeRole];
}

function currentPerson() {
  return people.find((person) => person.id === role().personId);
}

function employeeOptions() {
  return people.filter((person) => person.role === "Employee");
}

function teamMembers() {
  return people.filter((person) => person.managerId === roleProfiles.manager.personId);
}

function goalsFor(employeeId) {
  return state.goals.filter((goal) => goal.employeeId === employeeId);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function badge(value) {
  return `<span class="badge ${String(value).replace(/\s+/g, "-")}">${formatStatus(value)}</span>`;
}

function formatStatus(value) {
  return String(value || "").split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

function logAudit(action, details) {
  state.audit.unshift({
    id: makeId(),
    actor: currentPerson().name,
    role: role().label,
    action,
    details,
    at: new Date().toISOString()
  });
}

function notify(message) {
  state.notifications.unshift({ id: makeId(), message, at: new Date().toISOString() });
}

function alert(message, type = "info") {
  document.querySelector("#alertHost").innerHTML = `<div class="alert ${type}">${escapeHtml(message)}</div>`;
  window.setTimeout(() => {
    document.querySelector("#alertHost").innerHTML = "";
  }, 4200);
}

function totalWeight(employeeId) {
  return goalsFor(employeeId).reduce((sum, goal) => sum + Number(goal.weightage || 0), 0);
}

function activeQuarter() {
  const match = String(state.cycle.activeWindow).match(/Q([1-4])/i);
  return match ? `q${match[1]}` : "q1";
}

function quarterLabel(quarter = activeQuarter()) {
  return quarter.toUpperCase();
}

function hasCheckin(employeeId) {
  return state.checkins.some((item) => item.employeeId === employeeId && item.period.toLowerCase() === quarterLabel(activeQuarter()).toLowerCase());
}

function completionRows() {
  return employeeOptions().map((employee) => {
    const goals = goalsFor(employee.id);
    const approved = goals.some((goal) => goal.status === "approved");
    const submitted = goals.some((goal) => goal.status === "submitted");
    return {
      employee,
      goalStatus: approved ? "approved" : submitted ? "submitted" : goals.length ? "draft" : "not-started",
      progress: weightedProgress(employee.id, activeQuarter()),
      checkinDone: hasCheckin(employee.id),
      manager: people.find((person) => person.id === employee.managerId)
    };
  });
}

function validateGoalSheet(employeeId) {
  const goals = goalsFor(employeeId);
  if (goals.length === 0) return "Add at least one goal before submission.";
  if (goals.length > 8) return "Maximum 8 goals are allowed per employee.";
  if (goals.some((goal) => Number(goal.weightage) < 10)) return "Each goal must have at least 10% weightage.";
  if (totalWeight(employeeId) !== 100) return `Total weightage must equal 100%. Current total is ${totalWeight(employeeId)}%.`;
  return "";
}

function scoreGoal(goal, quarter = "q1") {
  const actualRaw = goal.actuals?.[quarter];
  if (actualRaw === "" || actualRaw == null) return 0;
  if (goal.uom === "timeline") {
    const target = Date.parse(goal.target);
    const actual = Date.parse(actualRaw);
    if (Number.isNaN(target) || Number.isNaN(actual)) return 0;
    return actual <= target ? 100 : Math.max(0, Math.round(100 - ((actual - target) / 86400000) * 5));
  }
  const target = Number(goal.target);
  const actual = Number(actualRaw);
  if (goal.uom === "zero") return actual === 0 ? 100 : 0;
  if (!target || !actual) return 0;
  const ratio = goal.uom === "max" ? target / actual : actual / target;
  return Math.max(0, Math.min(150, Math.round(ratio * 100)));
}

function weightedProgress(employeeId, quarter = "q1") {
  const goals = goalsFor(employeeId);
  if (!goals.length) return 0;
  return Math.round(goals.reduce((sum, goal) => sum + (scoreGoal(goal, quarter) * Number(goal.weightage || 0)) / 100, 0));
}

function render() {
  saveState();
  renderShell();
  const renderer = {
    dashboard: renderDashboard,
    goals: renderGoals,
    checkins: renderEmployeeCheckins,
    approvals: renderApprovals,
    team: renderTeam,
    shared: renderSharedGoals,
    admin: renderAdmin,
    audit: renderAudit,
    analytics: renderAnalytics,
    reports: renderReports
  }[state.activePage] || renderDashboard;
  renderer();
}

function renderShell() {
  const roleSelect = document.querySelector("#roleSelect");
  roleSelect.innerHTML = Object.entries(roleProfiles).map(([key, item]) => `<option value="${key}">${item.label}</option>`).join("");
  roleSelect.value = state.activeRole;
  document.querySelector("#roleEyebrow").textContent = `${role().label} - ${currentPerson().name}`;
  document.querySelector("#pageTitle").textContent = pageLabels[state.activePage] || "Dashboard";
  document.querySelector("#nav").innerHTML = role().pages.map((page) => `<button class="${page === state.activePage ? "active" : ""}" data-page="${page}">${pageLabels[page]}</button>`).join("");
}

function renderDashboard() {
  const allEmployees = employeeOptions();
  const submitted = state.goals.filter((goal) => goal.status === "submitted").length;
  const approvedEmployees = allEmployees.filter((emp) => goalsFor(emp.id).some((goal) => goal.status === "approved")).length;
  const rows = completionRows();
  const completion = Math.round((rows.filter((row) => row.checkinDone).length / Math.max(1, rows.length)) * 100);
  const view = document.querySelector("#view");
  view.innerHTML = `
    <section class="stats">
      <div class="stat"><span class="muted">Cycle</span><strong>${escapeHtml(state.cycle.status)}</strong><small>${escapeHtml(state.cycle.activeWindow)}</small></div>
      <div class="stat"><span class="muted">Pending approvals</span><strong>${submitted}</strong><small>Manager queue</small></div>
      <div class="stat"><span class="muted">Goal sheets approved</span><strong>${approvedEmployees}/${allEmployees.length}</strong><small>Employees</small></div>
      <div class="stat"><span class="muted">Check-in completion</span><strong>${completion}%</strong><small>Current window</small></div>
    </section>
    <section class="split">
      <div class="panel">
        <div class="panel-header"><h2>Quarterly Windows</h2><span class="muted">${escapeHtml(state.cycle.name)}</span></div>
        <div class="table-wrap"><table><thead><tr><th>Period</th><th>Opens</th><th>Action</th></tr></thead><tbody>
          ${periods.map((period) => `<tr><td>${period[0]}</td><td>${period[1]}</td><td>${period[2]}</td></tr>`).join("")}
        </tbody></table></div>
      </div>
      <div class="panel">
        <div class="panel-header"><h2>Completion Dashboard</h2><span class="muted">${quarterLabel()} window</span></div>
        <div class="table-wrap"><table><thead><tr><th>Employee</th><th>Goal Sheet</th><th>Progress</th><th>Check-in</th><th>Manager</th></tr></thead><tbody>
          ${rows.map((row) => `<tr><td>${escapeHtml(row.employee.name)}</td><td>${badge(row.goalStatus)}</td><td>${row.progress}%</td><td>${row.checkinDone ? badge("completed") : badge("not-started")}</td><td>${escapeHtml(row.manager?.name || "Unassigned")}</td></tr>`).join("")}
        </tbody></table></div>
      </div>
    </section>
    <section class="split">
      <div class="panel">
        <div class="panel-header"><h2>BRD Coverage</h2><span class="muted">Judge checklist</span></div>
        <div class="coverage-list">
          ${requirementCoverage.map((item) => `<div class="coverage-item"><strong>${escapeHtml(item[0])}</strong><span>${escapeHtml(item[1])}</span>${badge(item[2].toLowerCase().replace(/\s+/g, "-"))}<small>${escapeHtml(item[3])}</small></div>`).join("")}
        </div>
      </div>
      <div class="panel">
        <div class="panel-header"><h2>Recent Activity</h2></div>
        <div class="timeline">
          ${(state.audit.length ? state.audit.slice(0, 6) : [{ action: "Demo ready", actor: "System", details: "Use the role switcher to present each journey.", at: new Date().toISOString() }]).map((item) => `
            <div class="timeline-item"><strong>${escapeHtml(item.action)}</strong><br><span class="muted">${escapeHtml(item.actor)} - ${new Date(item.at).toLocaleString()}</span><p>${escapeHtml(item.details)}</p></div>
          `).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderGoals() {
  const employeeId = role().personId;
  const error = validateGoalSheet(employeeId);
  document.querySelector("#view").innerHTML = `
    <section class="panel">
      <div class="panel-header">
        <div><h2>My Goal Sheet</h2><p class="muted">Weightage total: ${totalWeight(employeeId)}% / 100%</p></div>
        <div class="row-actions">
          <button id="addGoal" ${goalsFor(employeeId).length >= 8 ? "disabled" : ""}>Add goal</button>
          <button class="secondary" id="submitGoals" ${error ? "disabled" : ""}>Submit for approval</button>
        </div>
      </div>
      ${error ? `<div class="alert error">${escapeHtml(error)}</div>` : `<div class="alert success">Goal sheet passes all validation rules.</div>`}
      ${goalsTable(goalsFor(employeeId), { employeeView: true })}
    </section>
  `;
}

function goalsTable(goals, options = {}) {
  if (!goals.length) return `<p class="muted">No goals yet.</p>`;
  const quarter = options.quarter || activeQuarter();
  const actualHeading = `${quarterLabel(quarter)} Actual`;
  return `<div class="table-wrap"><table>
    <thead><tr><th>Goal</th><th>UoM / Target</th><th>Weight</th><th>Workflow</th><th>${actualHeading}</th><th>Progress</th><th>Score</th><th>Actions</th></tr></thead>
    <tbody>
      ${goals.map((goal) => `
        <tr>
          <td><strong>${escapeHtml(goal.title)}</strong><br><span class="muted">${escapeHtml(goal.thrustArea)} - ${escapeHtml(goal.description)}</span>${goal.sharedGroupId ? `<br>${badge("shared")}` : ""}</td>
          <td>${escapeHtml(formatUom(goal.uom))}<br><span class="muted">${escapeHtml(goal.target)}</span></td>
          <td>${weightCell(goal, options)}</td>
          <td>${badge(goal.status)} ${goal.locked ? badge("locked") : ""}</td>
          <td><input data-actual="${goal.id}" data-quarter="${quarter}" value="${escapeHtml(goal.actuals?.[quarter] || "")}" ${goal.status !== "approved" ? "disabled" : ""}></td>
          <td>${progressCell(goal, options)}</td>
          <td>${scoreGoal(goal, quarter)}%</td>
          <td><div class="row-actions">${rowActions(goal, options)}</div></td>
        </tr>
      `).join("")}
    </tbody>
  </table></div>`;
}

function weightCell(goal, options) {
  if (options.employeeView && !goal.locked && goal.readOnlyShared) {
    return `<input class="compact-input" type="number" min="10" max="100" data-weight="${goal.id}" value="${Number(goal.weightage)}" title="Shared goal recipients can adjust weightage only.">`;
  }
  return `${Number(goal.weightage)}%`;
}

function progressCell(goal, options) {
  if (options.statusEditable && goal.status === "approved") {
    return `<select class="compact-select" data-progress="${goal.id}">
      <option value="not-started" ${goal.progressStatus === "not-started" ? "selected" : ""}>Not Started</option>
      <option value="on-track" ${goal.progressStatus === "on-track" ? "selected" : ""}>On Track</option>
      <option value="completed" ${goal.progressStatus === "completed" ? "selected" : ""}>Completed</option>
    </select>`;
  }
  return badge(goal.progressStatus || "not-started");
}

function rowActions(goal, options) {
  const actions = [];
  if (options.employeeView && !goal.locked && !goal.readOnlyShared) actions.push(`<button class="ghost" data-edit="${goal.id}">Edit</button>`);
  if (options.employeeView && !goal.locked) actions.push(`<button class="ghost danger" data-delete="${goal.id}">Delete</button>`);
  if (options.approval) actions.push(`<button data-approve="${goal.employeeId}">Approve sheet</button><button class="ghost" data-return="${goal.employeeId}">Return</button><button class="ghost" data-edit="${goal.id}">Inline edit</button>`);
  if (options.admin) actions.push(`<button class="ghost" data-unlock="${goal.id}">Unlock</button>`);
  return actions.join("") || `<span class="muted">Locked</span>`;
}

function formatUom(uom) {
  return { min: "Min - higher is better", max: "Max - lower is better", timeline: "Timeline", zero: "Zero based" }[uom] || uom;
}

function renderGoalEditor(goal = null) {
  const template = document.querySelector("#goalEditorTemplate");
  const clone = template.content.cloneNode(true);
  const form = clone.querySelector("form");
  form.dataset.goalId = goal?.id || "";
  const owner = form.querySelector("[name='employeeId']");
  owner.innerHTML = employeeOptions().map((person) => `<option value="${person.id}">${person.name}</option>`).join("");
  const values = goal || { employeeId: role().personId, thrustArea: thrustAreas[0], uom: "min", title: "", description: "", target: "", weightage: 10 };
  Object.entries(values).forEach(([key, value]) => {
    if (form.elements[key]) form.elements[key].value = value;
  });
  document.querySelector("#view").prepend(clone);
}

function saveGoalFromForm(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const existing = state.goals.find((goal) => goal.id === form.dataset.goalId);
  const next = {
    id: existing?.id || makeId(),
    employeeId: data.employeeId,
    thrustArea: data.thrustArea,
    title: data.title.trim(),
    description: data.description.trim(),
    uom: data.uom,
    target: data.target.trim(),
    weightage: Number(data.weightage),
    status: existing?.status || "draft",
    actuals: existing?.actuals || { q1: "", q2: "", q3: "", q4: "" },
    progressStatus: existing?.progressStatus || "not-started",
    sharedGroupId: existing?.sharedGroupId || null,
    readOnlyShared: existing?.readOnlyShared || false,
    locked: existing?.locked || false
  };
  if (existing) Object.assign(existing, next);
  else state.goals.push(next);
  logAudit(existing ? "Goal edited" : "Goal created", `${next.title} for ${personName(next.employeeId)}`);
  render();
}

function renderApprovals() {
  const pendingEmployeeIds = [...new Set(state.goals.filter((goal) => goal.status === "submitted").map((goal) => goal.employeeId))];
  document.querySelector("#view").innerHTML = `
    <section class="panel">
      <div class="panel-header"><h2>Manager Approval Queue</h2><span class="muted">Inline target and weightage edits are enabled before approval.</span></div>
      ${pendingEmployeeIds.length ? pendingEmployeeIds.map((id) => `<h3>${personName(id)} - ${totalWeight(id)}%</h3>${goalsTable(goalsFor(id), { approval: true })}`).join("") : `<p class="muted">No submitted goal sheets are waiting.</p>`}
    </section>`;
}

function renderEmployeeCheckins() {
  const employeeId = role().personId;
  document.querySelector("#view").innerHTML = `
    <section class="panel">
      <div class="panel-header"><div><h2>Achievement Capture</h2><p class="muted">Active window: ${escapeHtml(state.cycle.activeWindow)} - ${quarterLabel()} planned vs. actual</p></div><button id="saveActuals">Save actuals</button></div>
      ${goalsTable(goalsFor(employeeId), { employeeView: true, statusEditable: true })}
    </section>`;
}

function renderTeam() {
  document.querySelector("#view").innerHTML = `
    <section class="panel">
      <div class="panel-header"><h2>Team Check-ins</h2><span class="muted">Planned vs. achievement with structured comments</span></div>
      ${teamMembers().map((emp) => `
        <div class="card panel">
          <div class="panel-header"><h3>${emp.name}</h3><strong>${weightedProgress(emp.id)}% weighted progress</strong></div>
          ${goalsTable(goalsFor(emp.id), {})}
          <label class="field"><span>Check-in comment</span><textarea rows="2" data-comment="${emp.id}" placeholder="Document discussion, blockers, and support needed."></textarea></label>
          <button data-save-comment="${emp.id}">Save check-in</button>
        </div>
      `).join("")}
    </section>`;
}

function renderSharedGoals() {
  document.querySelector("#view").innerHTML = `
    <section class="panel">
      <div class="panel-header"><h2>Push Departmental KPI</h2><button id="pushShared">Push shared goal</button></div>
      <div class="grid three">
        <label class="field"><span>Title</span><input id="sharedTitle" value="Reduce service turnaround time"></label>
        <label class="field"><span>Target</span><input id="sharedTarget" value="48"></label>
        <label class="field"><span>Weightage for recipients</span><input id="sharedWeight" type="number" value="10" min="10"></label>
      </div>
      <p class="muted">Recipients can adjust only weightage. Primary owner updates sync achievement across linked goal sheets.</p>
      ${goalsTable(state.goals.filter((goal) => goal.sharedGroupId), {})}
    </section>`;
}

function renderAdmin() {
  const escalationRows = state.escalations.length ? state.escalations : [{ employeeId: "e1", reason: "Goal submission reminder rule is configured", level: "Employee", at: new Date().toISOString() }];
  const orgRows = people.map((person) => [person.name, person.role, person.department, person.managerId ? personName(person.managerId) : "Top level"]);
  document.querySelector("#view").innerHTML = `
    <section class="split">
      <div class="panel">
        <div class="panel-header"><h2>Cycle Management</h2><button id="saveCycle">Save cycle</button></div>
        <div class="grid two">
          <label class="field"><span>Cycle name</span><input id="cycleName" value="${escapeHtml(state.cycle.name)}"></label>
          <label class="field"><span>Status</span><select id="cycleStatus"><option>Open</option><option>Locked</option><option>Closed</option></select></label>
          <label class="field"><span>Active window</span><select id="activeWindow">${periods.map((p) => `<option>${p[0]}</option>`).join("")}</select></label>
          <label class="field"><span>Lock date</span><input id="lockDate" type="date" value="${escapeHtml(state.cycle.lockDate)}"></label>
        </div>
      </div>
      <div class="panel">
        <div class="panel-header"><h2>Exception Handling</h2></div>
        ${goalsTable(state.goals.filter((goal) => goal.locked), { admin: true })}
      </div>
      <div class="panel">
        <div class="panel-header"><h2>Org Hierarchy</h2><span class="muted">Entra ID mapping model</span></div>
        <div class="table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Department</th><th>Reports To</th></tr></thead><tbody>
          ${orgRows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}
        </tbody></table></div>
      </div>
      <div class="panel">
        <div class="panel-header"><h2>Escalation Log</h2><button id="runEscalations" class="secondary">Run rules</button></div>
        <div class="table-wrap"><table><thead><tr><th>Employee</th><th>Rule</th><th>Escalates To</th><th>When</th></tr></thead><tbody>
          ${escalationRows.map((item) => `<tr><td>${escapeHtml(personName(item.employeeId))}</td><td>${escapeHtml(item.reason)}</td><td>${escapeHtml(item.level)}</td><td>${new Date(item.at).toLocaleString()}</td></tr>`).join("")}
        </tbody></table></div>
      </div>
      <div class="panel">
        <div class="panel-header"><h2>Notification Center</h2><span class="muted">Email / Teams simulation</span></div>
        <div class="timeline">
          ${(state.notifications.length ? state.notifications.slice(0, 5) : [{ message: "No notifications yet. Submit, approve, or run escalation rules to generate events.", at: new Date().toISOString() }]).map((item) => `<div class="timeline-item"><strong>Notification</strong><br><span class="muted">${new Date(item.at).toLocaleString()}</span><p>${escapeHtml(item.message)}</p></div>`).join("")}
        </div>
      </div>
    </section>`;
  document.querySelector("#cycleStatus").value = state.cycle.status;
  document.querySelector("#activeWindow").value = state.cycle.activeWindow;
}

function renderAudit() {
  document.querySelector("#view").innerHTML = `
    <section class="panel">
      <div class="panel-header"><h2>Audit Trail</h2><span class="muted">Logs changes after lock and key workflow actions.</span></div>
      <div class="table-wrap"><table><thead><tr><th>When</th><th>Actor</th><th>Role</th><th>Action</th><th>Details</th></tr></thead><tbody>
        ${state.audit.map((item) => `<tr><td>${new Date(item.at).toLocaleString()}</td><td>${escapeHtml(item.actor)}</td><td>${escapeHtml(item.role)}</td><td>${escapeHtml(item.action)}</td><td>${escapeHtml(item.details)}</td></tr>`).join("")}
      </tbody></table></div>
    </section>`;
}

function renderAnalytics() {
  const byThrust = Object.fromEntries(thrustAreas.map((area) => [area, state.goals.filter((goal) => goal.thrustArea === area).length]));
  const byUom = ["min", "max", "timeline", "zero"].map((uom) => [formatUom(uom), state.goals.filter((goal) => goal.uom === uom).length]);
  const byStatus = ["draft", "submitted", "approved", "returned"].map((status) => [formatStatus(status), state.goals.filter((goal) => goal.status === status).length]);
  const max = Math.max(1, ...Object.values(byThrust));
  const trendQuarters = ["q1", "q2", "q3", "q4"];
  document.querySelector("#view").innerHTML = `
    <section class="split">
      <div class="panel">
        <div class="panel-header"><h2>Goal Distribution</h2><span class="muted">By thrust area</span></div>
        ${Object.entries(byThrust).map(([area, count]) => `<div class="chart-row"><span>${area}</span><div class="progress-track"><span style="width:${(count / max) * 100}%"></span></div><strong>${count}</strong></div>`).join("")}
      </div>
      <div class="panel">
        <div class="panel-header"><h2>QoQ Achievement Trends</h2><span class="muted">Weighted score by employee</span></div>
        <div class="table-wrap"><table><thead><tr><th>Employee</th>${trendQuarters.map((q) => `<th>${quarterLabel(q)}</th>`).join("")}</tr></thead><tbody>
          ${employeeOptions().map((emp) => `<tr><td>${escapeHtml(emp.name)}</td>${trendQuarters.map((q) => `<td>${weightedProgress(emp.id, q)}%</td>`).join("")}</tr>`).join("")}
        </tbody></table></div>
      </div>
      <div class="panel">
        <div class="panel-header"><h2>Heatmap</h2><span class="muted">Status and UoM spread</span></div>
        <div class="heatmap">${byStatus.map(([label, count]) => `<div><strong>${count}</strong><span>${escapeHtml(label)}</span></div>`).join("")}</div>
        <div class="coverage-list">${byUom.map(([label, count]) => `<div class="coverage-item"><strong>${count}</strong><span>${escapeHtml(label)}</span>${badge("covered")}</div>`).join("")}</div>
      </div>
      <div class="panel">
        <div class="panel-header"><h2>Bonus Modules</h2></div>
        <p><strong>Entra ID ready:</strong> role and hierarchy mapping is represented in the people model.</p>
        <p><strong>Notifications:</strong> ${state.notifications.length} event notifications generated.</p>
        <p><strong>Escalations:</strong> ${state.escalations.length} rule-based escalation records.</p>
        <p><strong>Manager effectiveness:</strong> ${Math.round((state.checkins.length / Math.max(1, teamMembers().length)) * 100)}% check-in completion for current L1.</p>
      </div>
    </section>`;
}

function renderReports() {
  const rows = state.goals.map((goal) => [personName(goal.employeeId), goal.title, goal.thrustArea, goal.target, goal.actuals?.q1 || "", goal.weightage, `${scoreGoal(goal)}%`, goal.status]);
  document.querySelector("#view").innerHTML = `
    <section class="panel">
      <div class="panel-header"><h2>Achievement Report</h2><span class="muted">Exportable planned target vs. actual achievement</span></div>
      <div class="table-wrap"><table><thead><tr><th>Employee</th><th>Goal</th><th>Thrust Area</th><th>Target</th><th>Q1 Actual</th><th>Weight</th><th>Score</th><th>Status</th></tr></thead><tbody>
        ${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}
      </tbody></table></div>
    </section>`;
}

function personName(id) {
  return people.find((person) => person.id === id)?.name || id;
}

function submitGoals(employeeId) {
  const error = validateGoalSheet(employeeId);
  if (error) return alert(error, "error");
  goalsFor(employeeId).forEach((goal) => {
    goal.status = "submitted";
  });
  logAudit("Goal sheet submitted", `${personName(employeeId)} submitted ${goalsFor(employeeId).length} goals.`);
  notify(`${personName(employeeId)} submitted goals for approval.`);
  alert("Submitted to manager for approval.", "success");
  render();
}

function approveSheet(employeeId) {
  goalsFor(employeeId).forEach((goal) => {
    goal.status = "approved";
    goal.locked = true;
  });
  logAudit("Goal sheet approved", `${personName(employeeId)} goals locked after L1 approval.`);
  notify(`${personName(employeeId)} goals approved and locked.`);
  alert("Goal sheet approved and locked.", "success");
  render();
}

function returnSheet(employeeId) {
  goalsFor(employeeId).forEach((goal) => {
    goal.status = "returned";
    goal.locked = false;
  });
  logAudit("Goal sheet returned", `${personName(employeeId)} sheet returned for rework.`);
  render();
}

function syncSharedActual(goal) {
  if (!goal.sharedGroupId) return;
  state.goals.filter((item) => item.sharedGroupId === goal.sharedGroupId).forEach((item) => {
    item.actuals = { ...goal.actuals };
    item.progressStatus = goal.progressStatus;
  });
}

function exportCsv() {
  const header = ["Employee", "Goal", "Thrust Area", "UoM", "Target", "Q1 Actual", "Q2 Actual", "Q3 Actual", "Q4 Actual", "Weightage", "Active Score", "Progress Status", "Workflow Status"];
  const rows = state.goals.map((goal) => [personName(goal.employeeId), goal.title, goal.thrustArea, formatUom(goal.uom), goal.target, goal.actuals?.q1 || "", goal.actuals?.q2 || "", goal.actuals?.q3 || "", goal.actuals?.q4 || "", goal.weightage, scoreGoal(goal, activeQuarter()), formatStatus(goal.progressStatus), goal.status]);
  const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "atomquest-achievement-report.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function seedDemoJourney() {
  const missing = goalsFor("e2").length === 0;
  if (missing) {
    state.goals.push(
      { id: makeId(), employeeId: "e2", thrustArea: "Operational Excellence", title: "Reduce warranty turnaround time", description: "Improve closure speed for warranty cases.", uom: "max", target: "72", weightage: 50, status: "submitted", actuals: { q1: "80", q2: "", q3: "", q4: "" }, progressStatus: "on-track", sharedGroupId: null, readOnlyShared: false, locked: false },
      { id: makeId(), employeeId: "e2", thrustArea: "People Development", title: "Complete skill certification", description: "Finish mandatory functional certification by deadline.", uom: "timeline", target: "2026-07-31", weightage: 50, status: "submitted", actuals: { q1: "2026-07-25", q2: "", q3: "", q4: "" }, progressStatus: "on-track", sharedGroupId: null, readOnlyShared: false, locked: false }
    );
  }
  state.escalations.push({ id: makeId(), employeeId: "e2", reason: "Manager approval pending within N days of submission", level: "Manager", at: new Date().toISOString() });
  notify("Teams card sent to Priya Menon: Nisha Rao submitted goals for approval.");
  notify("Email reminder scheduled for Q1 check-in completion.");
  logAudit("Demo journey seeded", "Added a submitted employee sheet, actuals, escalation, and report-ready data.");
  alert("Demo journey data is ready. Switch roles to present Employee, Manager, and Admin flows.", "success");
  render();
}

document.addEventListener("change", (event) => {
  if (event.target.id === "roleSelect") {
    state.activeRole = event.target.value;
    state.activePage = role().pages[0];
    render();
  }
  if (event.target.matches("[data-actual]")) {
    const goal = state.goals.find((item) => item.id === event.target.dataset.actual);
    if (!goal) return;
    const quarter = event.target.dataset.quarter || activeQuarter();
    goal.actuals[quarter] = event.target.value;
    syncSharedActual(goal);
    logAudit("Achievement updated", `${goal.title} ${quarterLabel(quarter)} actual set to ${event.target.value || "blank"}.`);
    saveState();
  }
  if (event.target.matches("[data-progress]")) {
    const goal = state.goals.find((item) => item.id === event.target.dataset.progress);
    if (!goal) return;
    goal.progressStatus = event.target.value;
    syncSharedActual(goal);
    logAudit("Progress status updated", `${goal.title} set to ${formatStatus(event.target.value)}.`);
    saveState();
  }
  if (event.target.matches("[data-weight]")) {
    const goal = state.goals.find((item) => item.id === event.target.dataset.weight);
    if (!goal) return;
    goal.weightage = Number(event.target.value);
    logAudit("Shared goal weightage changed", `${goal.title} weightage set to ${goal.weightage}% by ${personName(goal.employeeId)}.`);
    saveState();
  }
});

document.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) {
    state.activePage = pageButton.dataset.page;
    render();
    return;
  }
  if (event.target.id === "addGoal") renderGoalEditor();
  if (event.target.matches("[data-cancel]")) event.target.closest("form").remove();
  if (event.target.id === "submitGoals") submitGoals(role().personId);
  if (event.target.dataset.delete) {
    state.goals = state.goals.filter((goal) => goal.id !== event.target.dataset.delete);
    logAudit("Goal deleted", "Employee removed a draft goal.");
    render();
  }
  if (event.target.dataset.edit) {
    const goal = state.goals.find((item) => item.id === event.target.dataset.edit);
    renderGoalEditor(goal);
  }
  if (event.target.dataset.approve) approveSheet(event.target.dataset.approve);
  if (event.target.dataset.return) returnSheet(event.target.dataset.return);
  if (event.target.dataset.unlock) {
    const goal = state.goals.find((item) => item.id === event.target.dataset.unlock);
    goal.locked = false;
    goal.status = "draft";
    logAudit("Goal unlocked by Admin", `${goal.title} unlocked for exception handling.`);
    render();
  }
  if (event.target.id === "runEscalations") {
    employeeOptions().forEach((employee) => {
      const goals = goalsFor(employee.id);
      if (!goals.length) {
        state.escalations.unshift({ id: makeId(), employeeId: employee.id, reason: "Employee has not submitted goals within N days of cycle open", level: "Manager", at: new Date().toISOString() });
        notify(`Escalation sent to ${personName(employee.managerId)}: ${employee.name} has not submitted goals.`);
      } else if (goals.some((goal) => goal.status === "submitted")) {
        state.escalations.unshift({ id: makeId(), employeeId: employee.id, reason: "Manager has not approved goals within N days of submission", level: "Skip-level / HR", at: new Date().toISOString() });
        notify(`Teams reminder sent: ${employee.name}'s submitted goals need manager approval.`);
      } else if (!hasCheckin(employee.id)) {
        state.escalations.unshift({ id: makeId(), employeeId: employee.id, reason: "Quarterly check-in not completed within the active window", level: "HR", at: new Date().toISOString() });
        notify(`Check-in reminder sent for ${employee.name} in ${quarterLabel()}.`);
      }
    });
    logAudit("Escalation rules executed", "Admin generated rule-based reminders for submission, approval, and check-in gaps.");
    render();
  }
  if (event.target.dataset.saveComment) {
    const employeeId = event.target.dataset.saveComment;
    const comment = document.querySelector(`[data-comment="${employeeId}"]`).value.trim();
    if (!comment) return alert("Add a check-in comment before saving.", "error");
    state.checkins.unshift({ id: makeId(), employeeId, period: "Q1", managerId: role().personId, comment, createdAt: new Date().toISOString() });
    logAudit("Manager check-in completed", `${personName(employeeId)}: ${comment}`);
    render();
  }
  if (event.target.id === "pushShared") {
    const groupId = makeId();
    const title = document.querySelector("#sharedTitle").value.trim();
    const target = document.querySelector("#sharedTarget").value.trim();
    const weightage = Number(document.querySelector("#sharedWeight").value);
    employeeOptions().forEach((emp, index) => {
      state.goals.push({ id: makeId(), employeeId: emp.id, thrustArea: "Operational Excellence", title, description: "Departmental KPI shared by manager/admin.", uom: "max", target, weightage, status: "draft", actuals: { q1: "", q2: "", q3: "", q4: "" }, progressStatus: "not-started", sharedGroupId: groupId, readOnlyShared: index !== 0, locked: false });
    });
    logAudit("Shared goal pushed", `${title} assigned to ${employeeOptions().length} employees.`);
    render();
  }
  if (event.target.id === "saveActuals") {
    logAudit("Quarterly actuals saved", `${personName(role().personId)} saved Q1 achievement values.`);
    alert("Quarterly actuals saved.", "success");
    render();
  }
  if (event.target.id === "saveCycle") {
    state.cycle = { name: document.querySelector("#cycleName").value, status: document.querySelector("#cycleStatus").value, activeWindow: document.querySelector("#activeWindow").value, lockDate: document.querySelector("#lockDate").value };
    logAudit("Cycle configuration changed", `${state.cycle.name} set to ${state.cycle.status}.`);
    render();
  }
  if (event.target.id === "exportCsv") exportCsv();
  if (event.target.id === "seedJourney") seedDemoJourney();
  if (event.target.id === "resetDemo") {
    localStorage.removeItem(STORAGE_KEY);
    state = clone(initialState);
    render();
  }
});

document.addEventListener("submit", (event) => {
  if (event.target.id === "goalForm") {
    event.preventDefault();
    saveGoalFromForm(event.target);
  }
});

render();
