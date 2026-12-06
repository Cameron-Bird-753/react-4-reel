// Field Guide entry: propTypes and defaultProps on function components are
// ignored (lesson a11, docs/architecture/lesson-spec.md section 11 and the seed
// line "`propTypes`/`defaultProps` on function components ignored"). React 19
// removes propType checks from the React package and ignores defaultProps on
// function components; a default parameter replaces the default and TypeScript
// replaces the prop checks. Class components keep defaultProps.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'proptypes-defaultprops-ignored',
  symptom:
    'After upgrading to React 19, a prop that a function component declared in defaultProps is undefined, so a fallback label is empty. Invalid props no longer produce a PropTypes warning either, and the Console stays clean, which makes both changes look like nothing happened.',
  plainSymptom: 'propTypes and defaultProps on function components ignored',
  category: 'react-19',
  causes: [
    {
      cause:
        'React 19 removes defaultProps from function components. React 18 filled in a missing prop from a function component’s defaultProps; React 19 ignores the assignment, so the prop stays undefined and the fallback disappears. A class component still supports defaultProps, because a class has no ES6 default parameter.',
      howToConfirm: [
        {
          tool: 'the component and React DevTools',
          steps: [
            'Render the component without the prop and read the output: a React 18 app shows the default text, a React 19 app shows an empty place or nothing.',
            'Select the component in React DevTools and inspect its props: the prop is missing or undefined after the upgrade, while the source still assigns defaultProps.',
            'Check the component kind: defaultProps is ignored on a function component in React 19, and still supported on a class component.',
          ],
        },
        {
          tool: 'react.dev upgrade guide',
          steps: [
            'Read "Removed: propTypes and defaultProps for functions" in the React 19 upgrade guide (https://react.dev/blog/2024/04/25/react-19-upgrade-guide#removed-proptypes-and-defaultprops).',
            'Compare its before and after: the before assigns defaultProps on a function, the after uses a default parameter in the destructuring.',
          ],
        },
      ],
      fix: 'Use an ES6 default parameter in the destructuring: function OwnerCard({ owner = \'QA Engineer\' }: Props). Keep defaultProps only on a class component. Run the app after the upgrade because the Console no longer warns about the ignored assignment.',
    },
    {
      cause:
        'React 19 removes the propType checks from the React package, and using propTypes is silently ignored. A component that relied on a PropTypes warning to catch a missing or wrong prop gets no warning at all in React 19, so the bad value reaches render and fails later or shows wrong on screen.',
      howToConfirm: [
        {
          tool: 'Console',
          steps: [
            'Pass a prop of the wrong type to a component that declares propTypes: React 18 prints a warning, React 19 prints nothing.',
            'Search the file for propTypes and PropTypes imports: the assignments are still there but no longer checked.',
          ],
        },
        {
          tool: 'TypeScript',
          steps: [
            'Open the component props type: if the component is typed, a wrong or missing prop is a compile error before the component runs.',
            'If there is no prop type, add one and run tsc; that replaces the runtime check the component used to get from PropTypes.',
          ],
        },
      ],
      fix: 'Replace propTypes with a TypeScript props type and run the type check in CI. Do not rely on the Console for prop validation after upgrading to React 19.',
    },
  ],
  concepts: ['data-flow'],
  lessons: ['a11'],
  versions: {
    same: 'Class components keep defaultProps in React 19, because a class has no ES6 default parameter; use defaultProps there if the class needs a fallback.',
    changed: {
      r18: 'defaultProps on a function component filled in a missing prop, and propTypes checks ran and printed warnings in development.',
      r19: 'defaultProps on a function component is silently ignored (use a default parameter), and the propType checks are removed from the React package and silently ignored (use TypeScript). Class components keep defaultProps.',
      note: 'Both changes are silent in React 19: no warning tells you that a fallback stopped applying or that a prop check stopped running, so a clean Console is not proof that the upgrade is complete.',
    },
    newIn19: true,
    source: 'https://react.dev/blog/2024/04/25/react-19-upgrade-guide#removed-proptypes-and-defaultprops',
  },
  learnMore: `I am learning React (advanced level). Explain what changed for propTypes and defaultProps on function components in React 19. I understand components, props, function and class components, and TypeScript prop types.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a function component that still assigns defaultProps, and a component that relies on propTypes), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
