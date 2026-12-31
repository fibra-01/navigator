import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpRight, Github, Sun, Moon, Code2, Layers3, ShieldCheck, Sparkles, Menu, X, Star, GitFork, ExternalLink, Mail } from 'lucide-react'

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
  const [projects,setProjects] = useState([])
  const [projectsLoading,setProjectsLoading] = useState(true)
  const [projectsError,setProjectsError] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const targets = '.section-block, .about-note, .focus-item, .project-card, .certificate-placeholder, .contact-panel'
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          revealObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' })
    const observe = node => {
      if (node.matches?.(targets)) {
        node.classList.add('reveal-ready')
        revealObserver.observe(node)
      }
      node.querySelectorAll?.(targets).forEach(child => {
        child.classList.add('reveal-ready')
        revealObserver.observe(child)
      })
    }
    observe(document.querySelector('main'))
    const mutationObserver = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === 1) observe(node)
      }))
    })
    mutationObserver.observe(document.querySelector('main'), { childList: true, subtree: true })
    return () => {
      revealObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    async function loadProjects() {
      try {
        const response = await fetch('https://api.github.com/users/fibra-01/repos?type=owner&sort=updated&per_page=100', {
          headers: { Accept: 'application/vnd.github+json' },
          signal: controller.signal
        })
        if (!response.ok) throw new Error('GitHub request failed')
        const repositories = await response.json()
        const featured = repositories
          .filter(repo => !repo.fork && !repo.archived && repo.name.toLowerCase() !== 'navigator')
          .sort((a,b) => new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at))
          .slice(0,6)
        setProjects(featured)
      } catch (error) {
        if (error.name !== 'AbortError') setProjectsError(true)
      } finally {
        if (!controller.signal.aborted) setProjectsLoading(false)
      }
    }
    loadProjects()
    return () => controller.abort()
  }, [])

  return <div className={'site-shell theme-'+theme}>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar">
      <a className="brand" href="#home"><span className="brand-mark">IF</span><span>IGIRANEZA FABRICE<small>PERSONAL PORTFOLIO</small></span></a>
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
          <p className="hero-kicker">HELLO, WORLD. I'M IGIRANEZA FABRICE.</p>
          <h1>Ideas into <span className="gradient-text">impact.</span><br/>One project at a time.</h1>
          <p className="hero-description">I explore technology, build digital experiences and solve problems through code. This is where my projects, experiments and progress come together.</p>
          <div className="hero-actions"><a className="button-primary" href="#projects">Explore my work <ArrowUpRight size={17}/></a><a className="button-secondary" href="#about">Get to know me <ArrowDown size={16}/></a></div>
          <div className="hero-socials"><a href="https://github.com/fibra-01" target="_blank" rel="noreferrer"><Github size={17}/> GitHub <ArrowUpRight size={13}/></a><span className="social-divider"/><a href="mailto:fabriceigiraneza925@gmail.com"><Mail size={16}/> Email <ArrowUpRight size={13}/></a><span className="social-divider"/><span className="hero-note"><Sparkles size={15}/> Curious by nature. Building with purpose.</span></div>
        </div>
        <div className="hero-art" aria-label="Abstract colourful geometric artwork">
          <div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/><div className="art-glow"/>
          <div className="art-card card-back"><span>CREATE</span><b>✳</b></div>
          <div className="art-card card-front"><span className="card-label">DIGITAL EXPLORER</span><div className="art-symbol">IF<span>.</span></div><div className="art-card-bottom"><span>Curiosity → Creation</span><span>01 / ∞</span></div></div>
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
        <Heading tag="SELECTED WORK" title={<>Made with curiosity<span className="gradient-text">.</span></>} desc="Projects are loaded directly from my public GitHub repositories and refresh when someone visits the portfolio."/>
        {projectsLoading && <div className="project-status"><span className="loading-dot"/> Loading projects from GitHub…</div>}
        {!projectsLoading && projectsError && <div className="project-status">GitHub projects couldn't load right now. <a href="https://github.com/fibra-01?tab=repositories" target="_blank" rel="noreferrer">Browse all repositories <ExternalLink size={14}/></a></div>}
        {!projectsLoading && !projectsError && projects.length === 0 && <div className="project-status">No public projects are available to display yet. <a href="https://github.com/fibra-01?tab=repositories" target="_blank" rel="noreferrer">Visit GitHub <ExternalLink size={14}/></a></div>}
        {!projectsLoading && !projectsError && projects.length > 0 && <div className="project-grid">{projects.map(repo=><article className="project-card" key={repo.id}>
          <div className="project-card-top"><div className="project-card-icon"><Code2 size={19}/></div><span className="project-visibility">PUBLIC REPOSITORY</span></div>
          <h3>{repo.name.replace(/[-_]/g,' ')}</h3><p>{repo.description || 'A project in my GitHub workspace. Explore the repository to learn more.'}</p>
          <div className="project-meta">{repo.language && <span className="language-tag"><i/> {repo.language}</span>}<span><Star size={13}/> {repo.stargazers_count}</span><span><GitFork size={13}/> {repo.forks_count}</span></div>
          <a className="project-link" href={repo.html_url} target="_blank" rel="noreferrer">Explore project <ArrowUpRight size={15}/></a>
        </article>)}</div>}
        <a className="all-projects-link" href="https://github.com/fibra-01?tab=repositories" target="_blank" rel="noreferrer">See all GitHub repositories <ArrowUpRight size={15}/></a>
      </section>
      <section className="section-wrap section-block" id="certificates">
        <Heading
          tag="MILESTONES & LEARNING"
          title={<>Progress worth <span className="gradient-text">sharing.</span></>}
          desc="A collection of certificates and learning milestones earned along the way."
        />

        <div className="certificate-grid">
          <article className="certificate-card">
            <div className="certificate-card-top">
              <div className="certificate-icon"><Sparkles size={22}/></div>
              <span className="certificate-type">HACKATHON</span>
            </div>
            <p className="certificate-issuer">STEM2CONNECT</p>
            <h3>THREADLIGHT</h3>
            <p className="certificate-description">
              Certificate recognizing the submission of the THREADLIGHT project
              to the STEM2CONNECT AI Hackathon.
            </p>
            <div className="certificate-card-footer">
              <span>December 23, 2026</span>
              <a href="mailto:stem2connect@gmail.com?subject=Certificate%20verification%20request"
                 aria-label="Contact STEM2CONNECT for certificate verification">
                Verify <ArrowUpRight size={15}/>
              </a>
            </div>
          </article>

          <article className="certificate-card">
            <div className="certificate-card-top">
              <div className="certificate-icon"><Sparkles size={22}/></div>
              <span className="certificate-type">COURSE</span>
            </div>
            <p className="certificate-issuer">SAYLOR UNIVERSITY</p>
            <h3>CS402: Computer Communications and Networks</h3>
            <p className="certificate-description">
              Certificate for CS402, covering computer communications
              and networking concepts.
            </p>
            <div className="certificate-card-footer">
              <span>May 13, 2026</span>
              <span className="certificate-issued">CERTIFICATE</span>
            </div>
          </article>
        </div>
      </section>
      <section className="section-wrap contact-section" id="contact"><div className="contact-panel"><div className="contact-orb"/><span className="eyebrow">HAVE AN IDEA OR OPPORTUNITY?</span><h2>Let's make something <span className="gradient-text">meaningful.</span></h2><p>I'm always interested in learning, collaborating and exploring thoughtful ideas.</p><div className="contact-actions"><a className="button-primary" href="mailto:fabriceigiraneza925@gmail.com"><Mail size={17}/> Email me <ArrowUpRight size={17}/></a><a className="button-secondary contact-github" href="https://github.com/fibra-01" target="_blank" rel="noreferrer">Connect on GitHub <ArrowUpRight size={17}/></a></div><a className="contact-email" href="mailto:fabriceigiraneza925@gmail.com">fabriceigiraneza925@gmail.com</a></div></section>
    </main>
    <footer className="footer section-wrap"><a className="brand footer-brand" href="#home"><span className="brand-mark">IF</span><span>IGIRANEZA FABRICE<small>BUILT WITH CURIOSITY</small></span></a><span>© {new Date().getFullYear()} Navigator. Growing one project at a time.</span><a className="back-top" href="#home">Back to top ↑</a></footer>
  </div>
}
