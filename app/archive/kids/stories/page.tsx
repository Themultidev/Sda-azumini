import { Reveal } from "@/components/Reveal";
import { getKidsContent } from "@/lib/kids-content";

export const dynamic = "force-dynamic";
export default async function KidsStoriesPage() {
  const stories = await getKidsContent("story");
  return <><section className="stories-hero"><div className="shell"><Reveal><span className="eyebrow light">Azumini Doing Kids</span><h1>Every story<br />has a voice.</h1><p>Stories, poems and articles written—and sometimes read aloud—by our children.</p></Reveal></div></section><section className="section shell">{stories.length ? <div className="all-stories">{stories.map((story, index) => <Reveal key={String(story._id)} delay={(index % 3) * 60} className="full-story-card">{story.imageUrl && <img src={story.imageUrl} alt="" />}<div><span>{story.childName || "Azumini Kids"}</span><h2>{story.title}</h2><p>{story.body || story.caption}</p>{story.audioUrl && <audio controls src={story.audioUrl} />}{story.pdfUrl && <a className="text-link" href={story.pdfUrl}>Read the PDF</a>}</div></Reveal>)}</div> : <div className="archive-empty">No stories have been published yet. The admin can publish approved Doing Kids submissions here.</div>}</section></>;
}
