import { useState } from "react";
import { Home, Users, CalendarDays, BookOpen, Images, Mail, Menu, X, ArrowUpRight, Scale, GraduationCap, Handshake, Landmark } from "lucide-react";
import JusticeScene from "./JusticeScene.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const nav = [
  ["Home", "#home", Home], ["About", "#about", Landmark], ["Events", "#events", CalendarDays],
  ["Membership", "#membership", Users], ["Resources", "#resources", BookOpen], ["Gallery", "#gallery", Images], ["Contact", "#contact", Mail]
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("Home");
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "UBLS website enquiry", message: "" });
  const [status, setStatus] = useState("");
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setStatus("Sending your message…");
    try {
      const response = await fetch(`${API}/inquiries`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!response.ok) throw new Error("The message could not be sent.");
      setStatus("Thank you. Your message has been sent to the UBLS team.");
      setForm({ name: "", email: "", phone: "", subject: "UBLS website enquiry", message: "" });
    } catch (err) { setStatus(`${err.message} Please ensure the website API is running.`); }
  }
  const go = label => { setActive(label); setMenuOpen(false); };
  return <div className="site-shell">
    <aside className={`glass-sidebar ${menuOpen ? "sidebar-open" : ""}`} aria-label="Main navigation">
      <a className="brand" href="#home" onClick={() => go("Home")}><span className="brand-mark"><Scale size={31}/></span><strong>UBLS</strong><small>UNIVERSITY OF BOTSWANA<br/>LAW SOCIETY</small></a>
      <div className="sidebar-rule" />
      <nav className="side-nav">{nav.map(([label, href, Icon]) => <a key={label} className={active === label ? "side-link selected" : "side-link"} href={href} onClick={() => go(label)}><Icon size={18}/><span>{label}</span></a>)}</nav>
      <a className="join-side" href="#membership" onClick={() => go("Membership")}>Join UBLS <ArrowUpRight size={15}/></a>
      <div className="side-social"><span>ADVOCACY · LEADERSHIP · JUSTICE</span></div>
      <button className="mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X/></button>
    </aside>
    <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button>
    <main className="page-content">
      <section className="hero" id="home">
        <div className="hero-topline"><span>UNIVERSITY OF BOTSWANA</span><span className="topline-dot"/> <span>LAW SOCIETY</span></div>
        <div className="hero-copy"><p className="eyebrow">ADVOCACY <i/> LEADERSHIP <i/> JUSTICE</p><h1>Empowering<br/>the <em>next generation</em><br/>of legal minds.</h1><p className="intro">A student-led community advancing legal knowledge, academic excellence, leadership and a passion for justice.</p><div className="hero-actions"><a className="gold-button" href="#about">Discover UBLS <ArrowUpRight size={15}/></a><a className="quiet-link" href="#membership">Become a member <span>↗</span></a></div></div>
        <JusticeScene/>
        <div className="hero-foot"><span>01 / THE UBLS EXPERIENCE</span><span className="scroll-cue">SCROLL TO EXPLORE <b>↓</b></span></div>
        <div className="hero-glow-line"/>
      </section>
      <section className="values-strip"><div><Users/><span>STUDENT COMMUNITY</span></div><div><Scale/><span>LEGAL EDUCATION</span></div><div><Handshake/><span>NETWORKING</span></div><div><GraduationCap/><span>PROFESSIONAL GROWTH</span></div></section>
      <section className="about-section" id="about"><div className="section-kicker">01 / WHO WE ARE</div><div className="about-grid"><div><p className="eyebrow">OUR PURPOSE</p><h2>A society built on<br/><em>knowledge and justice.</em></h2></div><div className="about-text"><p>The University of Botswana Law Society brings law students together to learn, lead, collaborate and engage with the legal profession. It creates opportunities to develop practical skills, explore important legal issues and contribute meaningfully to the community.</p><a className="line-link" href="#events">Explore our activities <ArrowUpRight size={15}/></a></div></div></section>
      <section className="events-section" id="events"><div className="section-head"><div><p className="eyebrow">02 / LEARN. ENGAGE. PARTICIPATE.</p><h2>Experiences that<br/><em>shape advocates.</em></h2></div><span className="section-note">From academic competitions to conversations with legal professionals, discover opportunities to grow beyond the classroom.</span></div><div className="event-grid"><article className="event-card event-feature"><div className="event-visual moot-visual"><Scale size={48}/><span>MOOT COURT</span></div><div className="event-meta">ADVOCACY & ORAL ARGUMENT</div><h3>Moot court competitions</h3><p>Build confidence in legal research, written submissions and courtroom advocacy.</p></article><article className="event-card"><div className="event-visual forum-visual"><Users size={42}/></div><div className="event-meta">DISCUSSION & DEBATE</div><h3>Legal workshops</h3><p>Engage with legal topics, new perspectives and practical skills.</p></article><article className="event-card"><div className="event-visual network-visual"><Handshake size={42}/></div><div className="event-meta">CAREER & COMMUNITY</div><h3>Networking events</h3><p>Connect with fellow students, alumni and members of the legal profession.</p></article></div></section>
      <section className="membership-section" id="membership"><div className="membership-art"><div className="membership-orbit"/><Scale size={76}/><span>YOUR JOURNEY IN LAW</span></div><div className="membership-copy"><p className="eyebrow">03 / BE PART OF THE COMMUNITY</p><h2>Make your mark<br/><em>beyond the classroom.</em></h2><p>Connect with fellow law students, take part in society activities and develop skills that will support your journey into the legal profession.</p><a className="gold-button" href="#contact">Enquire about membership <ArrowUpRight size={15}/></a></div></section>
      <section className="resources-section" id="resources"><div><p className="eyebrow">04 / LEARN AND GROW</p><h2>Resources for your<br/><em>legal journey.</em></h2><p>Explore study support, legal learning opportunities, society announcements and useful resources for law students.</p></div><div className="resource-list"><a href="#contact"><span>01</span><b>Academic support & study resources</b><ArrowUpRight/></a><a href="#events"><span>02</span><b>Competitions and development opportunities</b><ArrowUpRight/></a><a href="#contact"><span>03</span><b>Society news and announcements</b><ArrowUpRight/></a></div></section>
      <section className="gallery-section" id="gallery"><div className="gallery-title"><p className="eyebrow">05 / MOMENTS THAT INSPIRE</p><h2>UBLS in <em>action.</em></h2><p>Highlights from student activities, moot courts and the wider UB Law community.</p></div><div className="gallery-placeholder"><div><Scale size={38}/><span>MOOT COURT & ADVOCACY</span></div><div><Users size={38}/><span>STUDENT COMMUNITY</span></div><div><GraduationCap size={38}/><span>LEARNING & LEADERSHIP</span></div></div></section>
      <section className="contact-section" id="contact"><div className="contact-copy"><p className="eyebrow">06 / GET IN TOUCH</p><h2>Let's start<br/><em>a conversation.</em></h2><p>Have a question about UBLS, membership or upcoming activities? Send the society a message.</p><span>University of Botswana · Gaborone, Botswana</span></div><form className="contact-form" onSubmit={submit}><div className="form-row"><label>FULL NAME<input required name="name" value={form.name} onChange={update} placeholder="Your name"/></label><label>EMAIL ADDRESS<input required type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com"/></label></div><label>PHONE (OPTIONAL)<input name="phone" value={form.phone} onChange={update} placeholder="+267 …"/></label><label>MESSAGE<textarea required rows="4" name="message" value={form.message} onChange={update} placeholder="How can we help?"/></label><button className="gold-button" type="submit">Send message <ArrowUpRight size={15}/></button>{status && <p className="form-status" role="status">{status}</p>}</form></section>
      <footer><div className="footer-brand"><span className="brand-mark"><Scale size={27}/></span><div><strong>UBLS</strong><small>UNIVERSITY OF BOTSWANA LAW SOCIETY</small></div></div><p>Advocacy. Leadership. Justice.</p><div className="footer-bottom"><span>© 2026 University of Botswana Law Society</span><a href="#home">BACK TO TOP ↑</a></div></footer>
    </main>
  </div>;
}
