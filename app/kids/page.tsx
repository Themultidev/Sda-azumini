import Link from "next/link";
import { BookHeart, BookOpen, Music2, Palette, Users } from "lucide-react";
import { KidsNav } from "@/components/KidsNav";
import { Reveal } from "@/components/Reveal";
import { getKidsContent } from "@/lib/kids-content";

export const dynamic = "force-dynamic";

const moments = [
  { icon: Music2, title: "Sing with joy", text: "Praise, action songs and music made for young hearts." },
  { icon: BookHeart, title: "Meet Jesus", text: "Bible stories that make faith clear, warm and memorable." },
  { icon: Palette, title: "Create together", text: "Hands-on Sabbath activities, crafts and thoughtful play." },
  { icon: Users, title: "Make friends", text: "A safe church family where every child is known and welcomed." },
];

export default async function KidsPage() {
  const spiritual = await getKidsContent("spiritual");
  const stories = await getKidsContent("story");
  const featuredStories = stories.filter((story) => story.featured).slice(0, 3);
  return <>
    <KidsNav />
    <section className="kids-hero sabbath-kids-hero"><div className="doodle d1">✦</div><div className="doodle d2">⌁</div><div className="shell"><Reveal><span className="eyebrow">Sabbath Kids · Active page</span><h1>Rest. Worship.<br /><em>Wonder.</em></h1><p>Sabbath is our special time to meet Jesus, sing together, learn from the Bible and enjoy our church family.</p><Link href="/kids/doing" className="button dark">Visit Doing Kids</Link></Reveal></div></section>
    <section className="section shell"><Reveal className="section-heading"><span className="eyebrow">Every Sabbath</span><h2>A beautiful day for kids.</h2><p>Children have their own space to learn, participate and grow in faith.</p></Reveal><div className="sabbath-moments">{moments.map(({ icon: Icon, title, text }, index) => <Reveal key={title} delay={index * 70} className="sabbath-moment"><Icon /><h3>{title}</h3><p>{text}</p></Reveal>)}</div></section>
    <section className="kids-main-stories"><div className="shell"><Reveal className="archive-section-title"><BookOpen /><div><span className="eyebrow light">From our young writers</span><h2>Three stories we love.</h2></div></Reveal>{featuredStories.length ? <div className="three-stories">{featuredStories.map((story, index) => <Reveal key={String(story._id)} delay={index * 80} className="story-feature">{story.imageUrl && <img src={story.imageUrl} alt="" />}<span>{story.childName || "Azumini Doing Kids"}</span><h3>{story.title}</h3><p>{story.caption}</p>{story.audioUrl && <audio controls src={story.audioUrl} />}</Reveal>)}</div> : <div className="archive-empty dark-empty">The three stories selected and featured by the admin will appear here.</div>}<Reveal className="more-stories"><p>See Kid of the Day, Saturday pictures and more creative work from Azumini Kids.</p><Link className="button primary" href="/archive/kids">Explore the complete Kids Archive</Link></Reveal></div></section>
    {spiritual.length > 0 && <section className="spiritual-stories"><div className="shell"><Reveal className="section-heading"><span className="eyebrow light">Lessons from our children</span><h2>Faith stories for Sabbath.</h2><p>Spiritual stories selected by our Kids leaders for their lessons and hope.</p></Reveal><div className="spiritual-grid">{spiritual.slice(0, 3).map((story) => <article key={String(story._id)}>{story.imageUrl && <img src={story.imageUrl} alt="" />}<div><span>{story.childName || "Azumini Kids"}</span><h3>{story.title}</h3><p>{story.lesson || story.caption}</p>{story.audioUrl && <audio controls src={story.audioUrl} />}</div></article>)}</div></div></section>}
    <section className="kids-sabbath-band"><div className="shell"><Reveal><span className="eyebrow light">Sabbath School</span><h2>Saturday<br />9:00 AM</h2><p>Bring your Bible, your questions and your biggest smile.</p></Reveal><Reveal delay={100}><div className="sabbath-photo" /></Reveal></div></section>
    <section className="section shell story-callout"><Reveal><span className="eyebrow">After Sabbath</span><h2>Did you make something this week?</h2><p>Doing Kids is where you share your maths, writing, art or computer work and earn a reward. It opens every Saturday at 6:00 PM.</p><div className="callout-actions"><Link className="button primary" href="/kids/doing">Go to Doing Kids</Link><Link className="button secondary" href="/archive/kids">Kids archive</Link></div></Reveal></section>
  </>;
}
