'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from 'lucide-react';
import { bulkImportContacts, fetchContactLists } from '@/features/contacts/api';
import { getApiErrorMessage } from '@/types/api';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { ErrorState } from '@/components/ui/error-state';
import { toast } from 'sonner';

const MAX_IMPORT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_IMPORT_EXTENSIONS = ['.csv', '.xlsx', '.xls'];

const importSchema = z.object({
  list_id: z.string().optional(),
  file: z
    .custom<FileList>((value) => value instanceof FileList, 'File is required')
    .refine((files) => files.length > 0, 'File is required')
    .refine(
      (files) => !files[0] || files[0].size <= MAX_IMPORT_FILE_BYTES,
      'File must be 10 MB or smaller'
    )
    .refine((files) => {
      const name = files[0]?.name?.toLowerCase() || '';
      return ALLOWED_IMPORT_EXTENSIONS.some((ext) => name.endsWith(ext));
    }, 'Only CSV or Excel (.csv, .xlsx, .xls) files are allowed'),
  update_existing: z.boolean().default(false),
  tags: z.string().optional(),
});

type ImportFormValues = z.input<typeof importSchema>;
type ParsedImportFormValues = z.output<typeof importSchema>;

interface ContactList {
  id: string;
  name: string;
}

interface ImportErrorRow {
  row: number;
  error: string;
  email?: string;
}

interface ImportResult {
  total?: number;
  total_processed?: number;
  created?: number;
  updated?: number;
  skipped?: number;
  errors?: ImportErrorRow[];
}

