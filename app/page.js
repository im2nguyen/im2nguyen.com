import { marked } from 'marked'
import projects from '../data/projects.json'
import { Header, Writing } from './writing'
import { SectionHeading } from '../components/section-heading'
import { EmailIcon, GitHubIcon, LinkedInIcon } from '../components/social-icons'
import AboutContent from '../content/about.mdx'

export default function Home() {
  return <>
    <Header />
    <section id="about" className="about-section">
      <div className="markdown-body"><AboutContent /></div>
      <nav className="social-links" aria-label="Social links">
        <a href="https://github.com/im2nguyen" aria-label="GitHub"><GitHubIcon /></a>
        <a href="mailto:im2nguyen@gmail.com" aria-label="Email"><EmailIcon /></a>
        <a href="https://www.linkedin.com/in/tu-nguyen-ba9398113/" aria-label="LinkedIn"><LinkedInIcon /></a>
      </nav>
    </section>
    <Writing />
    <section id="projects" className="page-section">
      <SectionHeading title="projects" />
      <ul className="project-list">{projects.list.filter(project => !project.hidden).map(project =>
        <li key={project.name} className="project-item">
          <a href={project.url}>{project.name.toLowerCase()}</a><span>, </span>
          <span dangerouslySetInnerHTML={{__html: marked.parseInline(project.desc)}} />
        </li>
      )}</ul>
    </section>
  </>
}
