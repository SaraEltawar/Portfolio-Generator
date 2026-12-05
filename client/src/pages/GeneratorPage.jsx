import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { draftProblem, emptyPortfolio, usePortfolioDraft } from "../hooks/usePortfolioDraft.js";
import { useSavedPortfolios } from "../hooks/useSavedPortfolios.js";
import { createPortfolio, deletePortfolio, downloadPortfolioHtml, fetchGithubPortfolio, updatePortfolio } from "../services/api.js";
import { artCss } from "../utils/art.js";
import Header from "../components/Header.jsx";
import GithubImportForm from "../components/GithubImportForm.jsx";
import ThemePicker from "../components/ThemePicker.jsx";
import DetailsEditor from "../components/DetailsEditor.jsx";
import SocialLinksEditor from "../components/SocialLinksEditor.jsx";
import ContactEditor from "../components/ContactEditor.jsx";
import ProjectsEditor from "../components/ProjectsEditor.jsx";
import PortfolioPreview from "../components/PortfolioPreview.jsx";
import SavedPortfolios from "../components/SavedPortfolios.jsx";

export default function GeneratorPage() {
  const { user, signOut } = useAuth();
  const { portfolio, setPortfolio, set, setContact, setLink, setProject, visibleLinks, contact, hasContact } = usePortfolioDraft();
  const { saved, reload } = useSavedPortfolios(user);

  const [mode, setMode] = useState("github");
  const [username, setUsername] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageJobs, setImageJobs] = useState(0);
  const [currentId, setCurrentId] = useState(null);
  const [note, setNote] = useState("");

  const imageBusy = delta => setImageJobs(n => Math.max(0, n + delta));

  async function loadGithub(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const imported = await fetchGithubPortfolio(username.trim());
      setPortfolio(current => ({ ...imported, theme: current.theme }));
      setCurrentId(null);
    } catch (x) {
      setErr(x.message);
    } finally {
      setLoading(false);
    }
  }

  async function savePortfolio() {
    setErr("");
    setNote("");
    const problem = draftProblem(portfolio);
    if (problem) {
      setErr(problem);
      return;
    }
    try {
      const result = currentId ? await updatePortfolio(currentId, portfolio) : await createPortfolio(portfolio);
      setCurrentId(result.id);
      setNote("Saved");
      await reload();
    } catch (x) {
      setErr(x.message);
    }
  }

  function openSaved(item) {
    setPortfolio({ ...emptyPortfolio, ...item.data });
    setCurrentId(item.id);
    setNote("");
    setErr("");
    window.scrollTo({ top: 0 });
  }

  async function removeSaved(id) {
    try {
      await deletePortfolio(id);
      if (id === currentId) setCurrentId(null);
      await reload();
    } catch (x) {
      setErr(x.message);
    }
  }

  async function exportHtml() {
    setErr("");
    const problem = draftProblem(portfolio);
    if (problem) {
      setErr(problem);
      return;
    }
    try {
      const blob = await downloadPortfolioHtml(portfolio);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "portfolio.html";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (x) {
      setErr(x.message);
    }
  }

  async function handleSignOut() {
    await signOut();
    setCurrentId(null);
    setNote("");
    setErr("");
  }

  return (
    <div className="wrap">
      <style>{artCss}</style>
      <Header user={user} onSignIn={() => { window.location.hash = "#/auth"; }} onSignOut={handleSignOut} />
      <div className="tabs">
        <button className={mode === "github" ? "on" : ""} onClick={() => setMode("github")}>From GitHub</button>
        <button className={mode === "manual" ? "on" : ""} onClick={() => setMode("manual")}>Manual</button>
      </div>
      {mode === "github" && (
        <GithubImportForm username={username} onUsernameChange={setUsername} onSubmit={loadGithub} loading={loading} busy={imageJobs > 0} />
      )}
      {err && <p className="err" role="alert">{err}</p>}
      <div className="grid">
        <div className="form">
          <ThemePicker value={portfolio.theme} name={portfolio.name} onChange={value => set("theme", value)} />
          <DetailsEditor portfolio={portfolio} set={set} imageBusy={imageBusy} />
          <SocialLinksEditor
            links={portfolio.links}
            onLinkChange={setLink}
            onAdd={() => set("links", [...portfolio.links, { label: "", url: "" }])}
            onRemove={i => set("links", portfolio.links.filter((_, j) => j !== i))}
          />
          <ContactEditor contact={contact} onContactChange={setContact} />
          <ProjectsEditor
            projects={portfolio.projects}
            onProjectChange={setProject}
            onAdd={() => set("projects", [...portfolio.projects, { name: "", description: "", url: "", image: "", tags: [] }])}
            onRemove={i => set("projects", portfolio.projects.filter((_, j) => j !== i))}
            imageBusy={imageBusy}
            imageJobs={imageJobs}
          />
        </div>
        <PortfolioPreview
          portfolio={portfolio}
          contact={contact}
          hasContact={hasContact}
          visibleLinks={visibleLinks}
          imageJobs={imageJobs}
          user={user}
          currentId={currentId}
          note={note}
          onExport={exportHtml}
          onSave={savePortfolio}
        />
      </div>
      {user && <SavedPortfolios saved={saved} imageJobs={imageJobs} onOpen={openSaved} onDelete={removeSaved} />}
    </div>
  );
}
