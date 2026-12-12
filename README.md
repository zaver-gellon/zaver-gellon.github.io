# Zaver

Personal portfolio. Plain HTML, CSS, and JavaScript. No build step.

The page reads copy and contact links from [`data/site.js`](data/site.js) and project cards from [`data/projects.js`](data/projects.js).

## Preview locally

From this folder:

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

Use a local server so the browser loads the scripts the same way GitHub Pages will. Refresh after you edit a data file.

## Add a project

Edit `data/projects.js` and add one object to `window.PROJECTS`:

```js
{
  title: "Project title",
  description: "One or two sentences.",
  image: "images/your-photo.jpg",
  alt: "What the image shows",
  github: "https://github.com/zaver-gellon/your-repo",
},
```

Leave `image` as `""` to show the grayscale placeholder. Cards lay out as one column on a phone and two columns on a wide screen. A single project stays a modest card instead of stretching across the page.

## Swap images

Put image files in [`images/`](images/). JPG, PNG, WEBP, GIF, and SVG all work. Reference the file from the project entry, for example `images/drone.jpg`.

Photos are shown in grayscale even if the file has color. `images/placeholder.svg` is used when a path is empty or the file is missing. `images/favicon.svg` is the tab icon.

## Edit email, LinkedIn, and the intro

Edit `data/site.js`.

- `name` and `tagline` are the hero.
- `about.lead` and `about.detail` are the About section.
- `contact` is the link list. Email and LinkedIn are marked with `"placeholder": true`, which shows a Placeholder label on the page. Set that to `false` after you replace the address, and update both `href` and `text`.

```js
{
  label: "Email",
  href: "mailto:you@scu.edu",
  text: "you@scu.edu",
  placeholder: false,
},
```

GitHub is [https://github.com/zaver-gellon](https://github.com/zaver-gellon).

## Deploy on GitHub Pages

Push the repository to GitHub, then:

1. Open the repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Branch: `main`. Folder: `/ (root)`.
4. Save.

There is no build. `.nojekyll` is included so GitHub Pages serves the files as-is.

### User site: `zaver-gellon.github.io`

Name the GitHub repository exactly `zaver-gellon.github.io`. After Pages is enabled on `main`, the site is published at:

[https://zaver-gellon.github.io/](https://zaver-gellon.github.io/)

### Project site

Any other repository name is served at `https://zaver-gellon.github.io/<repository>/`. Paths in this project are relative, so the same files work at the domain root and in a project subdirectory.

The first deploy can take a minute. The Pages settings page shows the live URL when it is ready.
