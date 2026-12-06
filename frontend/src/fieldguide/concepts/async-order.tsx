// Concept card: async order (docs/architecture/lesson-spec.md section 10,
// curriculum.md "Core mental models" item 7). Lesson b04 is the first lesson
// that links here; b19 is named as the later effects case without a link, a06
// links it for a promise read during render (lessons-m15-spec.md section a06
// "Concept: link async-order"), and a07 links it for an optimistic update that
// has to be undone when the later answer is a failure (lessons-m16-spec.md
// section a07).
import type { ConceptCard } from '../concepts';
import { Term } from '../Term';

function Plain() {
  return (
    <div>
      <p>
        Two letters posted on different days can arrive in any order. The post does not
        promise to keep the order the letters were written in, and the reply to the
        second letter can come back before the reply to the first.
      </p>
      <p>
        Requests work the same way. When the answers come back, the program has to decide
        which one is still wanted. If it simply shows every answer as it arrives, an old
        answer can land last and replace a newer one. The usual fix is to write a number
        on each request and throw away an answer whose number is not the newest.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="promise">promise</Term> settles when its work finishes, and the
        continuations after <Term id="await">await</Term> resume from the{' '}
        <Term id="event-loop">event loop</Term>. Two requests therefore resume in the
        order their work completes, not in the order the <Term id="async-function">async
        functions</Term> were called. A component that writes state from every response
        has a <Term id="race-condition">race condition</Term> whenever a newer request can
        finish before an older one.
      </p>
      <p>
        The order is not something the code can assume, so it has to be made explicit:
        tag each request with an increasing id and let only the response with the newest
        id write state. A response that loses that check is a{' '}
        <Term id="stale-response">stale response</Term>. In an effect the same rule is
        enforced by the cleanup: an ignore flag or an AbortController stops the old
        response from writing after the effect has moved on (lesson b19).
      </p>
    </div>
  );
}

function Visual() {
  return (
    <figure className="concept-visual">
      <pre>{`pick red, then blue
  sent #1 red   ─────────────────────────▶  arrives at 600 ms
  sent #2 blue  ────────▶  arrives at 100 ms
                         newest id = 2

#1 does not equal #2  →  red answer is ignored`}</pre>
      <figcaption>
        The newest id, not the send order, decides which answer may write the results.
      </figcaption>
    </figure>
  );
}

const asyncOrderCard: ConceptCard = {
  id: 'async-order',
  title: 'Async order',
  Plain,
  Technical,
  Visual,
  lessons: ['b04', 'a06', 'a07'],
};

export default asyncOrderCard;
