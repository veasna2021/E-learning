import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

export async function Navbar() {
  const session = await auth();

  return (
    <header className="border-b border-black/10 dark:border-white/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight">
          LearnHub
        </Link>

        <form action="/courses" className="hidden flex-1 max-w-md sm:flex">
          <input
            type="search"
            name="q"
            placeholder="Search for courses"
            className="w-full rounded-md border border-black/15 bg-transparent px-3 py-1.5 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
          />
        </form>

        <nav className="flex items-center gap-4 text-sm">
          <Link href="/courses" className="hover:underline">
            Browse
          </Link>

          {session?.user ? (
            <>
              {session.user.role === "INSTRUCTOR" ? (
                <Link href="/instructor/dashboard" className="hover:underline">
                  Instructor
                </Link>
              ) : (
                <Link href="/dashboard" className="hover:underline">
                  My Learning
                </Link>
              )}
              <span className="hidden text-black/60 sm:inline dark:text-white/60">
                {session.user.name}
              </span>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <button
                  type="submit"
                  className="rounded-md border border-black/15 px-3 py-1.5 hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/signin" className="hover:underline">
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-md bg-black px-3 py-1.5 text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
