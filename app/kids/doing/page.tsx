import { Calculator, Code2, Palette, PenLine, Sparkles } from "lucide-react";
import { KidsNav } from "@/components/KidsNav";
import { KidsSubmissionForm } from "@/components/KidsSubmissionForm";
import { Reveal } from "@/components/Reveal";
import { SabbathLock } from "@/components/SabbathLock";

const rewards = [
  { icon: Palette, title: "Creative thing", amount: "₦100", note: "Art, craft, music or content creation" },
  { icon: Calculator, title: "Mathematics", amount: "₦200", note: "Maths practice, problems and projects" },
  { icon: PenLine, title: "Writing", amount: "₦100", note: "Stories, articles, poems and reports" },
  { icon: Code2, title: "Computer work", amount: "₦150–₦200", note: "Digital work other than content creation" },
];

export default function DoingKidsPage() {
  return <><KidsNav /><SabbathLock>
    <section className="kids-hero doing-kids-hero"><div className="doodle d1">✦</div><div className="doodle d2">⌁</div><div className="shell"><Reveal><span className="eyebrow">Doing Kids</span><h1>Show what<br /><em>I did today.</em></h1><p>Every week is a new chance to learn, create, share and earn a reward—even when you are not finished.</p><a href="#submit" className="button dark">Send what I did</a></Reveal></div></section>
    <section className="section shell"><Reveal className="section-heading"><span className="eyebrow">Reward guide</span><h2>Your effort counts.</h2><p>Choose the category that best matches what you did.</p></Reveal><div className="reward-grid">{rewards.map(({icon: Icon, title, amount, note}, i) => <Reveal key={title} delay={i * 70} className="reward-card"><Icon /><strong>{amount}</strong><h3>{title}</h3><p>{note}</p></Reveal>)}</div><Reveal className="progress-banner"><Sparkles /><div><h3>Still working? Send it.</h3><p>You do not have to wait until it is perfect. Tell us what you have done so far and earn your reward after review.</p></div></Reveal></section>
    <section id="submit" className="form-section"><div className="shell"><Reveal><KidsSubmissionForm /></Reveal></div></section>
    <section className="section shell story-callout"><Reveal><span className="eyebrow">Young writers</span><h2>Your words belong here.</h2><p>Kids can write stories and articles for the Saturday archive. Imagination, news, poems and devotionals—we want to read them.</p><a className="text-link" href="/archive">See the archive</a></Reveal></section>
  </SabbathLock></>;
}
