import React from 'react';

const MVP_MODULES = [
  { wbs: '3.2.1', name: 'Authentication, 3-Role RBAC & KVKK' },
  { wbs: '4.1.1', name: 'Club Management & Directory' },
  { wbs: '4.1.2', name: 'Club Membership Workflow' },
  { wbs: '4.2.1', name: 'Survey Builder & One-Time Responses' },
  { wbs: '4.3.1', name: 'Events & Attendance Tracking' },
  { wbs: '4.4.1', name: 'Summary Reports & UTF-8 BOM CSV' },
];

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="container">
          <h1>ClubHub</h1>
          <p className="subtitle">
            Survey, Membership &amp; Participation Management Platform for Student Clubs
          </p>
        </div>
      </header>

      <main className="container">
        <section className="card">
          <h2>Platform Setup Ready</h2>
          <p>
            The React frontend and Node.js API scaffolding is initialized. Core MVP modules will be
            delivered across Sprints 2 and 3.
          </p>
          <ul className="module-list">
            {MVP_MODULES.map((mod) => (
              <li key={mod.wbs}>
                <span className="badge">WBS {mod.wbs}</span>
                <span>{mod.name}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
