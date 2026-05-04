import Link from "next/link";
import { getPosts } from "@/lib/blog-store";

export default async function BlogHomePage() {
  const posts = await getPosts();

  return (
    <main className="mx-auto w-full max-w-3xl p-6 md:p-10">
      <header className="mb-8">
        <p className="text-sm uppercase tracking-wide text-zinc-500">blog</p>
        <h1 className="text-3xl font-bold">Nahin&apos;s Blog</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-300">
          Thoughts, updates, and project notes.
        </p>
      </header>

      <section className="space-y-5">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800"
          >
            <h2 className="text-xl font-semibold">
              <Link className="hover:underline" href={`/posts/${post.slug}`}>
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">{post.excerpt}</p>
            <p className="mt-3 text-xs text-zinc-500">
              {new Date(post.createdAt).toLocaleString()}
            </p>
          </article>
        ))}
      </section>
    </main>
  );
}
