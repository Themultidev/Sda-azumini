import Link from "next/link";
import { Users, Shapes } from "lucide-react";
import { Reveal } from "@/components/Reveal";

export default function ArchivePage() {
  return <><section className="archive-hub-hero"><div className="shell"><Reveal><span className="eyebrow light">Azumini archives</span><h1>Every generation<br />has a story.</h1><p>Choose an archive to explore worship, community life, children’s creativity and the moments we share.</p></Reveal></div></section><section className="section shell archive-portals"><Reveal className="archive-portal adult-archive-portal"><Users /><span>Community & worship</span><h2>Adults<br />Archive</h2><p>Sabbath worship, church programmes, community events and memories from Azumini.</p><Link href="/archive/adults">Open Adults Archive</Link></Reveal><Reveal delay={100} className="archive-portal kids-archive-portal"><Shapes /><span>Pictures & creativity</span><h2>Kids<br />Archive</h2><p>Kid of the Day, Saturday photographs, stories, poems and Doing Kids creations.</p><Link href="/archive/kids">Open Kids Archive</Link></Reveal></section></>;
}
