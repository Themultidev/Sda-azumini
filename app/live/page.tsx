import { Clock, Radio, Volume2 } from "lucide-react";
import { Reveal } from "@/components/Reveal";

export default function LivePage() {
 const embed = process.env.NEXT_PUBLIC_LIVE_EMBED_URL;
 return <><section className="live-page"><div className="shell"><Reveal><div className="live-heading"><span className="live-badge"><i /> Live Sabbath</span><h1>Worship with us,<br />wherever you are.</h1><p>Watch the sermon and the complete Sabbath programme from Seventh-day Adventist Church Azumini.</p></div></Reveal><Reveal delay={100}><div className="broadcast-frame">{embed ? <iframe src={embed} title="SDA Church Azumini live broadcast" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /> : <div className="broadcast-placeholder"><Radio size={64} /><h2>The broadcast will appear here.</h2><p>Add your YouTube live embed URL to <code>NEXT_PUBLIC_LIVE_EMBED_URL</code>.</p></div>}</div></Reveal><div className="broadcast-info"><div><Clock /><span><strong>Sabbath School</strong> 9:00 AM</span></div><div><Volume2 /><span><strong>Divine Service</strong> 11:00 AM</span></div><p>Broadcast runs through the Sabbath programme.</p></div></div></section></>;
}
