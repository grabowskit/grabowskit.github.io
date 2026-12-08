# Tom's Notebook

Personal site for Tom Grabowski, live at [grabowski.org](https://grabowski.org) (`grabowskit.github.io` redirects to the custom domain).

Built with [Jekyll](https://jekyllrb.com/) and deployed automatically from `main` via GitHub Pages (`.github/workflows/jekyll-gh-pages.yml`).

## Structure

- `_config.yml` — Site metadata, social links, Jekyll plugins (`jekyll-feed`, `jekyll-sitemap`), and PostHog settings (`posthog_key`, `posthog_host`).
- `_layouts/` — Shared page layouts (`default.html`, `work.html`, `post.html`).
- `_includes/` — Shared partials (`analytics.html`, `social-links.html`).
- `_work/` — Work history entries (GitHub, dbt Labs, Elastic, RapidEngines / SevOne, LogLogic) with front-matter links to launches, blogs, talks, and videos.
- `_data/projects.yml` — Side projects shown on the homepage and `/projects/`.
- `_drafts/post-template.md` — Template for new `/blog/` posts (copy into `_posts/YYYY-MM-DD-short-title.md`).
- `assets/css/site.css` — Site-wide stylesheet.
- `assets/js/site.js` — Homepage search filter and PostHog event tracking (`site_search`, `outbound_link_clicked`, `file_downloaded`, `email_link_clicked`).
- `index.html`, `projects.html`, `blog/index.html`, `about.html`, `404.html`, `portfolio.html` (redirect to `/#work`).

## Local development

```bash
bundle exec jekyll serve
```

Or if Jekyll is installed globally:

```bash
jekyll serve
```
