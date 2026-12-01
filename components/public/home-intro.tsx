import { HomeReveal } from "@/components/public/home-reveal";
import { INTRO_HEADLINE, TAGLINE } from "@/lib/home-content";

export function HomeIntro() {
  return (
    <section id="intro" data-section="intro" className="landing-section intro-manifesto" aria-labelledby="intro-title">
      <HomeReveal className="intro-grid">
        <p data-intro-item className="intro-rule">{TAGLINE}</p>
        <h2 data-intro-item id="intro-title" className="intro-lead">{INTRO_HEADLINE}</h2>
        <div data-intro-item className="intro-note">
          <span className="intro-note__mark" aria-hidden="true">01—07</span>
          <p>Seven events, each with its own rules, format and way to compete. Pick the challenge that fits how you think.</p>
        </div>
        <div className="intro-columns">
          <div data-intro-item className="intro-column">
            <span>DIGITAL ARENA</span>
            <p>Code, debug, answer and type against the clock.</p>
          </div>
          <div data-intro-item className="intro-column">
            <span>OFFLINE CHALLENGE</span>
            <p>Design an interface or build an idea from a brief.</p>
          </div>
          <div data-intro-item className="intro-column">
            <span>ONE REGISTRATION</span>
            <p>Choose your paths, then follow the details for each event.</p>
          </div>
        </div>
      </HomeReveal>
    </section>
  );
}
