import Studio from '@/components/Studio';
import { MODULE_CONFIGS } from '@/lib/engine';
import en from '@/lib/i18n/en.json';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(MODULE_CONFIGS).map((module) => ({ module }));

export async function generateMetadata({ params }) {
  const { module } = await params;
  return { title: en.modules[module].replace(/^\d+\.\s*/, '') };
}

export default async function Page({ params }) {
  const { module } = await params;
  return <Studio key={module} mod={module} />;
}
