import Image from "next/image";
import { useMessages, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Header } from "@/components/shared/Header";
import { PauseButton } from "@/components/shared/PauseButton";
import { Out } from "@/components/shared/ui";
import { CASE_STUDY_FACTS } from "@/content/projects";
import type { CaseStudySlug } from "@/content/site";
import { Link } from "@/i18n/navigation";
import basinPoster from "@/public/projects/basin.webp";
import fireCalendar from "@/public/projects/fire-calendar.png";
import { ContourField } from "./ContourField";

type Block = { label: string; title: { pre: string; em: string }; body: string[] };
type Flow = { label: string; title: { pre: string; em: string }; intro: string; flow: { name: string; desc: string }[]; outro: string };

function Section({ num, label, title, children }: { num: number; label: string; title: { pre: string; em: string }; children: ReactNode }) {
  return (
    <section className="case-section">
      <div>
        <p className="label">
          <b>{String(num).padStart(2, "0")}</b>
          <span>{label}</span>
        </p>
        <h2>{title.pre + title.em}</h2>
      </div>
      <div className="case-body">{children}</div>
    </section>
  );
}

function Body({ block }: { block: Block | Flow }) {
  if ("body" in block) return block.body.map((p) => <p key={p}>{p}</p>);
  return (
    <>
      <p>{block.intro}</p>
      <ol className="case-steps" role="list">
        {block.flow.map((s) => (
          <li key={s.name}>
            <h3>{s.name}</h3>
            <p>{s.desc}</p>
          </li>
        ))}
      </ol>
      <p>{block.outro}</p>
    </>
  );
}

export function CaseStudy({ slug }: { slug: CaseStudySlug }) {
  const c = useTranslations("common");
  const { basinExplorer: basin, fireCalendar: fire } = useMessages().caseStudies;
  const facts = CASE_STUDY_FACTS[slug];

  const { copy, blocks, links, media } =
    slug === "basin-explorer"
      ? {
          copy: basin,
          blocks: [basin.problem, basin.architecture, basin.pipeline, basin.guardrail, basin.regions],
          links: [
            ["https://basinexplorer.vercel.app/", basin.links.hub],
            ["https://basinexplorer.vercel.app/rionegro", basin.links.rionegro],
            ["https://basinexplorer.vercel.app/cordoba", basin.links.cordoba],
          ],
          media: (
            <video
              className="case-media aspect-video"
              src="/videos/rionegro.mp4"
              poster={basinPoster.src}
              controls
              muted
              playsInline
              preload="none"
              aria-label={`${c("watchDemo")}: Basin Explorer`}
            />
          ),
        }
      : {
          copy: fire,
          blocks: [fire.highlights, fire.problem, fire.approach, fire.validation, fire.ml, fire.product, fire.role],
          links: [
            ["https://fire-calendar.pages.dev/", fire.links.live],
            ["https://www.spaceappschallenge.org/", fire.links.challenge],
          ],
          media: <Image className="case-media" src={fireCalendar} alt={fire.imageAlt} preload sizes="(max-width: 900px) calc(100vw - 40px), 620px" />,
        };

  return (
    <div className="page bg-bg" data-theme="geo">
      <a className="pill solid skip" href="#content">
        {c("skip")}
      </a>
      <Header theme="geo" page={slug} links={[{ href: "/geo#contact", label: c("contact") }]} />
      <main id="content">
        <div className="case-hero">
          <ContourField />
          <div className="wrap">
            <div>
              <Link className="back" href="/geo">
                {copy.back}
              </Link>
              <p className="label mt-4">
                <b>{copy.label}</b>
              </p>
              <h1>{facts.name}</h1>
              <p className="lead">{copy.lede}</p>
              <div className="pills">
                {links.map(([href, label], i) => (
                  <Out key={href} href={href} solid={i === 0}>
                    {label}
                  </Out>
                ))}
                <Out href={facts.code}>{c("code")}</Out>
              </div>
            </div>
            {media}
          </div>
        </div>
        <div className="wrap">
          {blocks.map((b, i) => (
            <Section key={b.label} num={i + 1} label={b.label} title={b.title}>
              <Body block={b} />
            </Section>
          ))}
          <Section num={blocks.length + 1} label={copy.stack.label} title={copy.stack.title}>
            <dl className="kit">
              <div>
                <dt>{copy.stack.core}</dt>
                <dd>{facts.core.join(", ")}</dd>
              </div>
              <div>
                <dt>{copy.stack.also}</dt>
                <dd>{facts.also.join(", ")}</dd>
              </div>
            </dl>
          </Section>
        </div>
      </main>
      <footer className="footer">
        <div className="wrap">
          <Link className="back" href="/geo">
            {copy.back}
          </Link>
          <span className="self-center">© 2026 {c("name")}</span>
        </div>
      </footer>
      <div className="hud">
        <PauseButton className="pill" pause={c("pauseMotion")} play={c("playMotion")} />
      </div>
    </div>
  );
}
