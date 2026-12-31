// Lesson b08: props and the tree, TypeScript starts here
// (docs/architecture/lessons-m6-spec.md section b08 and section 0). The demos
// live beside this file; the lesson text follows
// docs/architecture/lesson-spec.md sections 2, 5 and 6. The Good variant passes
// data down and events up; the Bad variants mutate a prop and let a string price
// through `any`.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b08Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A parcel arrives with a label on it. The label names the receiver and the address
        the sender wrote. The receiver reads the label and opens the parcel; they do not
        cross out the address and write their own address book entry on it. The sender
        owns the address; the receiver only reads it.
      </p>
      <p>
        A React page works the same way. A parent component writes the label, called
        props, and a child component reads it. The child never changes the label. If the
        child needs something different, it calls a small function the parent handed down,
        and the parent changes its own data. Data goes down, messages go up.
      </p>
      <p>
        The Good demo shows that. The parent owns the product list and the cart total. Each
        product card receives its product and a discount button, and the discount is
        applied by the parent with a new product. The card and the total show 9.00
        together.
      </p>
      <p>
        TypeScript is a checker that reads the labels before the page runs. A label that
        promises a number cannot be given text when you write the value in the code: the
        editor underlines it. But some values arrive as text and the checker is told to
        trust them, so a text price sneaks in and the total shows 01212 instead of 24. The
        Bad demos show the two ways the labels stop being trustworthy: the card writes on
        the label itself, and the checker is switched off for data that arrives as text.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="props">Props</Term> are the values React passes into a component: an
        object whose fields the component reads. React treats props as read-only; a
        component that assigns to one is changing data owned by its parent, and the parent
        is never told. A callback prop such as <code>onDiscount(id)</code> is the honest
        route: the child asks, the owner changes the data.
      </p>
      <p>
        That is <Term id="one-way-data-flow">one-way data flow</Term>: props travel down the
        tree, and events travel up as callback calls. The owner of a value is the component
        that holds it in state (lesson b09 goes deeper). The Good demo's parent owns the
        product array and derives the cart total from it; the discount handler replaces the
        product with a new <code>{'{ ...product, price }'}</code> object, so the card and
        the total read the same changed data.
      </p>
      <p>
        <Term id="typescript">TypeScript</Term> checks the shapes of those values before
        the page runs. A <Term id="type-annotation">type annotation</Term> such as{' '}
        <code>type Product = {'{ id: string; name: string; price: number }'}</code>{' '}
        describes what a value may hold, and the card's props are typed the same way.
        Passing <code>price: '12'</code> where the type says number is a compile error, not
        a runtime surprise. This is the cheapest place to catch a wrong value: at the data
        border, before it reaches the tree.
      </p>
      <p>
        The checker can also be switched off. <Term id="any">any</Term> means &quot;stop
        checking this value&quot;, and a type is not checked when it comes from anywhere
        that returns any. <Term id="json">JSON</Term> text is a common border:{' '}
        <code>JSON.parse</code> returns any, so a quoted price in the fixture flows into a
        number prop and nobody complains. The Bad variant shows the result: the reducer
        adds a number to a string, and because <code>+</code> joins text, the total becomes
        {' '}
        <code>01212</code>.
      </p>
      <p>
        The other Bad variant stays inside the tree. The card writes{' '}
        <code>product.price = product.price * 0.9</code> on the object it received. The
        object changes, but no state changes, so React has no reason to render: the card
        still shows 10.00 and the owner's cart total is still 10.00. The new price appears
        only when an unrelated toggle re-renders the parent, and even then the total stays
        old because the owner never ran its own update.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: mutating a prop</h3>
      <p>
        Select the Bad variant and click &quot;Apply 10% discount to Desk lamp&quot;. The
        card still says 10.00 and the cart total still says 10.00. Now click &quot;Show
        delivery note&quot;: the delivery note appears, and the card suddenly says 9.00,
        while the cart total still says 10.00. The page did not crash, so the two numbers
        are the only clue.
      </p>
      <p>
        Why: the card changes the product object it was given, but it calls no state
        setter and no callback. React only re-renders a component when state changes in it
        or above it, so the click shows nothing. The unrelated delivery-note toggle
        re-renders the parent, which hands the same (now changed) object to the card, so
        the card prints 9.00. The cart total is owned by the parent and was computed once;
        it never learned about the change. The fix is a callback prop: the card asks the
        owner, and the owner replaces the product with a new object.
      </p>

      <h3>Bad: a string price</h3>
      <p>
        Select the Bad variant. Both cards show &quot;12&quot; and the cart total shows{' '}
        <code>01212</code>. Nothing throws and the Console is quiet. Select a card in React
        DevTools, then type <code>typeof $r.props.product.price</code> in the Console
        ($r is the selected component): it says{' '}
        <code>string</code>, even though the type promised a number.
      </p>
      <p>
        Why: the fixture is JSON text with quoted prices, and <code>JSON.parse</code>{' '}
        returns any. The typed array <code>Product[]</code> is a promise the code has not
        checked, and the product card receives a string where its type says number. The
        total starts at 0 and adds each &quot;12&quot;: the first addition makes the string{' '}
        <code>012</code>, the second makes <code>01212</code>. Typed directly as{' '}
        <code>price: &apos;12&apos;</code> the compiler would refuse the fixture; any from
        JSON.parse slips through. The fix is a type at the data border: validate the parsed
        value (or type the fixture as <code>Product[]</code> before serialising it) and
        never let any travel into a typed prop unchecked.
      </p>
    </div>
  );
}

