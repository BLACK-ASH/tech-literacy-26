import type { EventDetailContentSection } from "../../lib/event-details-content";

export function EventDetailSections({ sections }: { sections: EventDetailContentSection[] }) {
  return (
    <article className="event-detail-article">
      {sections.map((section) => (
        <section className="event-detail-section" key={section.heading}>
          <h2 className="event-detail-section__heading">{section.heading}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p className="event-detail-section__paragraph" key={paragraph}>
              {paragraph}
            </p>
          ))}
          {section.steps && (
            <ol className="event-detail-section__list">
              {section.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
          {section.bullets && (
            <ul className="event-detail-section__list">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </article>
  );
}
