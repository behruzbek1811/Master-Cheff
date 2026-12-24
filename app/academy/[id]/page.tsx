import { TOPICS } from "@/lib/content/topics";
import Lesson from "@/components/Lesson";
export const dynamicParams = false;
export const generateStaticParams = () => TOPICS.map((t) => ({ id: t.id }));
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Lesson key={id} id={id} />;
}
