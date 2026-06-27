const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const postsDir = path.join(root, "content", "posts");
const outFile = path.join(root, "posts.js");

function slugFromFilename(filename) {
  return filename
    .replace(/\.md$/i, "")
    .replace(/^\d{4}-\d{2}-\d{2}-/, "");
}

function stripQuotes(value) {
  return value.replace(/^["']|["']$/g, "");
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);

  if (!match) {
    throw new Error("Markdown post is missing frontmatter.");
  }

  const frontmatter = {};
  const lines = match[1].split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const keyValue = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);

    if (!keyValue) {
      continue;
    }

    const key = keyValue[1];
    const rawValue = keyValue[2];

    if (rawValue === "") {
      const list = [];

      while (lines[i + 1] && /^\s*-\s+/.test(lines[i + 1])) {
        i += 1;
        list.push(stripQuotes(lines[i].replace(/^\s*-\s+/, "").trim()));
      }

      frontmatter[key] = list;
      continue;
    }

    if (rawValue === "true" || rawValue === "false") {
      frontmatter[key] = rawValue === "true";
    } else {
      frontmatter[key] = stripQuotes(rawValue.trim());
    }
  }

  return {
    data: frontmatter,
    body: match[2].trim(),
  };
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).toLowerCase();
}

function readPosts() {
  return fs.readdirSync(postsDir)
    .filter((filename) => filename.endsWith(".md"))
    .map((filename) => {
      const filePath = path.join(postsDir, filename);
      const { data, body } = parseFrontmatter(fs.readFileSync(filePath, "utf8"));

      return {
        id: data.id || slugFromFilename(filename),
        title: data.title || "untitled",
        date: formatDate(data.date || ""),
        rawDate: data.date || "",
        category: data.category || "journal",
        excerpt: data.excerpt || "",
        image: data.image || "",
        tags: Array.isArray(data.tags) ? data.tags : [],
        published: data.published !== false,
        body,
      };
    })
    .filter((post) => post.published)
    .sort((a, b) => new Date(b.rawDate) - new Date(a.rawDate))
    .map(({ rawDate, published, ...post }) => post);
}

const posts = readPosts();
const output = `// Generated from /content/posts by scripts/build-posts.js.\n// To add a new blog post, copy one Markdown post in /content/posts, change the details, and save.\n// You can also create posts in /admin after deploying with Decap CMS.\n// Run npm run build after manual Markdown edits so the website can read the latest posts.\nconst POSTS = ${JSON.stringify(posts, null, 2)};\n`;

fs.writeFileSync(outFile, output);
console.log(`Generated ${path.relative(root, outFile)} from ${posts.length} published posts.`);
