// "Watch it" on a lesson page (docs/architecture/visuals-spec.md section 1):
// open for the scene's main lesson, closed elsewhere.
import { ScenePlayer } from './ScenePlayer';
import type { Scene } from './types';
import './visuals.css';

export function LessonScene({ scene, lessonId }: { scene: Scene; lessonId: string }) {
  return (
    <details id="section-watch" className="lesson-scene" open={scene.lessons[0] === lessonId}>
      <summary>Watch it: {scene.question}</summary>
      <ScenePlayer scene={scene} />
      <p>
        <a href={`#/visuals/${scene.id}`}>
          {scene.clip ? 'Open this animation on its own page, with a 3D clip' : 'Open this animation on its own page'}
        </a>
      </p>
    </details>
  );
}
