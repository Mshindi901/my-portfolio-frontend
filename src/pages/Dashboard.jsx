import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, getErrorMessage } from "../api.js";

const emptyProject = { name: "", project_url: "", description: "", collaboration: "", is_public: true };
const emptyProfile = { date_of_birth: "", github_profile: "", languages: "", skills: "" };

function toList(value) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

async function requestDashboardData() {
  const [projectResponse, profileResponse] = await Promise.all([
    api.get("/project").catch((requestError) => {
      if (requestError.response?.status === 404) return { data: { data: [] } };
      throw requestError;
    }),
    api.get("/profile"),
  ]);
  return {
    projects: projectResponse.data.data || [],
    profiles: profileResponse.data.data || [],
  };
}

function DashboardIcon({ kind }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}

function ProjectForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    const body = {
      ...form,
      collaboration: toList(form.collaboration),
    };
    try {
      await onSave(body);
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    }
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <div className="form-grid">
        <label>Project name<input value={form.name} onChange={(event) => update("name", event.target.value)} required /></label>
        <label>Project URL<input type="url" placeholder="https://" value={form.project_url} onChange={(event) => update("project_url", event.target.value)} required /></label>
      </div>
      <label>Description<textarea rows="4" value={form.description} onChange={(event) => update("description", event.target.value)} required /></label>
      <label>Tools / collaborators <span className="field-hint">(comma separated)</span><input value={form.collaboration} onChange={(event) => update("collaboration", event.target.value)} placeholder="React, Node.js, ..." /></label>
      <label className="checkbox-label"><input type="checkbox" checked={form.is_public} onChange={(event) => update("is_public", event.target.checked)} /> Show on public portfolio</label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button type="button" className="secondary-button" onClick={onCancel}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving..." : "Save project"}</button></div>
    </form>
  );
}

