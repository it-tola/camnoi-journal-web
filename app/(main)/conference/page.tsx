import { NewsCard } from '@/components/features/NewsCard';
import { DateStatusBadge } from '@/components/features/DateStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DetailList } from '@/components/ui/DetailList';
import { FeatureCard } from '@/components/ui/FeatureCard';
import { PageHero } from '@/components/ui/PageHero';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { conference, importantDates, pillars, snapshotItems } from '@/lib/data/conference';
import { newsArticles } from '@/lib/data/news';

export default function ConferenceHomePage() {
  return (
    <>
      <PageHero
        hasBackgroundImage
        title={conference.fullName}
        description={conference.tagline}
        actions={
          <>
            <Button href="/submit">Submit a paper</Button>
            <Button href="/conference/registration" variant="outlineLight">
              Register now
            </Button>
          </>
        }
        aside={
          <Card className="p-6 text-ink">
            <h2 className="text-lg font-semibold">Conference snapshot</h2>
            <DetailList items={snapshotItems} />
          </Card>
        }
      />
      <Section tone="surface">
        <SectionHeading
          title="Key conference deadlines"
          action={{ label: 'Full timeline', href: '/conference/important-dates' }}
        />
        <ul className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
          {importantDates.map(({ label, date, status }) => (
            <Card key={label} as="li" className="p-5">
              <p className="text-muted">{label}</p>
              <p className="my-2 font-semibold">{date}</p>
              <DateStatusBadge status={status} />
            </Card>
          ))}
        </ul>
      </Section>
      <Section>
        <SectionHeading
          title="Three core research pillars"
          description="Interdisciplinary domains anchoring the conference."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {pillars.map((pillar) => (
            <FeatureCard key={pillar.title} {...pillar} />
          ))}
        </div>
      </Section>
      <Section tone="surface">
        <SectionHeading
          title="Latest conference news"
          action={{ label: 'All announcements', href: '/conference/news' }}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {newsArticles.slice(0, 3).map((article) => (
            <NewsCard key={article.slug} article={article} />
          ))}
        </div>
      </Section>
    </>
  );
}
