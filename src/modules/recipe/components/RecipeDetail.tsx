'use client';

import { Link } from '@/navigation';
import {
  Clock,
  ChefHat,
  Calendar,
  ExternalLink,
  Printer,
  ArrowLeft,
  Timer,
  Flame,
  Layers,
  Hourglass,
} from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Recipe } from '@/modules/recipe/domain';
import { ImageGallery } from './ImageGallery';
import { IngredientList } from './IngredientList';
import { InstructionList } from './InstructionList';
import { ComponentIngredientList, ComponentInstructionList } from './ComponentList';
import { formatTime, formatDate } from '@/modules/shared/utils';
import { getDifficultyConfig } from './RecipeCard';
import { GenerateShoppingListButton } from '@/modules/shopping/components/GenerateShoppingListButton';
import { useState } from 'react';
import { CookingMode } from './CookingMode';

interface RecipeDetailProps {
  recipe: Recipe;
  locale: string;
  imageUrls?: Record<string, string>;
  imageCrop?: import('@/lib/card-image-crops').CardImageCrop;
}

/**
 * Full recipe detail view
 */
export function RecipeDetail({ recipe, locale, imageUrls, imageCrop }: RecipeDetailProps) {
  const t = useTranslations();
  const format = useFormatter();
  const difficulty = getDifficultyConfig(t)[recipe.difficulty];
  const [servings, setServings] = useState(recipe.servings);
  const [cookingModeOpen, setCookingModeOpen] = useState(false);

  // Calculate totals from components if present, otherwise use recipe-level values
  const totalPrepTime = recipe.components
    ? recipe.components.reduce((sum, component) => {
        if (component.reference) return sum;
        return sum + (component.prepTime ?? 0);
      }, 0) || recipe.prepTime
    : recipe.prepTime;

  const totalCookTime = recipe.components
    ? recipe.components.reduce((sum, component) => {
        if (component.reference) return sum;
        return sum + (component.cookTime ?? 0);
      }, 0) || recipe.cookTime
    : recipe.cookTime;

  const totalWaitTime = recipe.components
    ? recipe.components.reduce((sum, component) => {
        if (component.reference) return sum;
        return sum + (component.waitTime ?? 0);
      }, 0) || (recipe.waitTime ?? 0)
    : (recipe.waitTime ?? 0);

  const handlePrint = () => {
    window.print();
  };

  const cookingDates = recipe.cookedOn?.length ? (
    <Card className="mt-6 border-0 shadow-sm">
      <CardContent className="p-6">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <Calendar className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          {t('recipe.cookedOn')}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {[...new Set(recipe.cookedOn)].sort().map(date => (
            <li key={date}>
              <Badge variant="secondary">
                <time dateTime={date}>
                  {format.dateTime(new Date(date), { dateStyle: 'long', timeZone: 'UTC' })}
                </time>
              </Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  ) : null;

  return (
    <article className="mx-auto max-w-5xl">
      {/* Back navigation */}
      <div className="mb-6 print:hidden">
        <Button variant="ghost" size="sm" asChild className="-ml-3">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('recipe.backToRecipes')}
          </Link>
        </Button>
      </div>

      {/* Header section with image */}
      <div className="mb-8 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
        <ImageGallery
          images={recipe.images}
          imageUrls={imageUrls}
          slug={recipe.slug}
          title={recipe.title}
          autoRotate={recipe.headerImageRotation}
          crop={imageCrop}
        />

        <div className="p-6 md:p-8">
          {/* Title row */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {recipe.status === 'draft' && (
                  <Badge className="bg-yellow-500 text-white">{t('recipe.draft')}</Badge>
                )}
                <Badge
                  variant="secondary"
                  className={`${difficulty.className} flex items-center gap-0.5 border-0`}
                >
                  {difficulty.icon}
                  <span className="ml-1">{difficulty.label}</span>
                </Badge>
              </div>
              <h1 className="font-display text-[1.875rem] font-semibold leading-[1.15] tracking-[-0.035em] md:text-[2.5rem] lg:text-[2.75rem]">
                {recipe.title}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <Button size="sm" className="gap-2" onClick={() => setCookingModeOpen(true)} disabled={!recipe.instructions.length && !recipe.components?.some(component => component.instructions.length)}>
                <ChefHat className="h-4 w-4" aria-hidden="true" />{t('cooking.start')}
              </Button>
              <GenerateShoppingListButton
                recipes={[{ slug: recipe.slug, servings }]}
                title={`Shopping List - ${recipe.title}`}
                locale={locale}
                variant="outline"
                size="sm"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="hidden md:flex"
              >
                <Printer className="mr-2 h-4 w-4" />
                {t('recipe.print')}
              </Button>
            </div>
          </div>

          {/* Description */}
          {recipe.description && (
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              {recipe.description}
            </p>
          )}

          {/* Quick stats */}
          <div className={`mt-6 grid grid-cols-2 gap-4 ${totalWaitTime > 0 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
            <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <Timer className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatTime(totalPrepTime)}</p>
                <p className="text-xs text-muted-foreground">{t('recipe.prepTime')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10">
                <Flame className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatTime(totalCookTime)}</p>
                <p className="text-xs text-muted-foreground">{t('recipe.cookTime')}</p>
              </div>
            </div>
            {totalWaitTime > 0 && (
              <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                  <Hourglass className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{formatTime(totalWaitTime)}</p>
                  <p className="text-xs text-muted-foreground">{t('recipe.waitTime')}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                <Clock className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {formatTime(recipe.totalTime ?? recipe.prepTime + recipe.cookTime)}
                </p>
                <p className="text-xs text-muted-foreground">{t('recipe.totalTime')}</p>
              </div>
            </div>
          </div>

          {/* Tags */}
          {recipe.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {recipe.tags.map((tag) => (
                <Link key={tag} href={`/search?tag=${tag}`}>
                  <Badge
                    variant="outline"
                    className="cursor-pointer transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    {tag}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main content */}
      {recipe.components && recipe.components.length > 0 ? (
        /* Component-based recipe layout */
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Ingredients sidebar */}
          <div className="lg:col-span-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
                  <Layers className="h-5 w-5 text-primary" />
                  {t('recipe.ingredients')}
                  <Badge variant="secondary" className="ml-auto">
                    {t('recipe.parts', { count: recipe.components.length })}
                  </Badge>
                </h2>
                <ComponentIngredientList
                  components={recipe.components}
                  defaultServings={recipe.servings}
                  servings={servings}
                  onServingsChange={setServings}
                />
              </CardContent>
            </Card>
          </div>

          {/* Instructions */}
          <div className="lg:col-span-8">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6 md:p-8">
                <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
                  {t('recipe.instructions')}
                  <Badge variant="secondary" className="ml-2">
                    {t('recipe.parts', { count: recipe.components.length })}
                  </Badge>
                </h2>
                <ComponentInstructionList 
                  components={recipe.components}
                  originalServings={recipe.servings}
                  currentServings={servings}
                />
              </CardContent>
            </Card>

            {/* Notes */}
            {recipe.notes && (
              <Card className="mt-6 border-0 bg-amber-50 shadow-sm dark:bg-amber-950/20">
                <CardContent className="p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-amber-800 dark:text-amber-200">
                    <span className="text-xl">💡</span>
                    {t('recipe.tipsAndNotes')}
                  </h2>
                  <ul className="space-y-2 text-sm leading-relaxed text-amber-900/80 dark:text-amber-100/80">
                    {recipe.notes.split('\n').filter(line => line.trim()).map((note, index) => (
                      <li key={index} className="flex gap-2">
                        <span className="text-amber-600 dark:text-amber-400">•</span>
                        <span>{note.replace(/^[-•]\s*/, '')}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {cookingDates}

            {/* Sources */}
            {recipe.sources.length > 0 && (
              <Card className="mt-6 border-0 shadow-sm">
                <CardContent className="p-6">
                  <h2 className="mb-4 text-lg font-semibold">{t('recipe.inspiredBy')}</h2>
                  <ul className="space-y-2">
                    {recipe.sources.map((source, index) => (
                      <li key={index}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-primary transition-colors hover:underline"
                        >
                          <ExternalLink className="h-4 w-4" />
                          {source.title || source.url}
                        </a>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      ) : (
        /* Simple recipe layout */
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Ingredients sidebar */}
          <div className="lg:col-span-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
                  <ChefHat className="h-5 w-5 text-primary" />
                  {t('recipe.ingredients')}
                </h2>
                <IngredientList
                  ingredients={recipe.ingredients}
                  defaultServings={recipe.servings}
                  servings={servings}
                  onServingsChange={setServings}
                />
              </CardContent>
            </Card>
          </div>

          {/* Instructions */}
          <div className="lg:col-span-8">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6 md:p-8">
                <h2 className="mb-6 text-xl font-semibold">{t('recipe.instructions')}</h2>
                <InstructionList 
                  instructions={recipe.instructions}
                  originalServings={recipe.servings}
                  currentServings={servings}
                />
              </CardContent>
            </Card>

            {/* Notes */}
            {recipe.notes && (
              <Card className="mt-6 border-0 bg-amber-50 shadow-sm dark:bg-amber-950/20">
                <CardContent className="p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-amber-800 dark:text-amber-200">
                    <span className="text-xl">💡</span>
                    {t('recipe.tipsAndNotes')}
                  </h2>
                  <ul className="space-y-2 text-sm leading-relaxed text-amber-900/80 dark:text-amber-100/80">
                    {recipe.notes.split('\n').filter(line => line.trim()).map((note, index) => (
                      <li key={index} className="flex gap-2">
                        <span className="text-amber-600 dark:text-amber-400">•</span>
                        <span>{note.replace(/^[-•]\s*/, '')}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {cookingDates}

            {/* Sources */}
            {recipe.sources.length > 0 && (
              <Card className="mt-6 border-0 shadow-sm">
                <CardContent className="p-6">
                  <h2 className="mb-4 text-lg font-semibold">{t('recipe.inspiredBy')}</h2>
                  <ul className="space-y-2">
                    {recipe.sources.map((source, index) => (
                      <li key={index}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-primary transition-colors hover:underline"
                        >
                          <ExternalLink className="h-4 w-4" />
                          {source.title || source.url}
                        </a>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Footer meta */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {t('recipe.created')}: {formatDate(recipe.createdAt, locale)}
          </span>
          {recipe.updatedAt && (
            <span>{t('recipe.lastUpdated')}: {formatDate(recipe.updatedAt, locale)}</span>
          )}
        </div>
        <Button variant="outline" size="sm" asChild className="print:hidden">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('recipe.backToRecipes')}
          </Link>
        </Button>
      </div>
      {cookingModeOpen && <CookingMode key={`${locale}-${recipe.slug}`} recipe={recipe} locale={locale} servings={servings} onClose={value => { setServings(value); setCookingModeOpen(false); }} />}
    </article>
  );
}
