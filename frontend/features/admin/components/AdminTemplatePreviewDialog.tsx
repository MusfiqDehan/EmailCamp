'use client';

import type { ComponentType } from 'react';
import { Edit } from 'lucide-react';
import { formatDate, formatVersion, getCategoryInfo } from '@/config/template-utils';
import { EmailHtmlFrame } from '@/components/email/EmailHtmlFrame';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface AdminTemplateItem {
  id: string;
  template_name: string;
  email_subject: string;
  category: string;
  is_global: boolean;
  is_published: boolean;
  approval_status: string;
  version: number;
  usage_count: number;
  created_at: string;
  updated_at: string;
  email_body?: string;
  text_body?: string;
  preview_text?: string;
  description?: string;
  organization?: {
    id: string;
    name: string;
  };
}

export interface ApprovalStatusOption {
  value: string;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  color: string;
}

interface AdminTemplatePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: AdminTemplateItem | null;
  approvalOptions: ApprovalStatusOption[];
  isUpdatingStatus: string | null;
  onUpdateStatus: (template: AdminTemplateItem, newStatus: string) => void;
  onEdit: (template: AdminTemplateItem) => void;
}

export function AdminTemplatePreviewDialog({
  open,
  onOpenChange,
  template,
  approvalOptions,
  isUpdatingStatus,
  onUpdateStatus,
  onEdit,
}: AdminTemplatePreviewDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl break-words">
            {template?.template_name}
          </DialogTitle>
          <DialogDescription className="break-words">
            {template?.email_subject}
          </DialogDescription>
        </DialogHeader>

        {template && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Category
                </p>
                <p className="mt-1 text-base text-foreground">
                  {getCategoryInfo(template.category).label}
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Status
                </p>
                <div className="mt-1">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0 hover:bg-transparent"
                        disabled={isUpdatingStatus === template.id}
                        aria-label={`Change approval status for ${template.template_name}`}
                        title="Change approval status"
                      >
                        <StatusBadge
                          domain="template_approval"
                          status={template.approval_status}
                          labelOverride={
                            isUpdatingStatus === template.id
                              ? 'Updating…'
                              : undefined
                          }
                        />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuLabel>Change status</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {approvalOptions.map((option) => {
                        const Icon = option.icon;
                        const isActive =
                          template.approval_status === option.value;
                        return (
                          <DropdownMenuItem
                            key={option.value}
                            onClick={() =>
                              onUpdateStatus(template, option.value)
                            }
                            disabled={isActive}
                            className={isActive ? 'bg-muted' : ''}
                          >
                            <Icon
                              className={`mr-2 h-4 w-4 ${option.color}`}
                              aria-hidden={true}
                            />
                            <span>{option.label}</span>
                            {isActive && (
                              <span className="ml-auto text-sm text-muted-foreground">
                                (current)
                              </span>
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Version
                </p>
                <p className="mt-1 text-base tabular-nums text-foreground">
                  {formatVersion(template.version)}
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Usage count
                </p>
                <p className="mt-1 text-base tabular-nums text-foreground">
                  {template.usage_count.toLocaleString()}{' '}
                  {template.usage_count === 1 ? 'time' : 'times'}
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Scope
                </p>
                <div className="mt-1">
                  <Badge variant={template.is_global ? 'default' : 'secondary'}>
                    {template.is_global ? 'Shared' : 'Organization'}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Last updated
                </p>
                <p className="mt-1 text-base text-foreground">
                  {formatDate(template.updated_at)}
                </p>
              </div>
            </div>

            {template.preview_text && (
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Preview text
                </p>
                <p className="mt-1 text-base text-foreground break-words">
                  {template.preview_text}
                </p>
              </div>
            )}

            {template.description && (
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Description
                </p>
                <p className="mt-1 text-base text-foreground break-words">
                  {template.description}
                </p>
              </div>
            )}

            {template.email_body && (
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Email content preview
                </p>
                <EmailHtmlFrame
                  html={template.email_body}
                  title={template.template_name || 'Template preview'}
                  className="mt-2 h-[300px]"
                  minHeight={260}
                />
              </div>
            )}
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button
            onClick={() => {
              onOpenChange(false);
              if (template) onEdit(template);
            }}
          >
            <Edit className="h-4 w-4" aria-hidden="true" />
            <span>Edit template</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
