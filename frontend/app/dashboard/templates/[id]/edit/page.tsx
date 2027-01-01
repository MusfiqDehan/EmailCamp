'use client';

import { useParams } from 'next/navigation';
import { TemplateEditorForm } from '@/features/templates/components/TemplateEditorForm';

export default function EditTemplatePage() {
  const params = useParams<{ id: string }>();
  return <TemplateEditorForm scope="organization" mode="edit" templateId={params.id} />;
}