function ProfileForm({ profile, onSave, saving }) {
  const [form, setForm] = useState(profile ? {
    date_of_birth: profile.date_of_birth?.slice(0, 10) || "",
    github_profile: profile.github_profile || "",
    languages: (profile.languages || []).join(", "),
    skills: (profile.skills || []).join(", "),
  } : emptyProfile);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await onSave({
        ...form,
        languages: toList(form.languages),
        skills: toList(form.skills),
      });
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    }
  }

  return (
    <form className="admin-form profile-form" onSubmit={submit}>
      <div className="form-grid">
        <label>Date of birth<input type="date" value={form.date_of_birth} onChange={(event) => setForm({ ...form, date_of_birth: event.target.value })} required /></label>
        <label>GitHub profile URL<input type="url" placeholder="https://github.com/you" value={form.github_profile} onChange={(event) => setForm({ ...form, github_profile: event.target.value })} required /></label>
      </div>
      <label>Languages <span className="field-hint">(comma separated)</span><input value={form.languages} onChange={(event) => setForm({ ...form, languages: event.target.value })} required /></label>
      <label>Skills <span className="field-hint">(comma separated)</span><input value={form.skills} onChange={(event) => setForm({ ...form, skills: event.target.value })} required /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving..." : profile ? "Update profile" : "Create profile"}</button>
    </form>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [activeSection, setActiveSection] = useState("overview");
  const [dialog, setDialog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { projects: nextProjects, profiles: nextProfiles } = await requestDashboardData();
      setProjects(nextProjects);
      setProfiles(nextProfiles);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        sessionStorage.removeItem("portfolio_token");
        navigate("/login", { replace: true });
      } else {
        setError(getErrorMessage(requestError));
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;
    requestDashboardData()
      .then(({ projects: nextProjects, profiles: nextProfiles }) => {
        if (!active) return;
        setProjects(nextProjects);
        setProfiles(nextProfiles);
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.response?.status === 401) {
          sessionStorage.removeItem("portfolio_token");
          navigate("/login", { replace: true });
        } else {
          setError(getErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [navigate]);

  async function saveProject(body) {
    setSaving(true);
    try {
      if (dialog.type === "edit-project") {
        await api.put(`/project/${dialog.project.id}`, body);
        setMessage("Project updated.");
      } else {
        await api.post("/project", body);
        setMessage("Project added.");
      }
      setDialog(null);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function removeProject(project) {
    if (!window.confirm(`Delete “${project.name}”? This cannot be undone.`)) return;
    try {
      await api.delete(`/project/${project.id}`);
      setMessage("Project deleted.");
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function saveProfile(body) {
    setSaving(true);
    try {
      if (profiles[0]) {
        await api.put(`/profile/${profiles[0].id}`, body);
        setMessage("Profile updated.");
      } else {
        await api.post("/profile", body);
        setMessage("Profile created.");
      }
      setDialog(null);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function toggleProfile() {
    const profile = profiles[0];
    if (!profile) return;
    try {
      await api.put(`/profile/status/${profile.id}`, { status: profile.status === "active" ? "inactive" : "active" });
      setMessage("Profile visibility updated.");
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function removeProfile() {
    const profile = profiles[0];
    if (!profile || !window.confirm("Delete your profile details? This cannot be undone.")) return;
    try {
      await api.delete(`/profile/${profile.id}`);
      setMessage("Profile deleted.");
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  function signOut() {
    sessionStorage.removeItem("portfolio_token");
    navigate("/login", { replace: true });
  }

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link className="wordmark" to="/">M<span>.</span></Link>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="dashboard-nav" aria-label="Dashboard sections">
          {[["overview", "grid", "Overview"], ["projects", "layers", "Projects"], ["profile", "user", "Profile"]].map(([key, icon, label]) => (
            <button type="button" key={key} className={activeSection === key ? "active" : ""} onClick={() => setActiveSection(key)}>
              <DashboardIcon kind={icon} />{label}{key === "projects" && <span>{projects.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link to="/" className="sidebar-portfolio">↗ <span>View portfolio</span></Link>
          <button className="signout-button" type="button" onClick={signOut}>↗ <span>Sign out</span></button>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar"><span>ADMIN WORKSPACE <span className="topbar-dot">/</span> {activeSection.toUpperCase()}</span><div className="admin-avatar">M</div></header>
        <div className="dashboard-content">
          <div className="dashboard-title-row">
            <div><p className="eyebrow"><span className="eyebrow-line" /> YOUR PORTFOLIO, AT A GLANCE</p><h1>{activeSection === "overview" ? "Good to see you." : activeSection === "projects" ? "Your projects." : "Your profile."}</h1></div>
            {activeSection !== "profile" && <button className="primary-button" type="button" onClick={() => setDialog({ type: "new-project" })}>＋ Add project</button>}
            {activeSection === "profile" && <button className="primary-button" type="button" onClick={() => setDialog({ type: "profile" })}>{profiles[0] ? "Edit profile" : "＋ Create profile"}</button>}
          </div>
          {message && <div className="notice-success" role="status">{message}<button type="button" onClick={() => setMessage("")}>×</button></div>}
          {error && <div className="notice-error" role="alert">{error}<button type="button" onClick={() => setError("")}>×</button></div>}
          {loading ? <div className="dashboard-loading">Loading your workspace<span>...</span></div> : (
            <>
              {(activeSection === "overview" || activeSection === "projects") && (
                <>
                  {activeSection === "overview" && (
                    <div className="stats-grid">
                      <article className="stat-card"><span>TOTAL PROJECTS</span><strong>{projects.length.toString().padStart(2, "0")}</strong><small>Across your portfolio</small></article>
                      <article className="stat-card"><span>PUBLIC PROJECTS</span><strong>{projects.filter((project) => project.is_public).length.toString().padStart(2, "0")}</strong><small>Visible to visitors</small></article>
                      <article className="stat-card"><span>PROFILE STATUS</span><strong className="stat-status">{profiles[0]?.status || "Not set"}</strong><small>Portfolio profile details</small></article>
                    </div>
                  )}
                  <section className="admin-section">
                    <div className="admin-section-heading"><div><p className="eyebrow">YOUR WORK</p><h2>{activeSection === "overview" ? "Recent projects" : "All projects"} <span>({projects.length})</span></h2></div>{activeSection === "overview" && <button type="button" className="quiet-button" onClick={() => setActiveSection("projects")}>View all →</button>}</div>
                    {projects.length === 0 ? <div className="admin-empty"><strong>Your first project is waiting.</strong><span>Add a project to start shaping your portfolio.</span><button type="button" className="quiet-button" onClick={() => setDialog({ type: "new-project" })}>＋ Add a project</button></div> : (
                      <div className="project-table-wrap"><table className="project-table"><thead><tr><th>PROJECT</th><th>VISIBILITY</th><th>UPDATED</th><th /></tr></thead><tbody>
                        {[...projects].reverse().map((project) => <tr key={project.id}><td><strong>{project.name}</strong><small>{project.project_url}</small></td><td><span className={`visibility-pill ${project.is_public ? "is-public" : "is-private"}`}><i />{project.is_public ? "Public" : "Private"}</span></td><td>{project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : "—"}</td><td><div className="table-actions"><button type="button" onClick={() => setDialog({ type: "edit-project", project })}>Edit</button><button type="button" className="delete-action" onClick={() => removeProject(project)}>Delete</button></div></td></tr>)}
                      </tbody></table></div>
                    )}
                  </section>
                </>
              )}
              {activeSection === "profile" && (
                <section className="admin-section profile-management">
                  <div className="admin-section-heading"><div><p className="eyebrow">ABOUT YOU</p><h2>Profile details</h2></div>{profiles[0] && <div className="profile-actions"><button className="quiet-button" type="button" onClick={toggleProfile}>{profiles[0].status === "active" ? "Set inactive" : "Set active"}</button><button className="quiet-button danger-text" type="button" onClick={removeProfile}>Delete</button></div>}</div>
                  {profiles[0] ? <div className="profile-preview"><div className="profile-status-row"><span className={`visibility-pill ${profiles[0].status === "active" ? "is-public" : "is-private"}`}><i />{profiles[0].status}</span><a href={profiles[0].github_profile} target="_blank" rel="noreferrer">GitHub profile ↗</a></div><div className="profile-detail-grid"><div><span>DATE OF BIRTH</span><strong>{new Date(profiles[0].date_of_birth).toLocaleDateString()}</strong></div><div><span>LANGUAGES</span><strong>{(profiles[0].languages || []).join(", ")}</strong></div><div><span>SKILLS</span><strong>{(profiles[0].skills || []).join(", ")}</strong></div></div></div> : <div className="admin-empty"><strong>No profile details yet.</strong><span>Create profile details to keep your admin information organized.</span></div>}
                </section>
              )}
            </>
          )}
        </div>
      </section>

      {dialog && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null); }}>
          <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading"><div><p className="eyebrow">{dialog.type === "profile" ? "PROFILE DETAILS" : "PROJECT DETAILS"}</p><h2 id="modal-title">{dialog.type === "profile" ? profiles[0] ? "Edit profile" : "Create profile" : dialog.type === "edit-project" ? "Edit project" : "Add a project"}</h2></div><button type="button" className="modal-close" aria-label="Close dialog" onClick={() => setDialog(null)}>×</button></div>
            {dialog.type === "profile" ? <ProfileForm key={profiles[0]?.id || "new"} profile={profiles[0]} onSave={saveProfile} saving={saving} /> : <ProjectForm key={dialog.project?.id || "new"} initial={dialog.project ? { name: dialog.project.name, project_url: dialog.project.project_url, description: dialog.project.description, collaboration: (dialog.project.collaborators || []).join(", "), is_public: dialog.project.is_public } : emptyProject} onSave={saveProject} onCancel={() => setDialog(null)} saving={saving} />}
          </section>
        </div>
      )}
    </main>
  );
}
