import { Metadata } from 'next';
import TemplatesPageClient from './TemplatesPageClient';

export const metadata: Metadata = {
  title:       'Resume Templates | ResumeAI',
  description: 'Browse professional resume templates. ATS-friendly, customizable, and ready to download.',
};

export default function TemplatesPage() {
  return <TemplatesPageClient />;
}
