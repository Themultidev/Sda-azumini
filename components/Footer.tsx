import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return <footer><div className="shell footer-grid">
    <div><Image className="footer-logo" src="/brand/adventist-logo.svg" alt="Seventh-day Adventist Church" width={210} height={58} /><h3>Azumini</h3><p>A warm church family growing in Jesus and serving our community.</p></div>
    <div><h4>Gather with us</h4><p>Sabbath School — Saturday, 9:00 AM</p><p>Divine Service — Saturday, 11:00 AM</p></div>
    <div><h4>Explore</h4><Link href="/adults">Adults</Link><Link href="/kids">Kids</Link><Link href="/archive/kids">Kids archive</Link><Link href="/live">Watch live</Link></div>
  </div><div className="shell footer-bottom">© {new Date().getFullYear()} Seventh-day Adventist Church Azumini</div></footer>;
}
