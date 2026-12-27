import Link from "next/link";
import { Images } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { getKidsContent } from "@/lib/kids-content";

export const dynamic = "force-dynamic";

export default async function KidsArchivePage() {
  const content = await getKidsContent();
  const kid = content.find((item) => item.kind === "kid-of-day");
  const gallery = content.filter((item) => item.kind === "gallery");
  const stories = content.filter((item) => item.kind === "story");
  return <><section className="kids-archive-hero">{kid?.imageUrl && <img src={kid.imageUrl} alt="" />}<div className="archive-hero-shade" /><div className="shell"><Reveal><span className="archive-kicker">Kid of the Day</span><h1>{kid?.title || "A star is growing in Azumini."}</h1><p>{kid?.caption || "This space is ready for the next child celebrated by the archive admin."}</p>{kid?.childName && <strong>{kid.childName}</strong>}</Reveal></div></section><section className="section shell"><Reveal className="archive-section-title"><Images /><div><span className="eyebrow">Saturday gallery</span><h2>Little moments. Big memories.</h2></div></Reveal>{gallery.length ? <div className="kids-gallery">{gallery.map((item, index) => <Reveal key={String(item._id)} delay={(index % 4) * 60} className="gallery-item">{item.imageUrl && <img src={item.imageUrl} alt="" />}<div><h3>{item.title}</h3><p>{item.caption}</p></div></Reveal>)}</div> : <div className="archive-empty">Admin photos and captions will appear here.</div>}<Reveal className="archive-story-link"><div><span className="eyebrow">Words from Doing Kids</span><h2>{stories.length} {stories.length === 1 ? "story" : "stories"} in the library</h2><p>Read stories, poems and articles submitted by children and approved by the admin.</p></div><Link className="button dark" href="/archive/kids/stories">Read all Kids stories</Link></Reveal></section></>;
}
