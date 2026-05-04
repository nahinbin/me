import Link from "next/link";
import { getPosts } from "@/lib/blog-store";

export default async function AdminHomePage() {
  const posts = await getPosts();

  return (
    <main className="mx-auto min-h-dvh w-full max-w-4xl px-6 py-12 md:px-10 md:py-16">
      <header className="mb-8 flex items-end justify-between gap-4 border-b border-zinc-800 pb-6">
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-100 md:text-5xl">Admin</h1>
        <Link className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-900" href="/new">
          New
        </Link>
      </header>

      <section className="space-y-3">
        {posts.map((post) => (
          <article key={post.slug} className="rounded-xl border border-zinc-800 p-4">
            <h2 className="font-medium text-zinc-100">{post.title}</h2>
          </article>
        ))}
      </section>
    </main>
  );
}
