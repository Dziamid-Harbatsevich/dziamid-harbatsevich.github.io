import { observer } from 'mobx-react-lite';
import { usePortfolioStore } from '@/stores/StoreContext';

const RELEVANT_CREDENTIALS: readonly {
  readonly title: string;
  readonly issuer: string;
  readonly year: string;
  readonly href: string;
}[] = [
  {
    title: 'SwaggerHub API Designer',
    issuer: 'SmartBear',
    year: '2021',
    href: '/certificates/2021_certificate_SwaggerHub-API-Designer.pdf',
  },
  {
    title: 'SwaggerHub API Owner',
    issuer: 'SmartBear',
    year: '2021',
    href: '/certificates/2021_certificate_SwaggerHub-API-Owner.pdf',
  },
  {
    title: 'SwaggerHub API Consumer',
    issuer: 'SmartBear',
    year: '2021',
    href: '/certificates/2021_certificate_SwaggerHub-API-Consumer.pdf',
  },
  {
    title: 'ReadyAPI Test Engineering',
    issuer: 'SmartBear',
    year: '2021',
    href: '/certificates/2021_certificate_ReadyAPI-Test-Introductory-Training.pdf',
  },
];

export const EngineeringNotesSection = observer(function EngineeringNotesSection() {
  const store = usePortfolioStore();

  return (
    <section
      id="writing"
      aria-labelledby="writing-heading"
      className="relative mx-auto max-w-6xl border-t border-slate-800/80 px-4 py-16 sm:px-6"
    >
      <div className="grid gap-12 lg:grid-cols-[1.35fr_0.65fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-emerald-400">
            /stack-notes · Technical Deep Dives
          </p>
          <h2 id="writing-heading" className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Architecture &amp; Runtime Notes
          </h2>

          <div className="mt-8 space-y-5">
            {store.posts.map((post) => (
              <article
                key={post.slug}
                className="glass-panel rounded-2xl border border-slate-800/90 p-6 transition hover:border-slate-700"
              >
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400">
                  <time dateTime={post.published_at}>
                    {new Date(post.published_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </time>
                  <span>·</span>
                  <span>{post.reading_time_minutes} min read</span>
                </div>

                <h3 className="mt-2 text-lg font-semibold text-white">{post.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{post.excerpt}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-slate-800 bg-slate-900/90 px-2 py-0.5 font-mono text-[11px] text-emerald-300/90"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside aria-label="Verified API & Systems Credentials" className="space-y-6">
          <div className="glass-panel rounded-2xl border border-slate-800/90 p-6">
            <p className="font-mono text-xs uppercase tracking-wider text-cyan-400">
              Verified Credentials
            </p>
            <h3 className="mt-1 text-lg font-semibold text-white">
              Contract-First &amp; API Governance
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Formal certifications backing specification-driven development, OpenAPI 3.1 contract
              testing, and automated API governance.
            </p>

            <ul className="mt-4 space-y-2.5">
              {RELEVANT_CREDENTIALS.map((cred) => (
                <li key={cred.title}>
                  <a
                    href={cred.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-xs transition hover:border-emerald-500/40 hover:bg-slate-900"
                  >
                    <div>
                      <p className="font-medium text-slate-100 group-hover:text-emerald-200">
                        {cred.title}
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">{cred.issuer}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-300">
                      <span>{cred.year}</span>
                      <span aria-hidden="true">↗</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-panel rounded-2xl border border-emerald-500/25 p-6">
            <h3 className="text-base font-semibold text-white">
              Evaluating for a Staff or Principal Role?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Send role details directly through the isolated hiring pipeline—automatically
              attaching any active referral token to my HR triage queue.
            </p>
            <button
              type="button"
              onClick={store.openInquiryModal}
              className="mt-4 w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Open Direct Hiring Form
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
});
