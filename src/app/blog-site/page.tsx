import Link from "next/link";
import { getPosts } from "@/lib/blog-store";

export default async function BlogHomePage() {
  const posts = await getPosts();

  return (
    <main className="min-h-dvh bg-zinc-950 text-zinc-100">
      <div className="mx-auto w-full max-w-5xl px-6 py-10 md:px-10 md:py-14">
        <header className="mb-8 border-b border-zinc-800 pb-5">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Posts</h1>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="group rounded-2xl border border-zinc-800 bg-zinc-900/35 p-5 transition hover:border-zinc-600"
            >
              <h2 className="mt-2 text-xl font-semibold leading-tight text-zinc-100">
                <Link className="hover:text-white" href={`/posts/${post.slug}`}>
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-400">{post.excerpt}</p>
              <div className="mt-5">
                <Link
                  className="inline-flex items-center text-sm text-zinc-300 transition group-hover:text-white"
                  href={`/posts/${post.slug}`}
                >
                  →
                </Link>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
