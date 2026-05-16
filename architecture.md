# Architecture

```mermaid
flowchart LR
  Browser[Web Browser] --> UI[Static HTML/CSS/JS Portal]
  UI --> Store[localStorage Demo Data]
  UI --> CSV[CSV Export]
  UI --> Audit[Audit Trail]
  UI --> Roles[Role Switcher]
  Roles --> Employee[Employee Journey]
  Roles --> Manager[Manager Journey]
  Roles --> Admin[Admin / HR Journey]
```

## Production Direction

- Frontend: React, Vue, or this static UI evolved into a component app.
- API: REST or GraphQL service for goals, cycles, approvals, check-ins, and reports.
- Database: PostgreSQL or SQL Server for auditable relational records.
- Identity: Microsoft Entra ID SSO with role and reporting-line sync.
- Notifications: Email plus Microsoft Teams adaptive cards.
- Hosting: Static frontend on CDN and API on serverless/container platform to keep cost low.

## Cost Optimisation Notes

- Static assets can be hosted on a low-cost CDN or object storage with aggressive browser caching.
- Serverless APIs can scale to zero outside active goal/check-in windows.
- Reporting exports can be generated on demand from indexed relational tables instead of scheduled batch jobs.
- Notification and escalation jobs can run as lightweight scheduled functions during active windows only.
