// Lesson b12, Bad variant: the name field replaces the whole profile object
// with `setProfile({ name })`. The new object has no email, so the profile
// stored in state loses the field the form had before
// (docs/architecture/lessons-m6-spec.md section b12; docs/architecture/
// lesson-spec.md sections 5 and 11). Typed TypeScript: typed props, no `any`;
// the email is optional so this wrong update still compiles, the way a partial
// object from a form or an API often does.
import { useState } from '@lab/react';

type Profile = { name: string; email?: string };

export function ReplaceLosesFields() {
  const [profile, setProfile] = useState<Profile>({
    name: 'Scout',
    email: 'scout@example.test',
  });

  function rename(name: string) {
    // A new object with one field: the email is not copied in.
    setProfile({ name });
  }

  return (
    <div>
      <h3>Replace loses the other fields</h3>
      <label>
        Name
        <input value={profile.name} onChange={(event) => rename(event.currentTarget.value)} />
      </label>
      <p>{`Email: ${profile.email ?? '(missing)'}`}</p>
      <p>{`Profile: ${profile.name} <${profile.email ?? ''}>`}</p>
    </div>
  );
}
