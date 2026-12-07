'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { AxiosError } from 'axios';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Plus,
  Users,
  Upload,
  Search,
  Edit,
  Trash2,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';

interface ContactList {
  id: string;
  name: string;
  description?: string;
  total_contacts: number;
  active_contacts: number;
  created_at: string;
}

export default function ContactsPage() {
  const [lists, setLists] = useState<ContactList[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [listToDelete, setListToDelete] = useState<ContactList | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [listToEdit, setListToEdit] = useState<ContactList | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchLists = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get('/campaigns/contact-lists/');
      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
      setLists(data);
    } catch (err) {
      console.error(err);
      setError(
        'Could not load your contact lists. Check your connection and try again.'
      );
      toast.error('Failed to fetch contact lists');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLists();

    const handleRefresh = () => fetchLists();
    window.addEventListener('agent-action-completed', handleRefresh);
    return () =>
      window.removeEventListener('agent-action-completed', handleRefresh);
  }, [fetchLists]);

  const filteredLists = lists.filter((list) =>
    list.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Edit handlers
  const handleEditClick = (list: ContactList) => {
    setListToEdit(list);
    setEditName(list.name);
    setEditDescription(list.description || '');
    setEditDialogOpen(true);
  };

  const handleEditConfirm = async () => {
    if (!listToEdit || !editName.trim()) return;

    setIsUpdating(true);
    try {
      await api.put(`/campaigns/contact-lists/${listToEdit.id}/`, {
        name: editName.trim(),
        description: editDescription.trim(),
      });
      toast.success('Contact list updated');
      fetchLists();
    } catch (err: unknown) {
      console.error(err);
      const axiosError = err as AxiosError<{ detail?: string }>;
      toast.error(axiosError.response?.data?.detail || 'Failed to update list');
    } finally {
      setIsUpdating(false);
      setEditDialogOpen(false);
      setListToEdit(null);
    }
  };

  // Delete handlers
  const handleDeleteClick = (list: ContactList) => {
    setListToDelete(list);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!listToDelete) return;

    setIsDeleting(true);
    try {
      await api.delete(`/campaigns/contact-lists/${listToDelete.id}/`);
      toast.success('Contact list deleted');
      fetchLists();
    } catch (err: unknown) {
      console.error(err);
      const axiosError = err as AxiosError<{ detail?: string }>;
      toast.error(axiosError.response?.data?.detail || 'Failed to delete list');
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setListToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contacts"
        description="Manage your contact lists and subscribers."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/dashboard/contacts/import">
                <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Import CSV</span>
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/contacts/new">
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Create list</span>
              </Link>
            </Button>
          </>
        }
      />

      {/* Search toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="search-contact-lists"
            type="search"
            aria-label="Search contact lists"
            placeholder="Search contact lists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        {!isLoading && !error && (
          <p className="text-sm text-muted-foreground tabular-nums">
            {filteredLists.length}{' '}
            {filteredLists.length === 1 ? 'contact list' : 'contact lists'}
          </p>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <LoadingState label="Loading contact lists…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchLists} />
      ) : filteredLists.length === 0 ? (
        <EmptyState
          icon={Users}
          title={searchQuery ? 'No matching contact lists' : 'No contact lists yet'}
          description={
            searchQuery
              ? 'No lists match your search. Try a different name or clear the search box.'
              : 'Create your first contact list to start organising subscribers.'
          }
          action={
            !searchQuery ? (
              <Button asChild>
                <Link href="/dashboard/contacts/new">
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Create list</span>
                </Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>List name</TableHead>
                <TableHead className="text-right">Active</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="hidden md:table-cell">Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLists.map((list) => (
                <TableRow key={list.id}>
                  <TableCell className="min-w-[12rem]">
                    <Link
                      href={`/dashboard/contacts/${list.id}`}
                      className="font-semibold text-foreground transition-colors hover:text-primary hover:underline"
                    >
                      {list.name}
                    </Link>
                    {list.description && (
                      <p className="mt-0.5 text-sm text-muted-foreground break-words">
                        {list.description}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-success tabular-nums">
                    {list.active_contacts.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-medium text-foreground tabular-nums">
                    {list.total_contacts.toLocaleString()}
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground tabular-nums md:table-cell">
                    {new Date(list.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/contacts/${list.id}`}>
                          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>View</span>
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditClick(list)}
                      >
                        <Edit className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleDeleteClick(list)}
                      >
                        <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Edit List Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit contact list</DialogTitle>
            <DialogDescription>
              Update the name and description of this contact list.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">List name</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="e.g., Newsletter subscribers"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description (optional)</Label>
              <Input
                id="edit-description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="e.g., People who signed up on our website"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditConfirm}
              disabled={isUpdating || !editName.trim()}
            >
              {isUpdating ? 'Saving…' : 'Save changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle
                className="h-5 w-5 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <span>Delete contact list</span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              Delete &quot;{listToDelete?.name}&quot;? This permanently removes
              the list and unlinks its{' '}
              {(listToDelete?.total_contacts ?? 0).toLocaleString()} contacts.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting…' : 'Delete list'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
