# AtomQuest Goal Setting and Tracking Portal

This is a working browser demo for the AtomQuest Hackathon 1.0 problem statement. It implements the core Employee, Manager, and Admin journeys in a self-contained static web app.

## Run

Open `index.html` in a browser. The app stores demo data in `localStorage`, so it works without a backend or install step.

## Demo Roles

- Employee: create goals, validate total weightage, submit sheets, enter quarterly achievements.
- Manager: review submitted goals, edit inline through the same goal editor, approve or return sheets, complete check-ins, push shared KPIs.
- Admin / HR: configure cycles, unlock goals as exceptions, view audit logs, inspect analytics and governance reports.

## Implemented Requirements

- Goal creation with thrust area, title, description, UoM, target, and weightage.
- Validation for total weightage equals 100%, minimum 10% per goal, and maximum 8 goals.
- L1 approval workflow with goal locking and return for rework.
- Shared goals pushed to multiple employees with linked achievement sync.
- Quarterly achievement capture with per-goal status and planned vs. actual scoring.
- Score formulas for Min, Max, Timeline, and Zero-based UoM types.
- Check-in schedule and manager feedback logs.
- CSV achievement report export with all quarterly actuals.
- Completion dashboard by employee, audit trail, admin unlock, cycle management.
- Bonus-ready surfaces for Entra ID role mapping, simulated Email / Teams notifications, rule-based escalations, and analytics.

## Judge Demo Path

1. Click **Demo journey** to seed a submitted employee sheet, reminders, and escalation data.
2. As **Employee**, open **Goal Sheet** to show validation, then **Quarterly Check-ins** to enter actuals and per-goal progress status.
3. Switch to **Manager (L1)**, approve or return submitted goals, complete a team check-in, and push a shared KPI.
4. Switch to **Admin / HR**, run escalation rules, unlock a locked goal, review org hierarchy, notifications, and audit logs.
5. Open **Analytics** and **Reports**, then export the CSV achievement report.

## BRD Coverage Snapshot

| Area | Status |
| --- | --- |
| Phase 1 goal creation, validation, L1 approval, locking | Covered |
| Shared goals with recipient weightage control and achievement sync | Covered |
| Phase 2 actual achievement, per-goal progress status, manager comments | Covered |
| Check-in schedule, completion dashboard, reports, audit trail | Covered |
| Bonus Entra ID mapping, Email / Teams simulation, escalations, analytics | Demo-ready |

## Architecture

See `architecture.md` and `architecture.svg`.
