import { writeFileSync } from 'node:fs';

import { profile, profileDescription } from '../src/data/profile.constants.ts';

const llms = `# GMZcodes

> ${ profile.name }'s personal website.
> Check it out at ${ profile.siteUrl }!

## Description

${ profileDescription }

The home page walks from idea to delivery: a first pixel version of the mark, the constraints and craft that follow, assembly, flight, and landing. After that, the about section links the CV, references, writing, and the companies that already trusted the work.

## Pages

- Home: ${ profile.siteUrl }/
- Blog: ${ profile.siteUrl }/blog/
- Libs: ${ profile.siteUrl }/libs/
- CV: ${ profile.siteUrl }${ profile.cvPath }

## Author

- **Name:** ${ profile.name }
- **Website:** ${ profile.siteUrl }
- **LinkedIn:** ${ profile.urls.linkedIn }
- **GitHub:** ${ profile.urls.gitHub }
- **Stack Overflow:** ${ profile.urls.stackOverflow }
`;

writeFileSync(new URL('../public/llms.txt', import.meta.url), llms);
