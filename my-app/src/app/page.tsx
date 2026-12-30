import { Fragment } from "react";
import Image from "next/image";
import Accordion from "@/components/Accordion";
import CopyEmail from "@/components/CopyEmail";
import Menu from "@/components/Menu";
import Motion from "@/components/Motion";
import { education, journey, profile, skillGroups } from "@/data/profile";
import { featured, otherProjects } from "@/data/projects";

const external = { target: "_blank", rel: "noopener noreferrer" };

const menu = [
  { href: "#top", label: "Home" },
  ...featured.map((project) => ({ href: `#${project.id}`, label: project.title })),
  { href: "#also-built", label: "Also built" },
  { href: "#experience", label: "Experience" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
  { href: profile.cvUrl, label: "CV" },
];

export default function Home() {
  return (
    <>
      <Motion />

      <Menu links={menu} />

      <main id="top">
        <section className="panel hero" data-shape="cube">
          <div className="panel-view">
            <h1>
              Nicolas
              <br />
              Maulana
            </h1>
            <p>Software engineer at MidHub and CTO of SiapTPB, building products for web and mobile.</p>
          </div>
        </section>

        <div id="work">
          {featured.map((project) => (
            <Fragment key={project.id}>
              <section className="panel" id={project.id} data-shape={project.shape} aria-label={project.title}>
                <div className="panel-view">
                  <h2>{project.title}</h2>
                  <p>{project.pitch}</p>
                </div>
              </section>

              <section className="detail" aria-label={`${project.title} details`}>
                <div className="wrap">
                  <div className="shot">
                    <div data-tilt>
                      <Image
                        src={project.image.src}
                        width={project.image.width}
                        height={project.image.height}
                        alt={project.image.alt}
                        sizes="(max-width: 1400px) 92vw, 1300px"
                      />
                    </div>
                  </div>
                  <div className="detail-grid">
                    <div data-reveal>
                      <p className="lead">{project.description}</p>
                      <a className="button" href={project.link.href} {...external}>
                        {project.link.label}
                      </a>
                    </div>
                    <dl data-reveal>
                      <div>
                        <dt>What I built</dt>
                        <dd>
                          <ul>
                            {project.built.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                      <div>
                        <dt>Stack</dt>
                        <dd>
                          <ul>
                            {project.stack.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </section>
            </Fragment>
          ))}
        </div>

        <div className="solid">
          <section id="also-built" className="wrap band" aria-labelledby="other-title">
            <h2 id="other-title" className="title" data-reveal>
              Also built
            </h2>
            <div className="others">
              {otherProjects.map((project) => (
                <a key={project.id} href={project.link.href} {...external} data-reveal>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <span>{project.link.label}</span>
                </a>
              ))}
            </div>
          </section>

          <section id="experience" className="wrap band" aria-labelledby="experience-title">
            <h2 id="experience-title" className="title" data-reveal>
              Experience
            </h2>
            <div className="rows" data-reveal>
              <Accordion items={[...journey, education]} />
            </div>
          </section>

          <section id="about" className="wrap band about" aria-labelledby="about-title">
            <Image
              src="/prof1.jpg"
              width={972}
              height={1296}
              alt="Portrait of Nicolas Maulana"
              sizes="(max-width: 860px) 70vw, 420px"
              data-reveal
            />
            <div data-reveal>
              <h2 id="about-title" className="title">
                About
              </h2>
              <p className="lead">
                I&rsquo;m a software engineer at MidHub, CTO of SiapTPB, and a computer science student at BINUS
                University. I work mostly in Next.js, with Flutter on mobile, and I like owning a product from the
                first commit to launch.
              </p>
              <dl>
                {skillGroups.map((group) => (
                  <div key={group.title}>
                    <dt>{group.title}</dt>
                    <dd>{group.skills}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </div>

        <footer id="contact" className="contact" data-shape="field">
          <div className="contact-view">
            <div className="wrap">
              <h2>Get in touch</h2>
              <a className="contact-email" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
              <div className="contact-actions">
                <CopyEmail email={profile.email} />
                <a className="button button-quiet" href={profile.cvUrl} {...external}>
                  View CV
                </a>
              </div>
            </div>
            <div className="wrap contact-foot">
              <p>{profile.location}</p>
              <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>
              <a href={profile.github} {...external}>
                GitHub
              </a>
              <a href={profile.linkedin} {...external}>
                LinkedIn
              </a>
              <p>© 2026 {profile.fullName}</p>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
