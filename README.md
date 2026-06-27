# unclear days

A static personal blog with the existing unclear days design and a Decap CMS admin panel.

## 1. Run The Website Locally

This site is static, but the blog data is generated from Markdown files before you open it.

```bash
npm run build
npm start
```

Then open the local URL that the server prints, usually `http://localhost:3000`.

You can also open `index.html` directly, but using a local server is better once the site has CMS/admin files.

## 2. Open The Admin Dashboard

The Decap CMS dashboard lives at:

```text
/admin
```

Locally, that is usually:

```text
http://localhost:3000/admin
```

The admin panel is configured in `admin/config.yml`. It edits Markdown files in `content/posts` and uploads cover images into `assets/uploads`.

## 3. Create A New Post

In the admin dashboard:

1. Open `/admin`.
2. Choose `Posts`.
3. Click `New Post`.
4. Fill in title, date, category, excerpt, cover image, tags, published status, and body content.
5. Save the post.
6. Publish it when it is ready.

To add a post manually without the CMS:

1. Copy an existing Markdown file in `content/posts`.
2. Rename the copied file.
3. Change the frontmatter fields at the top.
4. Write the body content below the second `---`.
5. Run `npm run build`.

Only posts with `published: true` are shown on the public site.

## 4. Deploy To Netlify

1. Push this project to a GitHub or GitLab repository.
2. In Netlify, create a new site from that repository.
3. Use these build settings:
   - Build command: `npm run build`
   - Publish directory: `.`
4. Deploy the site.

The included `netlify.toml` already sets those values for Netlify.

## 5. Enable Login And Authentication

Decap CMS needs a hosted Git backend before web login can work. This project is configured for Netlify Git Gateway:

```yaml
backend:
  name: git-gateway
```

After deploying to Netlify:

1. Open your Netlify site dashboard.
2. Enable Netlify Identity for the site.
3. Enable Git Gateway.
4. Invite yourself as a user.
5. Accept the invite from your email.
6. Visit `https://your-site-name.netlify.app/admin`.
7. Log in and manage posts.

Until Netlify Identity and Git Gateway are enabled on the deployed site, `/admin` will load but real login/publishing will not work.

## Content Files

Posts live in:

```text
content/posts
```

Cover images uploaded through Decap CMS are stored in:

```text
assets/uploads
```

The public site reads the generated `posts.js` file. Do not edit `posts.js` by hand; edit Markdown posts or use `/admin`, then run:

```bash
npm run build
```
