// The Visuals pages (docs/architecture/visuals-spec.md section 1):
// `#/visuals` lists every scene, `#/visuals/<id>` plays one.
import { TRACKS } from '../engine/types';
import type { Lesson, TrackId } from '../engine/types';
import { clips } from './clips';
import { ScenePlayer } from './ScenePlayer';
import { findScene, scenes } from './scenes';
import type { ClipId, Scene } from './types';
import './visuals.css';

function LessonLinks({ scene, lessons }: { scene: Scene; lessons: Lesson[] }) {
  const known = scene.lessons.flatMap((id) => lessons.find((lesson) => lesson.id === id) ?? []);
  if (known.length === 0) {
    return null;
  }
  return (
    <p className="scene-lessons">
      {known.length === 1 ? 'Lesson: ' : 'Lessons: '}
      {known.map((lesson, index) => (
        <span key={lesson.id}>
          {index > 0 && ', '}
          <a href={`#/lesson/${lesson.id}`}>
            {lesson.id}: {lesson.title}
          </a>
        </span>
      ))}
    </p>
  );
}

// Never plays by itself and loads nothing but the poster until asked to.
export function ClipPlayer({ id }: { id: ClipId }) {
  const clip = clips[id];
  return (
    <figure className="scene-clip">
      <video
        controls
        muted
        playsInline
        preload="none"
        poster={clip.poster}
        src={clip.video}
        width={960}
        height={540}
        aria-label={`Video without sound: ${clip.title}`}
      />
      <figcaption>
        <strong>{clip.title}.</strong> {clip.text}
      </figcaption>
    </figure>
  );
}

const TRACK_ENTRIES = Object.entries(TRACKS) as [TrackId, string][];

export function ScenesPage({ lessons }: { lessons: Lesson[] }) {
  // A scene belongs to the track of its main lesson.
  const trackOf = (scene: Scene) => lessons.find((lesson) => lesson.id === scene.lessons[0])?.track;
  return (
    <section>
      <h1>Visuals</h1>
      <p>
        Short animations, one idea each. Play them, or go through the steps one by one. Each picture is a simple model; the
        lessons have the details.
      </p>
      {TRACK_ENTRIES.map(([track, name]) => {
        const group = scenes.filter((scene) => trackOf(scene) === track);
        if (group.length === 0) {
          return null;
        }
        return (
          <section key={track} aria-labelledby={`visuals-${track}`}>
            <h2 id={`visuals-${track}`}>{name}</h2>
            <ul className="scene-cards">
              {group.map((scene) => (
                <li key={scene.id}>
                  <scene.Picture step={scene.steps.length - 1} />
                  <h3>
                    <a href={`#/visuals/${scene.id}`}>{scene.title}</a>
                  </h3>
                  <p>{scene.question}</p>
                  {scene.clip && <p>With a 3D clip</p>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}

export function ScenePage({ id, lessons }: { id: string; lessons: Lesson[] }) {
  const scene = findScene(id);
  if (!scene) {
    return (
      <section>
        <h1>Animation not found</h1>
        <p>
          <a href="#/visuals">All animations</a>
        </p>
      </section>
    );
  }
  const next = scenes[(scenes.indexOf(scene) + 1) % scenes.length];
  return (
    <section>
      <h1>{scene.title}</h1>
      <p>{scene.question}</p>
      {scene.clip && <ClipPlayer id={scene.clip} />}
      <ScenePlayer scene={scene} />
      <LessonLinks scene={scene} lessons={lessons} />
      <p>
        Next: <a href={`#/visuals/${next.id}`}>{next.title}</a> · <a href="#/visuals">All animations</a>
      </p>
    </section>
  );
}
