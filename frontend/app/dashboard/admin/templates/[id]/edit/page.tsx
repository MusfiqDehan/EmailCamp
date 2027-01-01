'use client';

import { useParams } from 'next/navigation';
import { TemplateEditorForm } from '@/features/templates/components/TemplateEditorForm';

export default function EditAdminTemplatePage() {
  const params = useParams<{ id: string }>();
  return <TemplateEditorForm scope="admin" mode="edit" templateId={params.id} />;
}
