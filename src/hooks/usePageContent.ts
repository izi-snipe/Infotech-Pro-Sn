import { useState, useEffect, useMemo } from 'react';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  CMS_MODULES,
  CmsFaqItem,
  CmsModuleSlug,
  CmsProjectItem,
  CmsSeoData,
  CmsSimulatorItem,
  CmsTestimonialItem,
  DEFAULT_DYNAMIC_BLOCKS,
  DEFAULT_FAQS,
  DEFAULT_PROJECTS,
  DEFAULT_SIMULATOR_ITEMS,
  DEFAULT_TESTIMONIALS,
  DynamicBlocksPayload,
} from '../lib/cmsConfig';

export function usePageContent<T extends Record<string, string>>(
  slug: string,
  defaultContent: T
): T {
  const [rawOverrides, setRawOverrides] = useState<Partial<T>>({});

  useEffect(() => {
    const docRef = doc(db, 'pages', slug);
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.content && typeof data.content === 'string') {
            try {
              const parsed = JSON.parse(data.content) as Partial<T>;
              setRawOverrides(parsed || {});
            } catch (e) {
              console.error('Failed to parse page content', e);
            }
          }
        } else {
          setRawOverrides({});
        }
      },
      (error) => {
        console.error('Error fetching page content:', error);
      }
    );

    return () => unsubscribe();
  }, [slug]);

  return useMemo(() => ({ ...defaultContent, ...rawOverrides }), [defaultContent, rawOverrides]);
}

export function usePageSeo(slug: CmsModuleSlug | undefined): CmsSeoData | null {
  const defaultSeo = slug ? CMS_MODULES[slug]?.defaultSeo || null : null;
  const [seoOverride, setSeoOverride] = useState<Partial<CmsSeoData> | null>(null);

  useEffect(() => {
    if (!slug) {
      setSeoOverride(null);
      return;
    }

    const docRef = doc(db, 'pages', slug);
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists() && docSnap.data()?.seo) {
          setSeoOverride(docSnap.data().seo as Partial<CmsSeoData>);
        } else {
          setSeoOverride(null);
        }
      },
      (error) => {
        console.error('Error fetching page SEO:', error);
      }
    );

    return () => unsubscribe();
  }, [slug]);

  return useMemo(() => {
    if (!defaultSeo) return null;
    if (!seoOverride) return defaultSeo;
    return {
      title: seoOverride.title?.trim() ? seoOverride.title : defaultSeo.title,
      description: seoOverride.description?.trim()
        ? seoOverride.description
        : defaultSeo.description,
      keywords: seoOverride.keywords !== undefined ? seoOverride.keywords : defaultSeo.keywords,
      ogImage: seoOverride.ogImage?.trim() ? seoOverride.ogImage : defaultSeo.ogImage,
    };
  }, [defaultSeo, seoOverride]);
}

function parseJsonArray<T>(raw: unknown, fallback: T[]): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function useDynamicCmsBlocks(): DynamicBlocksPayload {
  const [blocks, setBlocks] = useState<DynamicBlocksPayload>(DEFAULT_DYNAMIC_BLOCKS);

  useEffect(() => {
    const docRef = doc(db, 'pages', 'dynamic_blocks');
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists() && docSnap.data()?.content) {
          try {
            const parsed = JSON.parse(docSnap.data().content) as {
              faqsJson?: string;
              testimonialsJson?: string;
              projectsJson?: string;
              simulatorItemsJson?: string;
            };
            setBlocks({
              faqs: parseJsonArray<CmsFaqItem>(parsed.faqsJson, DEFAULT_FAQS),
              testimonials: parseJsonArray<CmsTestimonialItem>(
                parsed.testimonialsJson,
                DEFAULT_TESTIMONIALS
              ),
              projects: parseJsonArray<CmsProjectItem>(parsed.projectsJson, DEFAULT_PROJECTS),
              simulatorItems: parseJsonArray<CmsSimulatorItem>(
                parsed.simulatorItemsJson,
                DEFAULT_SIMULATOR_ITEMS
              ),
            });
          } catch (e) {
            console.error('Failed to parse dynamic CMS blocks:', e);
          }
        } else {
          setBlocks(DEFAULT_DYNAMIC_BLOCKS);
        }
      },
      (error) => {
        console.error('Error fetching dynamic CMS blocks:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  return blocks;
}
