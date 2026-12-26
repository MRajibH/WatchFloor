/** The one place to change the course name. */
export const site = {
  name: 'Watchfloor',
  tagline: 'Learn to defend a company, one alert at a time.',
  description:
    'A complete cybersecurity course. Start with no background, handle your first security alert in 15 minutes, and finish with work you can show an employer.',
} as const;

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Address of a file in public/, correct even when the site lives in a sub-folder. */
export const asset = (path: string): string => `${basePath}${path}`;
