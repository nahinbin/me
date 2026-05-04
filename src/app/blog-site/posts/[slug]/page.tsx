import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/blog-store";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function BlogPostPage(props: PageProps) {
  const { slug } = await props.params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <main className="min-h-dvh bg-zinc-950 text-zinc-100">
      <div className="mx-auto w-full max-w-3xl px-6 py-10 md:px-10 md:py-14">
        <Link className="text-xs text-zinc-500 transition hover:text-zinc-300" href="/">
          ←
        </Link>

        <article className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-900/35 p-6 md:p-8">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
            {post.title}
          </h1>

          {post.imageUrl ? (
            <div className="mt-6 overflow-hidden rounded-xl border border-zinc-800">
              <Image
                src={post.imageUrl}
                alt={post.title}
                width={1200}
                height={630}
                className="h-auto w-full"
              />
            </div>
          ) : null}

          <p className="mt-6 whitespace-pre-line text-base leading-8 text-zinc-300">{post.content}</p>
        </article>
      </div>
    </main>
  );
}
