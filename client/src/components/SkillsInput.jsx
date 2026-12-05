import { useEffect, useState } from "react";

// Keeps what you type (including commas and spaces) in local text, and sends the parsed list up.
export default function SkillsInput({ value, onChange }) {
  const parse = text => text.split(",").map(s => s.trim()).filter(Boolean);
  const [text, setText] = useState((value || []).join(", "));

  useEffect(() => {
    if (parse(text).join("\u0001") !== (value || []).join("\u0001")) setText((value || []).join(", "));
  }, [value]);

  return <input value={text} onChange={e => { setText(e.target.value); onChange(parse(e.target.value)); }} />;
}
