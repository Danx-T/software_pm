# 5. Preliminary Feasibility Review (TELOS)

This review evaluates whether ClubHub is viable using the **TELOS** framework: Technical, Economic, Legal and Regulatory, Operational, and Schedule feasibility. It uses the scope defined in Section 4 (`04-scope-statement.md`) and the risks listed in the Project Charter (`03-project-charter.md`).

---

## 5.1 Technical Feasibility

*Key question: Do we have the technical capabilities, architecture and tools to build this?*

- ClubHub uses standard web technologies: a React frontend, a Node.js API developed by the team, and a Supabase PostgreSQL database with managed authentication. Supabase is a managed service, so the team does not need to host its own database server.
- The required features (forms, lists, role-based access, simple reports) are common patterns. The system needs no complex algorithms, no AI components and no heavy concurrent load.

**Risks and mitigation:**

- **Skill gaps in React, Node.js or Supabase:** Build a small prototype (login and one module) in the first sprint to find problems early.
- **Free-tier limits:** Expected usage during development and pilot testing is small; usage will be monitored.

**Conclusion:** Technically feasible, with low technical risk.

---

## 5.2 Economic Feasibility

*Key question: Does the anticipated return or cost saving justify the development costs?*

- **Cash costs:** None. The project uses free tiers of Supabase, GitHub and the backlog tool, and needs no paid licenses or external staff.
- **Effort costs:** The team's own time.
- **Benefits:** Less manual work for club boards, central records that stay available after board changes, student feedback for planning better events, and participation data for reporting. These benefits are saved time and better information, not direct income.
- **Financial metrics:** NPV, ROI and payback period need measurable cash outflows and inflows. This project has no cash investment and no revenue, so these metrics are not calculated. With no capital at risk and clear non-monetary benefits, the economic justification is a qualitative cost-benefit comparison.

**Risks and mitigation:**

- **Underestimating effort:** Addressed by the effort estimation in Milestone 2 and by keeping the MVP small.
- **Paid plans after the pilot:** If the system were used widely, hosting could exceed the free tier. This is outside the project scope and would need a sponsor.

**Conclusion:** Economically feasible for the scope of this project.

---

## 5.3 Legal and Regulatory Feasibility

*Key question: Does the software comply with national statutes, data protection and IP laws?*

ClubHub stores personal data (names, email addresses, club memberships, event registrations and survey responses), so the Turkish Personal Data Protection Law (**KVKK**) applies.

- **Data minimization:** Collect only the data needed for the features.
- **Transparency:** Show an information and consent notice at registration.
- **Access control:** Board members see only the data of their own club; staff see summary reports.
- **Deletion:** Provide a way to delete a user's data on request.
- **Surveys:** State clearly whether responses are anonymous or linked to the user.
- **Cloud hosting:** Supabase stores data on cloud servers. The data region will be chosen and stated in the notice, and the rules on transfer of data abroad should be checked before real use.
- **Intellectual property:** Open-source libraries are used under their licenses (for example, React uses the MIT license); licenses of additional packages will be checked.
- This review is not legal advice. A real deployment would need review by the university's data protection officer.

**Conclusion:** Feasible, provided that the KVKK measures above are built into the design.

---

## 5.4 Operational Feasibility

*Key question: Will end users and the organization adopt the system after deployment?*

Club boards and students currently use spreadsheets and messaging groups, so a web platform for the same tasks is a small workflow change. The membership and survey flows follow the manual steps clubs already do.

- **Adoption risk:** Clubs may keep using their existing tools. Mitigation: involve board members in requirement interviews and pilot testing, keep the interface simple, and provide a short user guide.
- **Extra accounts:** Students may dislike another account. Mitigation: a simple sign-up process.
- **Training:** A short user guide is enough; no formal training is planned.
- **After the course:** The project ends with the course. Continued maintenance would need an owner, which is outside the project scope.

**Conclusion:** Operationally feasible, with user adoption as the main risk.

---

## 5.5 Schedule Feasibility

*Key question: Can the software be engineered and delivered within the deadlines?*

- Fixed deadlines: Milestone 1 in Week 4, Milestone 2 in Week 7 and Milestone 3 in Week 13.
- After Milestone 2 the team has about six weeks until Milestone 3, enough for around three 2-week Scrum sprints. Development can start earlier, in parallel with the planning documents.
- Internal gates proposed in the charter: architecture freeze (Week 8), prototype complete (Week 10) and pilot testing (Week 12).

**Risks and mitigation:**

- **Limited time of a 3-person team with other courses:** Keep the MVP to the must-have stories and protect the scope with the out-of-scope list.
- **Scope creep:** Use change control for every new request.

**Conclusion:** Feasible if the scope stays as defined in Section 4.

---

## 5.6 Summary and Conclusion

| Dimension | Main Finding | Result |
| --- | --- | --- |
| **Technical** | Standard web stack with managed services; low risk | Feasible |
| **Economic** | No cash cost; benefits are saved time and better records | Feasible |
| **Legal** | KVKK applies; manageable with data minimization, consent and access control | Feasible with conditions |
| **Operational** | Small workflow change; adoption depends on early involvement of clubs | Feasible with risk |
| **Schedule** | Realistic for a small MVP across about three sprints | Feasible with a small scope |

Overall, ClubHub is feasible for the course project. The main points to manage are KVKK compliance, user adoption and the limited time of the team. We recommend proceeding to the detailed planning phase.
