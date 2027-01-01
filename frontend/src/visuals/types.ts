// Scene model: docs/architecture/visuals-spec.md section 1. A scene is a list
// of steps over one drawing; going to another step changes attributes and CSS
// transitions do the moving, so a scene can be played, stepped and tested.
import type { ComponentType } from 'react';

export type SceneStep = { title: string; caption: string };

// The pre-rendered Blender clips (visuals-spec section 2).
export type ClipId = 'blueprint' | 'wave' | 'twins' | 'rows' | 'event-loop' | 'beacon' | 'suspense' | 'cleanup';

export type PictureProps = { step: number };

export type Scene = {
  id: string;
  title: string;
  // The question the scene answers, in a learner's words.
  question: string;
  steps: readonly SceneStep[];
  // Pure: the same step always gives the same picture.
  Picture: ComponentType<PictureProps>;
  // Lesson ids that show this scene; the first one is its main lesson.
  lessons: readonly string[];
  // What the drawing leaves out, where that could mislead.
  limits?: string;
  clip?: ClipId;
};
