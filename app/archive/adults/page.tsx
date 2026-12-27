import { Reveal } from "@/components/Reveal";

const items = [
 ["Saturday worship", "Community", "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1200&q=85"],
 ["Learning together", "Bible study", "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=1200&q=85"],
 ["Serving Azumini", "Community", "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=85"],
 ["Fellowship and faith", "Church life", "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=85"],
];

export default function AdultsArchivePage() {
  return <><section className="archive-intro adult-archive-intro"><div className="shell"><Reveal><span className="eyebrow light">Adults archive</span><h1>Faith lived<br /><em>together.</em></h1><p>Worship, programmes and community memories from Seventh-day Adventist Church Azumini.</p></Reveal></div></section><section className="section shell"><div className="archive-grid">{items.map(([title, tag, image], i) => <Reveal key={title} delay={i * 70} className="archive-card"><img src={image} alt="" /><div><span>{tag}</span><h2>{title}</h2><p>Adults archive · Azumini</p></div></Reveal>)}</div></section></>;
}
