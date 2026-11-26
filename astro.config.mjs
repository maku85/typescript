import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import lessons from 'lessons-theme';

// The only lines to change for a new topic.
const USER = 'maku85';
const REPO = 'typescript';
const TITLE = 'TypeScript';

export default defineConfig({
  site: `https://${USER}.github.io`,
  base: `/${REPO}`,
  integrations: [
    starlight({
      title: TITLE,
      // it: true enables the Italian version under /it/ (see README).
      plugins: [lessons({ repo: `https://github.com/${USER}/${REPO}`, it: true })],
      sidebar: [
        { label: 'Basics', translations: { it: 'Basi' }, items: [{ autogenerate: { directory: 'lessons/basics' } }] },
        { label: 'Core', translations: { it: 'Il cuore del linguaggio' }, items: [{ autogenerate: { directory: 'lessons/core' } }] },
        { label: 'Advanced types', translations: { it: 'Tipi avanzati' }, items: [{ autogenerate: { directory: 'lessons/advanced' } }] },
        { label: 'In practice', translations: { it: 'In pratica' }, items: [{ autogenerate: { directory: 'lessons/practice' } }] },
      ],
    }),
  ],
});
