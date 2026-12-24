import { Code, Cpu, Users, Lightbulb } from 'lucide-react';
import { TopicPage, topicMetadata, type TopicPageProps } from '../TopicPage';

export const generateMetadata = (props: TopicPageProps) => topicMetadata(props, 'technicalExperts');

export default function TechnicalExpertsPage(props: TopicPageProps) {
  return (
    <TopicPage
      {...props}
      topic="technicalExperts"
      icons={[Code, Cpu, Users, Lightbulb]}
      ctaHref="/get-involved/kontakt?thema=technische-experten"
    />
  );
}
