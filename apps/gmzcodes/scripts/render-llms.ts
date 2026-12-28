import { writeFileSync } from 'node:fs';

import { profile, profileDescription } from '../src/data/profile.constants.ts';

const llms = `# GMZcodes

> ${ profile.name }'s personal website.
> Check it out at ${ profile.siteUrl }!

## Description

${ profileDescription }

## Pages

- Home: ${ profile.siteUrl }/
- Stack: ${ profile.siteUrl }/stack/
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
