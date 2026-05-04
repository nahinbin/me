import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
};

const dataDir = path.join(process.cwd(), "data");
const postsFile = path.join(dataDir, "posts.json");
const uploadsDir = path.join(process.cwd(), "public", "uploads");

async function ensurePostsFile() {
  await mkdir(dataDir, { recursive: true });
  try {
    await readFile(postsFile, "utf-8");
  } catch {
    await writeFile(postsFile, "[]", "utf-8");
  }
}

export async function getPosts(): Promise<BlogPost[]> {
  await ensurePostsFile();
  const raw = await readFile(postsFile, "utf-8");
  const parsed = JSON.parse(raw) as BlogPost[];

  return parsed.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const posts = await getPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function makeUniqueSlug(base: string, existing: Set<string>) {
  if (!existing.has(base)) {
    return base;
  }

  let suffix = 2;
  while (existing.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

export async function saveImageFromFile(file: File): Promise<string | undefined> {
  if (!file || file.size === 0) {
    return undefined;
  }

  await mkdir(uploadsDir, { recursive: true });
  const ext = path.extname(file.name) || ".bin";
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const filePath = path.join(uploadsDir, fileName);
  const bytes = await file.arrayBuffer();

  await writeFile(filePath, Buffer.from(bytes));
  return `/uploads/${fileName}`;
}

export async function createPost(input: {
  title: string;
  excerpt: string;
  content: string;
  slug?: string;
  imageUrl?: string;
}): Promise<BlogPost> {
  const title = input.title.trim();
  const excerpt = input.excerpt.trim();
  const content = input.content.trim();

  if (!title || !excerpt || !content) {
    throw new Error("Title, excerpt and content are required.");
  }

  const posts = await getPosts();
  const existing = new Set(posts.map((post) => post.slug));
  const baseSlug = slugify(input.slug?.trim() || title);

  if (!baseSlug) {
    throw new Error("A valid slug could not be generated.");
  }

  const slug = makeUniqueSlug(baseSlug, existing);
  const newPost: BlogPost = {
    slug,
    title,
    excerpt,
    content,
    imageUrl: input.imageUrl,
    createdAt: new Date().toISOString(),
  };

  const updated = [newPost, ...posts];
  await writeFile(postsFile, JSON.stringify(updated, null, 2), "utf-8");
  return newPost;
}
