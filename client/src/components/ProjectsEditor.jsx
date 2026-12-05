import ImagePicker from "./ImagePicker.jsx";

export default function ProjectsEditor({ projects, onProjectChange, onAdd, onRemove, imageBusy, imageJobs }) {
  return (
    <>
      <h2 style={{ marginTop: "2rem" }}>Projects</h2>
      {projects.map((project, i) => (
        <div className="proj" key={i}>
          <ImagePicker value={project.image || ""} kind="project" label={"Project image " + (i + 1)} onChange={value => onProjectChange(i, "image", value)} onBusy={imageBusy} />
          <input placeholder="Name" value={project.name} onChange={e => onProjectChange(i, "name", e.target.value)} />
          <input placeholder="URL" value={project.url || ""} onChange={e => onProjectChange(i, "url", e.target.value)} />
          <textarea rows={2} placeholder="Description" value={project.description} onChange={e => onProjectChange(i, "description", e.target.value)} />
          <div><button className="ghost danger" disabled={imageJobs > 0} onClick={() => onRemove(i)}>Remove</button></div>
        </div>
      ))}
      <button className="ghost" disabled={imageJobs > 0 || projects.length >= 20} onClick={onAdd}>Add project</button>
    </>
  );
}
