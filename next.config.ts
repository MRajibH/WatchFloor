import type { NextConfig } from 'next';
import createMDX from '@next/mdx';
import { createCssVariablesTheme } from 'shiki';

/**
 * The site is plain files: `next build` writes everything to `out/`.
 * Set NEXT_PUBLIC_BASE_PATH (for example "/watchfloor") when the site is
 * served from a sub-folder, as on GitHub Pages project sites.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  ...(basePath ? { basePath } : {}),
  images: { unoptimized: true },
};

// Code colours come from CSS variables, so one build serves both themes.
const codeTheme = createCssVariablesTheme({
  name: 'watchfloor',
  variablePrefix: '--code-',
  variableDefaults: {},
  fontStyle: false,
});

// Turbopack only accepts plugins by name, with options that survive JSON.
const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-gfm', 'remark-frontmatter'],
    rehypePlugins: [
      'rehype-slug',
      [
        '@shikijs/rehype',
        {
          theme: JSON.parse(JSON.stringify(codeTheme)),
          langs: [
            'bash', 'python', 'powershell', 'json', 'yaml', 'sql', 'kusto',
            'html', 'javascript', 'typescript', 'http', 'ini', 'docker', 'log',
          ],
          fallbackLanguage: 'text',
          addLanguageClass: true,
        },
      ],
    ],
  },
});

export default withMDX(nextConfig);
