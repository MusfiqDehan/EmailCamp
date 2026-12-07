'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { AxiosError } from 'axios';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { toast } from 'sonner';

const listSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
});

type ListFormValues = z.infer<typeof listSchema>;

export default function NewContactListPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ListFormValues>({
    resolver: zodResolver(listSchema),
  });

  const onSubmit = async (data: ListFormValues) => {
    setIsLoading(true);
    try {
      await api.post('/campaigns/contact-lists/', data);
      toast.success('Contact list created successfully');
      router.push('/dashboard/contacts');
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as AxiosError<{ detail?: string }>;
      toast.error(axiosError.response?.data?.detail || 'Failed to create list');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="New contact list"
        description="Create a new list to organise your contacts."
        backHref="/dashboard/contacts"
        backLabel="Back to contacts"
      />

      <Card>
        <CardHeader>
          <CardTitle>List details</CardTitle>
          <CardDescription>
            Give your contact list a clear name and an optional description.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">List name</Label>
              <Input
                id="name"
                placeholder="e.g., Newsletter subscribers"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Input
                id="description"
                placeholder="e.g., People who signed up on our website"
                {...register('description')}
              />
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" asChild>
                <Link href="/dashboard/contacts">Cancel</Link>
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Creating…' : 'Create list'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
