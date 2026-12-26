import { randomInt } from 'node:crypto';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { Search, ChefHat, Sparkles } from 'lucide-react';
import { Layout } from '@/components/layout';
import { RecipeGrid } from '@/modules/recipe/components';
import { Button } from '@/components/ui/button';
import { createRecipeService } from '@/modules/recipe/services';
import { config } from '@/lib/config';
import { HomeCarousel } from '@/modules/recipe/components/HomeCarousel';
import { getHomeHighlights } from '@/lib/home-highlights';
import { getBaseUrl } from '@/lib/server-utils';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const baseUrl = await getBaseUrl();
  const homeUrl = `${baseUrl}/${locale}`;

  return {
    title: config.appName,
    alternates: { canonical: homeUrl },
    description: t('defaultDescription'),
    openGraph: {
      title: config.appName,
      description: t('defaultDescription'),
      url: homeUrl,
      siteName: config.appName,
      locale: locale,
      type: 'website',
    },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations();
  const recipeService = createRecipeService(locale);
  const recipes = await recipeService.getRecipeCards(
    { status: ['published'] },
    { field: 'latestCooked', direction: 'desc' }
  );

  const highlights = await getHomeHighlights(recipes);

  return (
    <Layout>
      {highlights.length > 0 ? <HomeCarousel key={JSON.stringify(highlights)} slides={highlights} locale={locale} initialIndex={randomInt(highlights.length)} /> : (
      <section className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-primary/5 to-background p-8 md:p-12">
        <div className="relative z-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            <Sparkles className="h-4 w-4" />
            {t('home.personalCollection')}
          </div>
          <h1 className="mb-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight md:text-5xl lg:text-6xl">
            {t('home.myRecipes')}
          </h1>
          <p className="mb-8 max-w-2xl text-lg text-muted-foreground md:text-xl">
            {t('home.heroDescription')}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href={`/${locale}/search`}>
                <Search className="mr-2 h-4 w-4" />
                {t('home.searchRecipes')}
              </Link>
            </Button>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
      </section>
      )}

      {/* Stats Section (if recipes exist) */}
      {recipes.length > 0 && (
        <section className="mb-10">
          <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <ChefHat className="h-4 w-4 text-primary" />
              </div>
              <span dangerouslySetInnerHTML={{ 
                __html: t('home.recipesCount', { count: recipes.length }).replace(
                  String(recipes.length), 
                  `<strong class="text-foreground">${recipes.length}</strong>`
                )
              }} />
            </div>
          </div>
        </section>
      )}

      {/* Recipes Section */}
      <section>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-[1.75rem] font-semibold leading-tight tracking-tight sm:text-3xl">{t('home.latestRecipes')}</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/${locale}/search`}>{t('home.viewAll')}</Link>
          </Button>
        </div>

        <RecipeGrid recipes={recipes} />

        {/* Empty State */}
        {recipes.length === 0 && (
          <div className="mt-8 rounded-2xl border-2 border-dashed border-muted-foreground/20 bg-muted/30 p-12 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <ChefHat className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">{t('home.noRecipesYet')}</h3>
            <p className="mb-6 text-muted-foreground">
              {t('home.addFirstRecipe')}
            </p>
          </div>
        )}
      </section>
    </Layout>
  );
}
