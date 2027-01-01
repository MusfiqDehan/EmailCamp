'use client';

import { TemplateEditorForm } from '@/features/templates/components/TemplateEditorForm';

export default function NewTemplatePage() {
  return <TemplateEditorForm scope="organization" mode="create" />;
}
