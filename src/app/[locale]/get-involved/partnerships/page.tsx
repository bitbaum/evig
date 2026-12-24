import { Target, Globe, Share2, Users } from 'lucide-react';
import { TopicPage, topicMetadata, type TopicPageProps } from '../TopicPage';

export const generateMetadata = (props: TopicPageProps) => topicMetadata(props, 'partnerships');

export default function PartnershipsPage(props: TopicPageProps) {
  return (
    <TopicPage
      {...props}
      topic="partnerships"
      icons={[Target, Globe, Share2, Users]}
      ctaHref="/get-involved/kontakt?thema=partnerschaft"
    />
  );
}
