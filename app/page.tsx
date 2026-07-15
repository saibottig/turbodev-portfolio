export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-16 px-6 py-24">
      <section>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Hi, I&apos;m Your Name
        </h1>
        <p className="mt-4 max-w-xl text-lg text-neutral-600 dark:text-neutral-400">
          A short introduction about yourself — what you do, what you care
          about, and what you&apos;re working on right now.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Projects</h2>
        <ul className="mt-6 space-y-6">
          <li>
            <h3 className="font-medium">Project One</h3>
            <p className="mt-1 text-neutral-600 dark:text-neutral-400">
              One or two sentences describing the project and your role in it.
            </p>
          </li>
          <li>
            <h3 className="font-medium">Project Two</h3>
            <p className="mt-1 text-neutral-600 dark:text-neutral-400">
              One or two sentences describing the project and your role in it.
            </p>
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Contact</h2>
        <p className="mt-4 text-neutral-600 dark:text-neutral-400">
          Reach me at{' '}
          <a
            href="mailto:you@example.com"
            className="underline underline-offset-4 hover:text-neutral-900 dark:hover:text-neutral-100"
          >
            you@example.com
          </a>
        </p>
      </section>
    </main>
  )
}
