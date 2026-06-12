// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	integrations: [
		starlight({
			title: 'Word\'s Luau Style Guide',
			defaultLocale: 'root',
			locales: {
				root: { label: '한국어', lang: 'ko' },
			},
			sidebar: [
				{
					label: 'Overview',
					items: [{ autogenerate: { directory: 'overview' } }],
				},
				{
					label: 'Introduction',
					items: [{ autogenerate: { directory: 'introduction' } }]
				},
				{
					label: 'Sections',
					items: [{ autogenerate: { directory: 'sections' } }]
				}
			],
		}),
	],
});
