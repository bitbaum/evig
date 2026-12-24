import { Cpu, Calendar, Users, BookOpen } from 'lucide-react';
import { TopicPage, topicMetadata, type TopicPageProps } from '../TopicPage';

export const generateMetadata = (props: TopicPageProps) => topicMetadata(props, 'itHilfeTechniker');

export default function ITHilfeTechnikerPage(props: TopicPageProps) {
  return (
    <TopicPage
      {...props}
      topic="itHilfeTechniker"
      icons={[Cpu, Calendar, Users, BookOpen]}
      ctaHref="/profil/techniker"
    />
  );
}
