import VeloLogo from "./VeloLogo";

const stages = [
  { title: "Shortlisted", count: "02", people: [{ initials: "AS", name: "Ananya Shah", role: "Product Designer", note: "Portfolio reviewed" }, { initials: "RK", name: "Rohan Kumar", role: "Frontend Engineer", note: "Ready for review" }] },
  { title: "Interview", count: "01", people: [{ initials: "MP", name: "Meera Patel", role: "Product Designer", note: "Today, 11:30 AM" }] },
  { title: "Offer", count: "01", people: [{ initials: "AK", name: "Arjun Kapoor", role: "HR Specialist", note: "Offer accepted" }] },
];

export default function VeloWorkspace() {
  return <div className="velo-workspace">
    <div className="velo-workspace-header"><VeloLogo /><span>Hiring workspace</span><span className="velo-team-avatar" aria-hidden="true">JD</span></div>
    <div className="velo-workspace-body">
      <div className="velo-workspace-title"><div><span>Recruitment</span><h4>A good team starts here.</h4></div><span className="velo-open-roles">3 open roles</span></div>
      <div className="velo-workspace-tabs"><strong>Hiring pipeline</strong><span>People, at every step</span></div>
      <div className="velo-hiring-board">{stages.map(stage => <div className="velo-hiring-stage" key={stage.title}>
        <div className="velo-stage-heading"><span>{stage.title}</span><span>{stage.count}</span></div>
        {stage.people.map(person => <div className="velo-candidate" key={person.name}><span className="velo-candidate-avatar" aria-hidden="true">{person.initials}</span><strong>{person.name}</strong><span className="velo-candidate-role">{person.role}</span><span className="velo-candidate-note">{person.note}</span></div>)}
      </div>)}</div>
      <div className="velo-next-interview"><span className="velo-interview-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 2v6m8-6v6M4 11h16m-11 5 2 2 4-4"/></svg></span><div><span>Up next · Design interview</span><strong>Meet Meera Patel</strong></div><span className="velo-interview-time">11:30 AM<span>Today</span></span></div>
    </div>
  </div>;
}
