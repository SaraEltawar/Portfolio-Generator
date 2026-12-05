import ImagePicker from "./ImagePicker.jsx";
import SkillsInput from "./SkillsInput.jsx";

export default function DetailsEditor({ portfolio, set, imageBusy }) {
  return (
    <>
      <h2 style={{ marginTop: "2rem" }}>Details</h2>
      <ImagePicker value={portfolio.avatar} kind="avatar" label="Profile photo" onChange={value => set("avatar", value)} onBusy={imageBusy} />
      <label>Name</label>
      <input value={portfolio.name} onChange={e => set("name", e.target.value)} />
      <label>Title</label>
      <input value={portfolio.title} onChange={e => set("title", e.target.value)} />
      <label>Bio</label>
      <textarea rows={4} value={portfolio.bio} onChange={e => set("bio", e.target.value)} />
      <label>Skills / languages<small>Comma separated. A GitHub import fills this from repo languages, which says nothing about proficiency.</small></label>
      <SkillsInput value={portfolio.skills} onChange={value => set("skills", value)} />
    </>
  );
}
