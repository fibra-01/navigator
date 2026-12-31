import { useState } from 'react'
import { ArrowDown, ArrowUpRight, Github, Sun, Moon, Code2, Layers3, ShieldCheck, Sparkles, Menu, X } from 'lucide-react'

const nav = [['About','#about'],['Projects','#projects'],['Certificates','#certificates'],['Contact','#contact']]
const skills = [
  {icon:Code2,title:'Web development',desc:'Building useful, accessible digital experiences.'},
  {icon:ShieldCheck,title:'Cybersecurity',desc:'Learning how to make the digital world safer.'},
  {icon:Layers3,title:'Problem solving',desc:'Turning ideas and challenges into working projects.'}
]
function Heading({tag,title,desc}) { return <div className="section-heading"><span className="eyebrow">{tag}</span><h2>{title}</h2><p>{desc}</p></div> }

export default function App() {
  const [theme,setTheme] = useState('dark')
  const [open,setOpen] = useState(false)
  return <div className={'site-shell theme-'+theme}>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar">
      <a className="brand" href="#home"><span className="brand-mark">N</span><span>navi<span className="brand-accent">gator</span><small>PERSONAL PORTFOLIO</small></span></a>
      <nav className={open?'nav-links nav-open':'nav-links'}>{nav.map(([name,href])=><a key={name} href={href} onClick={()=>setOpen(false)}>{name}</a>)}</nav>
      <div className="top-actions">
        <button className="icon-button" onClick={()=>setTheme(theme==='dark'?'light':'dark')} aria-label="Toggle colour theme">{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
        <a className="top-cta" href="#contact">Let's talk <ArrowUpRight size={16}/></a>
        <button className="icon-button menu-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X size={20}/>:<Menu size={20}/>}</button>
      </div>
    </header>
    <main>
      <section className="hero section-wrap" id="home">
        <div className="hero-copy">
          <div className="availability"><span/> OPEN TO LEARNING & BUILDING</div>
          <p className="hero-kicker">HELLO, WORLD. I'M A DEVELOPER IN PROGRESS.</p>
          <h1>Ideas into <span className="gradient-text">impact.</span><br/>One project at a time.</h1>
          <p className="hero-description">I explore technology, build digital experiences and solve problems through code. This is where my projects, experiments and progress come together.</p>
          <div className="hero-actions"><a className="button-primary" href="#projects">Explore my work <ArrowUpRight size={17}/></a><a className="button-secondary" href="#about">Get to know me <ArrowDown size={16}/></a></div>
          <div className="hero-socials"><a href="https://github.com/fibra-01" target="_blank" rel="noreferrer"><Github size={17}/> GitHub <ArrowUpRight size={13}/></a><span className="social-divider"/><span className="hero-note"><Sparkles size={15}/> Curious by nature. Building with purpose.</span></div>
        </div>
        <div className="hero-art" aria-label="Abstract colourful geometric artwork">
          <div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/><div className="art-glow"/>
          <div className="art-card card-back"><span>CREATE</span><b>✳</b></div>
          <div className="art-card card-front"><span className="card-label">DIGITAL EXPLORER</span><div className="art-symbol">N<span>.</span></div><div className="art-card-bottom"><span>Curiosity → Creation</span><span>01 / ∞</span></div></div>
          <div className="floating-chip chip-code"><Code2 size={15}/> BUILD</div><div className="floating-chip chip-shield"><ShieldCheck size={15}/> SECURE</div><div className="art-dot dot-one"/><div className="art-dot dot-two"/>
        </div>
        <a className="scroll-cue" href="#about"><span/> SCROLL TO EXPLORE</a>
      </section>
      <section className="section-wrap section-block" id="about">
        <Heading tag="A LITTLE ABOUT ME" title={<>Learning. Creating. <span className="gradient-text">Growing.</span></>} desc="Technology gives me a way to turn curiosity into something real. I'm developing my skills through hands-on projects and continuous learning."/>
        <div className="about-grid">
          <article className="about-note"><span className="note-number">01 / THE JOURNEY</span><h3>Always a work in progress.</h3><p>I'm a student interested in software development and cybersecurity. I enjoy exploring how things work, experimenting with new tools and building projects that can make a difference.</p><a className="text-link" href="https://github.com/fibra-01" target="_blank" rel="noreferrer">Explore my GitHub <ArrowUpRight size={16}/></a></article>
          <div className="focus-list">{skills.map(({icon:Icon,title,desc},i)=><article className="focus-item" key={title}><div className={'focus-icon focus-'+i}><Icon size={21}/></div><div><h3>{title}</h3><p>{desc}</p></div><span className="focus-index">0{i+1}</span></article>)}</div>
        </div>
      </section>
      <section className="section-wrap section-block" id="projects">
        <Heading tag="SELECTED WORK" title={<>Made with curiosity<span className="gradient-text">.</span></>} desc="A growing collection of experiments, applications and ideas. New work will appear here as projects are connected."/>
        <div className="empty-projects"><div className="empty-icon"><Layers3 size={26}/></div><span className="eyebrow">PROJECTS ARE ON THE WAY</span><h3>The next idea could start here.</h3><p>Explore my GitHub repositories to see what I'm working on.</p><a className="button-secondary" href="https://github.com/fibra-01?tab=repositories" target="_blank" rel="noreferrer">View GitHub repositories <ArrowUpRight size={16}/></a></div>
      </section>
      <section className="section-wrap section-block" id="certificates">
        <Heading tag="MILESTONES & LEARNING" title={<>Progress worth <span className="gradient-text">sharing.</span></>} desc="A space for verified certificates, courses and achievements."/>
        <div className="certificate-placeholder"><div className="certificate-icon"><Sparkles size={22}/></div><div><h3>Achievements will live here.</h3><p>Certificates can be added here once the secure email integration is configured.</p></div><span className="coming-soon">COMING SOON</span></div>
      </section>
      <section className="section-wrap contact-section" id="contact"><div className="contact-panel"><div className="contact-orb"/><span className="eyebrow">HAVE AN IDEA OR OPPORTUNITY?</span><h2>Let's make something <span className="gradient-text">meaningful.</span></h2><p>I'm always interested in learning, collaborating and exploring thoughtful ideas.</p><a className="button-primary" href="https://github.com/fibra-01" target="_blank" rel="noreferrer">Connect on GitHub <ArrowUpRight size={17}/></a></div></section>
    </main>
    <footer className="footer section-wrap"><a className="brand footer-brand" href="#home"><span className="brand-mark">N</span><span>navigator<small>BUILT WITH CURIOSITY</small></span></a><span>© {new Date().getFullYear()} Navigator. Growing one project at a time.</span><a className="back-top" href="#home">Back to top ↑</a></footer>
  </div>
}