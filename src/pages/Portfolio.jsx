import { useEffect, useState } from "react";
import { api, getErrorMessage } from "../api.js";

function ArrowIcon({ diagonal = false }) {
  return diagonal ? (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M3.5 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ProjectCard({ project, index }) {
  const tags = Array.isArray(project.collaborators) ? project.collaborators : [];
  return (
    <article className={`project-card project-card-${index % 3}`}>
      <div className="project-card-top">
        <span className="project-index">0{index + 1}</span>
        <a href={project.project_url} target="_blank" rel="noreferrer" aria-label={`Open ${project.name}`}>
          <ArrowIcon diagonal />
        </a>
      </div>
      <div className="project-art" aria-hidden="true">
        <span className="art-orbit orbit-one" />
        <span className="art-orbit orbit-two" />
        <span className="art-core">{project.name?.slice(0, 1)?.toUpperCase() || "P"}</span>
        <span className="art-spark spark-one">✳</span>
        <span className="art-spark spark-two">✦</span>
      </div>
      <div className="project-card-content">
        <div className="project-heading">
          <h3>{project.name}</h3>
          <a className="text-link" href={project.project_url} target="_blank" rel="noreferrer">
            View project <ArrowIcon diagonal />
          </a>
        </div>
        <p>{project.description}</p>
        {tags.length > 0 && (
          <div className="tag-row">
            {tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
          </div>
        )}
      </div>
    </article>
  );
}

export default function Portfolio() {
  const [projects, setProjects] = useState([]);
  const [projectState, setProjectState] = useState("loading");
  const [profile, setProfile] = useState(null);
  const [profileState, setProfileState] = useState("loading");

  useEffect(() => {
    let active = true;
    api.get("/project")
      .then(({ data }) => {
        if (!active) return;
        const publicProjects = (data.data || []).filter((project) => project.is_public);
        setProjects(publicProjects);
        setProjectState("ready");
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 404) {
          setProjects([]);
          setProjectState("ready");
        } else {
          setProjectState(getErrorMessage(error));
        }
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    api.get("/profile/public")
      .then(({ data }) => {
        if (!active) return;
        setProfile(data.data);
        setProfileState("ready");
      })
      .catch((error) => {
        if (!active) return;
        setProfileState(getErrorMessage(error));
      });
    return () => { active = false; };
  }, []);

  return (
    <main className="portfolio-page">
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Home">M<span>.</span></a>
        <nav className="portfolio-nav" aria-label="Main navigation">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="availability" href="#contact"><span /> Available for work</a>
      </header>

      <section className="hero-section" id="home">
        <div className="hero-copy">
          <p className="eyebrow fade-up"><span className="eyebrow-line" /> BACKEND ENGINEER · SYSTEMS DEVELOPER · CYBERSECURITY TECHNICIAN</p>
          <h1 className="hero-title fade-up delay-one">
            Hey, my name is <span>Emmanuel.</span>
          </h1>
          <p className="hero-tagline fade-up delay-two">I build resilient systems with <span>purpose.</span></p>
          <div className="hero-bottom fade-up delay-two">
            <p>I’m a backend engineer and systems developer, and I also work as a cybersecurity technician. I build dependable services with security considered from the start.</p>
            <a className="round-link" href="#work" aria-label="Explore selected work"><ArrowIcon /></a>
          </div>
          <div className="hero-meta fade-up delay-three">
            <span>BASED ON EARTH · WORKING EVERYWHERE</span>
            <span>SCROLL TO EXPLORE ↓</span>
          </div>
        </div>
        <div className="hero-portrait">
          <div className="portrait-frame">
            <img src="/me.jpg" alt="Portrait of the portfolio owner" />
            <div className="portrait-label"><span>THE PERSON BEHIND THE PIXELS</span><strong>Nice to meet you.</strong></div>
          </div>
          <div className="portrait-decoration" aria-hidden="true">M<span>.</span></div>
          <span className="portrait-caption">DESIGNING & BUILDING WITH INTENTION</span>
        </div>
        <div className="hero-scroll" aria-hidden="true"><span /></div>
      </section>

      <section className="work-section section-wrap" id="work">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" /> A FEW THINGS I’VE MADE</p>
            <h2>Selected <span>work</span></h2>
          </div>
          <p className="section-aside">Curiosity turned into<br />something you can click.</p>
        </div>
        {projectState === "loading" && <div className="empty-state">Finding the good stuff<span className="loading-dots">...</span></div>}
        {projectState !== "loading" && projectState !== "ready" && (
          <div className="empty-state error-state">
            <strong>Projects are taking a breather.</strong>
            <span>{projectState}</span>
          </div>
        )}
        {projectState === "ready" && projects.length === 0 && (
          <div className="empty-state">New projects are on their way. Check back soon.</div>
        )}
        {projectState === "ready" && projects.length > 0 && (
          <div className="project-grid">
            {projects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
          </div>
        )}
      </section>

      <section className="about-section" id="about">
        <div className="section-wrap about-inner">
          <p className="eyebrow"><span className="eyebrow-line" /> A LITTLE ABOUT ME</p>
          <div className="about-copy">
            <h2>Good work starts with <span>good questions.</span></h2>
            <p>I’m a backend engineer and systems developer with a cybersecurity technician’s eye for detail. I enjoy designing dependable systems, building useful services, and making security part of the solution from day one.</p>
            <div className="profile-facts" aria-live="polite">
              {profileState === "loading" && <p className="profile-facts-message">Loading profile details…</p>}
              {profileState !== "loading" && profileState !== "ready" && (
                <p className="profile-facts-message">Profile details are temporarily unavailable.</p>
              )}
              {profileState === "ready" && profile && (
                <>
                  <div className="profile-fact"><span>AGE</span><strong>{profile.age === null ? "—" : `${profile.age} years`}</strong></div>
                  <div className="profile-fact"><span>LANGUAGES</span><strong>{profile.languages?.join(", ") || "—"}</strong></div>
                  <div className="profile-fact"><span>SKILLS</span><strong>{profile.skills?.join(", ") || "—"}</strong></div>
                </>
              )}
              {profileState === "ready" && !profile && (
                <p className="profile-facts-message">Profile details will appear here soon.</p>
              )}
            </div>
          </div>
          <div className="about-note"><span>MY APPROACH</span><strong>Stay curious.<br />Make it matter.</strong><span>✳</span></div>
        </div>
      </section>

      <footer className="contact-section section-wrap" id="contact">
        <p className="eyebrow"><span className="eyebrow-line" /> HAVE SOMETHING IN MIND?</p>
        <div className="contact-row">
          <h2>Let’s make<br /><span>it happen.</span></h2>
          <a className="contact-link" href="#work">Explore selected work <ArrowIcon diagonal /></a>
        </div>
        <div className="footer-bottom">
          <a className="wordmark" href="#home">M<span>.</span></a>
          <span>MADE WITH INTENTION · © {new Date().getFullYear()}</span>
          <a href="#home">BACK TO TOP ↑</a>
        </div>
      </footer>
    </main>
  );
}
