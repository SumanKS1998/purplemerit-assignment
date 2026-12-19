# Coding Principles

- Prefer simple, readable code over clever abstractions.
- Do not overengineer.
- Do not create abstractions for one-time use.
- Keep components small and focused, but avoid unnecessary fragmentation.
- Use built-in React and Next.js features before adding libraries.
- Avoid unnecessary useEffect, useMemo and useCallback.
- Use Server Components by default in Next.js.
- Use Client Components only when interactivity requires them.
- Keep state local to the component that needs it.
- Avoid unnecessary global state management.
- Do not introduce dependencies without a clear reason.
- Follow the existing project structure and conventions.
- Do not rewrite working code unnecessarily.
- Make the smallest change that solves the problem.
- Explain architectural decisions briefly.

## Performance and SEO

- Keep pages server-rendered by default and keep client boundaries small so the browser downloads and hydrates only the code needed for interaction.
- Prefer semantic HTML and native browser behavior; keep content readable and useful without JavaScript where practical.
- Use `next/image` for raster images, provide dimensions or layout sizing, and prioritize only the image that is actually the page's largest contentful paint element.
- Use `next/font` with only the needed font families, subsets, and weights.
- Keep dependencies, third-party scripts, and client-side effects to what the experience needs.
- Give each indexable route a specific title and description. Use canonical URLs, social preview images, `robots`, and sitemaps when the public site URL and page content are known.
- Use a clear heading structure, descriptive link text, and accessible labels for interactive controls.
- Add `JobPosting` structured data only for verified job facts; never invent salary, location, dates, requirements, or employment terms for SEO.
