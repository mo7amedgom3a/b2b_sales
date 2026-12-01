/**
 * One station on the gaps pipeline: a numbered node (with the "leak" drop that
 * falls when the traveler passes) and the card describing the gap.
 * The old per-card icons (`card.icon` in content) are kept in the data but no
 * longer rendered — the station number carries the sequence instead.
 */
export function GapCard({ step, title, body }: { step: number; title: string; body: string }) {
  return (
    <>
      <span className="gaps-station__node" aria-hidden="true">
        {String(step).padStart(2, '0')}
        <span className="gaps-station__drop" />
      </span>
      <article className="gaps-station__card">
        <h3>{title}</h3>
        <p>{body}</p>
      </article>
    </>
  )
}
