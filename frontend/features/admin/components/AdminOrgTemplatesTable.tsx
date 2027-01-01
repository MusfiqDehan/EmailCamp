'use client';

import { Edit, Eye, Trash2, Users } from 'lucide-react';
import { getCategoryInfo } from '@/config/template-utils';
import type { AdminTemplateItem } from './AdminTemplatePreviewDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface AdminOrgTemplatesTableProps {
  templates: AdminTemplateItem[];
  onView: (template: AdminTemplateItem) => void;
  onEdit: (template: AdminTemplateItem) => void;
  onDelete: (template: AdminTemplateItem) => void;
}

export function AdminOrgTemplatesTable({
  templates,
  onView,
  onEdit,
  onDelete,
}: AdminOrgTemplatesTableProps) {
  if (templates.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No organization templates"
        description="Templates created by individual organizations will appear here."
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Template</TableHead>
            <TableHead>Organization</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Uses</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {templates.map((template) => {
            const categoryInfo = getCategoryInfo(template.category);
            return (
              <TableRow key={template.id}>
                <TableCell className="min-w-[220px]">
                  <div className="font-semibold text-foreground break-words">
                    {template.template_name}
                  </div>
                  <div className="text-sm text-muted-foreground break-words">
                    {template.email_subject}
                  </div>
                </TableCell>
                <TableCell className="text-sm text-foreground break-words">
                  {template.organization?.name || '—'}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{categoryInfo.label}</Badge>
                </TableCell>
                <TableCell className="tabular-nums">
                  {template.usage_count.toLocaleString()}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onView(template)}
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>View</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(template)}
                    >
                      <Edit className="h-4 w-4" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => onDelete(template)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Delete</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
