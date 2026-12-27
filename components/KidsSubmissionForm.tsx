"use client";

import { useMemo, useState, type FormEvent } from "react";
import { CheckCircle2, Gift, Loader2 } from "lucide-react";
import { calculateReward, rewardRules, type RewardCategory } from "@/lib/rewards";

export function KidsSubmissionForm() {
  const [category, setCategory] = useState<RewardCategory>("creative");
  const [level, setLevel] = useState("advanced");
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const reward = useMemo(() => calculateReward(category, level), [category, level]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setState("loading");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/submissions", { method: "POST", body: data });
    setState(response.ok ? "success" : "error");
    if (response.ok) event.currentTarget.reset();
  }
  if (state === "success") return <div className="form-success"><CheckCircle2 size={48} /><h3>Brilliant work!</h3><p>Your entry has been sent for review. Your reward is <strong>₦{reward}</strong>.</p><button onClick={() => setState("idle")} className="button secondary">Send another</button></div>;
  return <form onSubmit={submit} className="submission-form">
    <div className="form-heading"><div><span className="eyebrow">Weekly check-in</span><h2>What did you do today?</h2></div><div className="reward-preview"><Gift /><span>Your reward</span><strong>₦{reward}</strong></div></div>
    <p className="form-intro">Start with “My name is…” and tell us what you made or learned. Not finished yet? Send it anyway—you still deserve to celebrate your progress.</p>
    <div className="field-grid"><label>Your name<input name="name" required placeholder="My name is…" /></label><label>Type of work<select name="category" value={category} onChange={e => setCategory(e.target.value as RewardCategory)}>{Object.entries(rewardRules).map(([key, rule]) => <option key={key} value={key}>{rule.label} — up to ₦{rule.amount}</option>)}</select></label></div>
    {category === "computer" && <label>Computer work level<select name="computerLevel" value={level} onChange={e => setLevel(e.target.value)}><option value="basic">Basic task — ₦150</option><option value="advanced">Advanced task — ₦200</option></select><small>Content creation belongs under Creative work.</small></label>}
    {category === "writing" && <label>What did you write?<select name="writingType"><option value="story">Story</option><option value="article">Article</option><option value="poem">Poem</option><option value="devotional">Devotional</option></select></label>}
    <label>Tell us what you did<textarea name="description" required rows={6} placeholder="This is what I have done today…" /></label>
    <div className="field-grid"><label>Progress<select name="status"><option value="finished">I finished it</option><option value="in-progress">I am still working on it</option></select></label><label>Link to your work (optional)<input name="workUrl" type="url" placeholder="https://…" /></label></div>
    <div className="upload-grid"><label>Picture, PDF or project file<input name="workFile" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" /><small>Take a clear picture or attach the PDF. Maximum 15 MB.</small></label><label>Voice note {category === "writing" || category === "computer" ? "(required)" : "(optional)"}<input name="voiceNote" type="file" accept="audio/*" capture required={category === "writing" || category === "computer"} /><small>{category === "writing" ? "Read your story aloud." : category === "computer" ? "Explain what you made, what it does, or what you plan for it to do." : "Tell us about your work."}</small></label></div>
    <div className="form-note"><strong>Doing Kids is open:</strong> Saturday 6:00 PM to Friday 5:59 PM. It rests during Sabbath—from Friday 6:00 PM until Saturday 5:59 PM. A church leader reviews entries before rewards are confirmed.</div>
    <button className="button primary submit-button" disabled={state === "loading"}>{state === "loading" ? <><Loader2 className="spin" /> Sending…</> : <>Send my work · ₦{reward}</>}</button>
    {state === "error" && <p className="error">We could not send this yet. Check the MongoDB connection and try again.</p>}
  </form>;
}