export default function ImportContactsPage() {
  const router = useRouter();
  const [lists, setLists] = useState<ContactList[]>([]);
  const [listsError, setListsError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const form = useForm<ImportFormValues>({
    resolver: zodResolver(importSchema),
    defaultValues: {
      update_existing: false,
      tags: '',
    },
  });

  const fetchLists = useCallback(async () => {
    setListsError(null);
    try {
      const data = await fetchContactLists<ContactList>();
      setLists(data);
    } catch (error) {
      console.error('Failed to fetch contact lists', error);
      setListsError(
        'Could not load your contact lists. You can retry or import contacts without assigning a list.'
      );
      toast.error('Could not load contact lists', {
        description: 'Check your connection and try again.',
      });
    }
  }, []);

  useEffect(() => {
    fetchLists();
  }, [fetchLists]);

  const onSubmit = async (data: ImportFormValues) => {
    setIsLoading(true);
    setImportResult(null);

    const parsed: ParsedImportFormValues = importSchema.parse(data);

    try {
      const formData = new FormData();

      if (parsed.list_id && parsed.list_id !== 'none') {
        formData.append('list_id', parsed.list_id);
      }

      formData.append('file', parsed.file[0]);
      formData.append('update_existing', parsed.update_existing.toString());

      if (parsed.tags) {
        const tagsList = parsed.tags
          .split(',')
          .map((t) => t.trim())
          .filter((t) => t);
        tagsList.forEach((tag) => formData.append('tags', tag));
      }

      const result = await bulkImportContacts<ImportResult>(formData);

      setImportResult(result);
      toast.success('Import complete', {
        description: `Processed ${result.total || result.total_processed || 0} contacts.`,
      });

      form.reset({ ...data, file: new DataTransfer().files });
    } catch (error: unknown) {
      console.error('Import failed', error);
      toast.error('Import failed', {
        description: getApiErrorMessage(
          error,
          'Could not read the uploaded file. Check that it is a valid CSV or Excel file with an email column and try again.'
        ),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Import contacts"
        description="Upload a CSV or Excel file to add contacts in bulk."
        backHref="/dashboard/contacts"
        backLabel="Back to contacts"
      />

      {listsError && (
        <ErrorState
          title="Contact lists unavailable"
          message={listsError}
          onRetry={fetchLists}
        />
      )}

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Upload file</CardTitle>
            <CardDescription>
              Your file must include an &quot;email&quot; column. Optional
              columns: first_name, last_name, phone.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="list_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Add to list (optional)</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a contact list" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">
                            Do not add to any list
                          </SelectItem>
                          {lists.map((list) => (
                            <SelectItem key={list.id} value={list.id}>
                              {list.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Choose a list to automatically add imported contacts to.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="file"
                  render={({ field: { onChange, value, ...field } }) => (
                    <FormItem>
                      <FormLabel htmlFor="dropzone-file">
                        CSV or Excel file
                      </FormLabel>
                      <FormControl>
                        <div className="flex w-full items-center justify-center">
                          <label
                            htmlFor="dropzone-file"
                            className="flex min-h-36 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/40 p-6 text-center transition-colors hover:bg-muted"
                          >
                            <Upload
                              className="mb-3 h-8 w-8 text-muted-foreground"
                              aria-hidden="true"
                            />
                            <p className="mb-1 text-base text-foreground">
                              <span className="font-semibold">
                                Click to choose a file
                              </span>{' '}
                              or drag and drop
                            </p>
                            <p className="text-sm text-muted-foreground">
                              CSV or Excel (.csv, .xlsx, .xls), up to 10 MB
                            </p>
                            <Input
                              id="dropzone-file"
                              type="file"
                              accept=".csv, .xlsx, .xls"
                              className="sr-only"
                              onChange={(e) => {
                                onChange(
                                  e.target.files ?? new DataTransfer().files
                                );
                              }}
                              {...field}
                            />
                          </label>
                        </div>
                      </FormControl>
                      {value && value.length > 0 && (
                        <div className="mt-2 flex items-center gap-2 text-sm font-medium text-success break-all">
                          <FileSpreadsheet
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{value[0].name}</span>
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tags (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="imported, 2024-leads" {...field} />
                      </FormControl>
                      <FormDescription>
                        Comma-separated tags to apply to all imported contacts.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="update_existing"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-snug">
                        <FormLabel>Update existing contacts</FormLabel>
                        <FormDescription>
                          If checked, existing contacts with the same email
                          address will be updated with the new details.
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? 'Importing…' : 'Start import'}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {importResult && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>Import results</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                <div className="rounded-lg border border-border bg-muted p-4 text-center">
                  <div className="text-2xl font-bold text-foreground tabular-nums">
                    {(importResult.total || 0).toLocaleString()}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Processed
                  </div>
                </div>
                <div className="rounded-lg border border-success/30 bg-success/10 p-4 text-center">
                  <div className="text-2xl font-bold text-success tabular-nums">
                    {(importResult.created || 0).toLocaleString()}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Created
                  </div>
                </div>
                <div className="rounded-lg border border-info/30 bg-info/10 p-4 text-center">
                  <div className="text-2xl font-bold text-info tabular-nums">
                    {(importResult.updated || 0).toLocaleString()}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Updated
                  </div>
                </div>
                <div className="rounded-lg border border-warning/30 bg-warning/10 p-4 text-center">
                  <div className="text-2xl font-bold text-warning tabular-nums">
                    {(importResult.skipped || 0).toLocaleString()}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Skipped
                  </div>
                </div>
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-center">
                  <div className="text-2xl font-bold text-destructive tabular-nums">
                    {(importResult.errors?.length || 0).toLocaleString()}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Errors
                  </div>
                </div>
              </div>

              {importResult.errors && importResult.errors.length > 0 && (
                <div className="space-y-2">
                  <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                    <AlertCircle
                      className="h-4 w-4 shrink-0 text-destructive"
                      aria-hidden="true"
                    />
                    <span>Error details</span>
                  </h3>
                  <div className="max-h-60 overflow-y-auto rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm">
                    <ul className="space-y-1.5">
                      {importResult.errors.map((err, idx) => (
                        <li
                          key={idx}
                          className="text-foreground break-words tabular-nums"
                        >
                          <span className="font-semibold text-destructive">
                            Row {err.row}:
                          </span>{' '}
                          {err.error}
                          {err.email ? ` (${err.email})` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