export const b08Lesson: Lesson = {
  id: 'b08',
  track: 'beginner',
  lab: 'shop',
  title: 'Props and the tree: one-way data flow and types',
  plainGoal:
    'See how props carry data down and callbacks carry events up, and how TypeScript catches some wrong values while `any` lets others through.',
  variants: b08Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'TypeScript error in the editor / npx tsc --noEmit',
      steps: [
        'Type a quoted price into a typed product value, or pass a string where the prop is number: the editor underlines the value and names the expected type.',
        'Run the project type check, npx tsc --noEmit, to see the same error without the editor.',
        'Remove the quotes: the error disappears, which shows the checker is about the value written in code, not about the data that arrives at runtime.',
      ],
    },
    {
      tool: 'React DevTools > Components',
      steps: [
        'Select the ProductCard in the Components tree and open its props panel.',
        'In the Good variant click "Apply 10% discount": the product prop shows a new object with price 9, and the parent\'s cart total shows 9.00 too.',
        'In the Bad mutating variant select the card, click the discount and type $r.props.product.price in the Console: the object already holds 9 while the card still shows 10.00. The card shows 9.00 only after the delivery-note toggle renders it again.',
      ],
    },
    {
      tool: 'Console: typeof the price',
      steps: [
        'Select the Bad string-price variant, then select a ProductCard in React DevTools and inspect its props in the Console.',
        'Type typeof $r.props.product.price ($r is the component selected in React DevTools) and see "string"; the type said number.',
        'Check the total: adding 0 and two "12" strings produces "01212", the visible result of a value the checker never saw.',
      ],
    },
  ],
  versions: {
    same: 'Props work the same in React 18 and 19: the parent passes values down, the child reads them, and neither version lets a child change the parent\'s data. React 19 removed the runtime propTypes checks for all components (they ran in development only, and propTypes are now silently ignored), so this lesson relies on TypeScript, which checks the same labels before the code runs.',
    newIn19: false,
    source: [
      'https://react.dev/learn/passing-props-to-a-component',
      'https://react.dev/blog/2024/04/25/react-19-upgrade-guide',
    ],
  },
  review: [
    {
      snippet: `type Props = { product: { id: string; price: number } };

function PriceRow({ product }: Props) {
  function discount() {
    product.price = product.price * 0.9;
  }
  return <button onClick={discount}>{product.price.toFixed(2)}</button>;
}`,
      question:
        'Clicking the button leaves the price unchanged until the page re-renders for another reason. What is the bug?',
      choices: [
        'The child mutates a prop object, so no state changes and the owner never updates',
        'toFixed(2) rounds the price back to the old value',
        'The button needs a key because it renders a price',
      ],
      answer: 0,
      why: 'A prop object belongs to the parent. Writing product.price changes the object but triggers no render, and the parent that owns the cart total is never told. The honest route is a callback prop: the child asks, the owner creates a new product object and updates its own state, which re-renders both. toFixed only formats the number, and keys belong on list items.',
    },
    {
      snippet: `type Item = { id: string; price: number };
const items: Item[] = JSON.parse('[{"id":"a","price":"5"}]');
const total = items.reduce((sum, item) => sum + item.price, 0);`,
      question:
        'The total is "05" instead of 5, and the editor shows no error. What is the bug?',
      choices: [
        'JSON.parse returns any, so the string price was never checked against the item type',
        'reduce must not start from 0 when the list is empty',
        'A type alias cannot be used for a value that comes from JSON',
      ],
      answer: 0,
      why: 'JSON.parse is typed as returning any, and any is accepted wherever a typed value is expected. The quoted "5" therefore reaches the number field, and the first + joins it to 0 as text. Declaring the type does not validate the data: the border needs a real check (or a runtime validator) before the value goes into the tree. reduce with an initial 0 is correct here.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain props, one-way data flow and TypeScript prop types. I understand components, JSX, state and JavaScript objects.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (mutating a prop, and an any that lets wrong data through), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['data-flow'],
  pitfalls: ['ts-happy-app-crashes'],
  // The section names locate, find the owner, inspect and prevent; they are
  // filled in for the Bad string-price variant.
  troubleshooting: {
    locate:
      'The cart total at the bottom of the Bad string-price demo shows 01212 while every card shows 12. The page works otherwise, so the number is the whole symptom.',
    owner:
      'The product list and the cart total are owned by the ProductList component; the cards only receive the products and callbacks. Walk up from a card to ProductList, and look at where the products came from: a JSON.parse call at the top of the file.',
    inspect:
      'Select a ProductCard in React DevTools and read its product prop; in the Console, typeof $r.props.product.price says string although the type says number. In the Good variant the same prop is a number and the total is 9.00 after the discount.',
    prevent:
      'Put a type at the data border: validate the value JSON.parse returns before it becomes a typed Product[], or keep the fixture typed in code and serialise it from there. Then a string price is a compile error or a failed check, not a total made of text.',
  },
};
