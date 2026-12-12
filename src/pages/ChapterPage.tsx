import { Link } from "react-router-dom";
import { chapter5 } from "../data/chapters/chapter5";
import { useProgress } from "../context/ProgressContext";
export function ChapterPage() {
  const { progress } = useProgress();
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">EXAM PACKET · YOUR ROADMAP</span>
        <h1>{chapter5.title}</h1>
        <p>{chapter5.description}</p>
      </div>
      <aside className="callout">
        Follow the packet in five groups. Each lesson explains one idea, shows a worked example,
        and offers guided help before three short checks. Earlier progress is kept.
      </aside>
      <div className="topic-grid">
        {chapter5.topics.map((topic, index) => (
          <section className="topic-card" key={topic.id}>
            <div className="card-top">
              <span className="topic-number">0{index + 1}</span>
              <span className="tag">
                {topic.lessons.every((l) => l.supplemental)
                  ? "SUPPLEMENTAL"
                  : topic.lessons.some((l) => l.supplemental)
                    ? "INCLUDES SUPPLEMENT"
                    : "FROM CLASS NOTES"}
              </span>
            </div>
            <h2>{topic.title}</h2>
            <p>{topic.description}</p>
            <ul>
              {topic.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
            {topic.lessons.map((l) => (
              <div key={l.id} className="chapter-lesson">
                <h3>{l.title}</h3>
                <p className="source-note">{l.source}</p>
                <Link className="primary" to={"/lesson/" + l.id}
                  aria-label={(progress.completedLessons.includes(l.id) ? 'Review ' : 'Open ') + l.title}>
                  {progress.completedLessons.includes(l.id)
                    ? "Review lesson"
                    : "Open lesson"}{" "}
                  →
                </Link>
              </div>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
