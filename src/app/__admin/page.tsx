import Link from "next/link";
import { getPosts } from "@/lib/blog-store";

export default async function AdminHomePage() {
  const posts = await getPosts();

  return (
    <main className="mx-auto w-full max-w-4xl p-6 md:p-10">
      <header className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-wide text-zinc-500">admin</p>
          <h1 className="text-3xl font-bold">Blog Admin</h1>
          <p className="mt-1 text-zinc-600 dark:text-zinc-300">
            Manage and upload content for your blog.
          </p>
        </div>
        <Link
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          href="/new"
        >
          New Post
        </Link>
      </header>

      <section className="space-y-3">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
          >
            <h2 className="font-semibold">{post.title}</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-300">{post.excerpt}</p>
            <p className="mt-2 text-xs text-zinc-500">/{post.slug}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
