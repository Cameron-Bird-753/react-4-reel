// Field Guide entry: TypeScript reports no error but the app shows nonsense or
// crashes (lesson b08, docs/architecture/lesson-spec.md section 11). The demo
// reuses the lesson's typed Good product list and its Bad variant where
// JSON.parse's `any` lets a string price into a number prop.
import {
  goodProductListVariant,
  stringPriceVariant,
} from '../../../lessons/beginner/b08-props-and-types/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'ts-happy-app-crashes',
  symptom:
    'The editor and the type check report no error, yet the value on screen is the wrong kind (text added as numbers, a missing field, a crash at runtime).',
  plainSymptom: 'TypeScript shows no error, but the app shows nonsense or crashes',
  category: 'typescript',
  causes: [
    {
      cause:
        'A value comes from JSON.parse, a fetch response or another untyped source typed any, and any is accepted wherever a typed value is expected. The type annotation is a promise the runtime never checks, so a string can reach a number field.',
      howToConfirm: [
        {
          tool: "React DevTools and Console (this entry's demo)",
          steps: [
            'Select "Bad: a string price" and open React DevTools > Components > ProductCard.',
            'Read the product prop: price shows "12" with quotes, a string, although the type says number.',
            'With ProductCard still selected, type typeof $r.props.product.price in the Console: it says "string", and the cart total shows "01212" because + joined text instead of adding numbers.',
          ],
        },
        {
          tool: 'Editor and type check',
          steps: [
            'Find the line that assigns the untyped value to a typed variable, such as const products: Product[] = JSON.parse(text).',
            'Hover JSON.parse: the signature returns any, which is why no error appears.',
            'Type a quoted price directly into a Product value and watch the error appear; then put it back into the JSON text and watch the error disappear, which proves the border is not checked.',
          ],
        },
      ],
      fix: 'Check the value at the border where it enters the app: validate the parsed object with a type guard or a runtime validator, or keep the fixture typed in code and serialise it from there. Only then let it become a Product; never pass any straight into a typed prop.',
    },
    {
      cause:
        'An as cast tells the checker to treat a value as a type it is not, for example value as Product when the object has no price. The code compiles and the field reads undefined at runtime.',
      howToConfirm: [
        {
          tool: 'Editor and type check',
          steps: [
            'Search the file for " as "; each cast is a place where the checker was overruled.',
            'Change the value behind the cast to something clearly wrong and confirm no error appears.',
            'Log the value in the Console before and after the cast: the cast changes only the type, not the object.',
          ],
        },
        {
          tool: 'Console',
          steps: [
            'Read the field the cast promised existed; typeof says "undefined".',
            'Run the same code without the cast: the compiler points at the missing field.',
          ],
        },
      ],
      fix: 'Remove the cast. Type the value where it is created, or narrow it with a runtime check (a type guard) before using it. A cast is acceptable only after a real check has already proved the shape.',
    },
    {
      cause:
        'A non-null assertion (!) tells the checker a value cannot be null or undefined. When the data is late or missing, the promise is false and the app throws while reading a property of undefined.',
      howToConfirm: [
        {
          tool: 'Editor and type check',
          steps: [
            'Search for "!" used as a postfix assertion on a value, such as user!.name.',
            'Delete one field from the fixture or make it optional and confirm the editor still accepts the code.',
          ],
        },
        {
          tool: 'Console',
          steps: [
            'Reproduce the state where the value is not there yet, for example before a request finishes.',
            'Read the error: "Cannot read properties of undefined" points at the asserted value, which was never checked.',
          ],
        },
      ],
      fix: 'Handle the empty case in the code: an early return, a loading branch, or a fallback value. If a value really cannot be missing, prove it with a runtime check and let the checker narrow the type instead of asserting it.',
    },
  ],
  demo: { good: goodProductListVariant, bad: stringPriceVariant },
  concepts: ['data-flow'],
  lessons: ['b08', 'r03', 'r05', 'r12'],
  scene: 'label-and-box',
  learnMore: `I am learning React (beginner level). Explain why TypeScript can report no error while the app shows wrong values or crashes, and what any, as and ! do to the checker. I understand components, props and basic TypeScript annotations.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
