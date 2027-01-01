'use client';

import { useCallback, useEffect, useState, use } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import {
  createContact,
  deleteContact,
  fetchContactList,
  fetchContacts,
  toggleContactStatus,
  updateContact,
  updateContactList,
} from '@/features/contacts/api';
import { getApiErrorMessage } from '@/types/api';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Mail,
  Calendar,
  Copy,
  Check,
  Link as LinkIcon,
  MoreHorizontal,
  Edit,
  Trash2,
  Search,
  UserPlus,
  Phone,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ContactListDialogs } from '@/features/contacts/components/ContactListDialogs';

interface Contact {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  is_active: boolean;
  status: string;
  created_at: string;
}

interface ContactList {
  id: string;
  name: string;
  description?: string;
  subscription_token?: string;
  double_opt_in?: boolean;
  total_contacts?: number;
  active_contacts?: number;
}

export default function ContactListDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [listInfo, setListInfo] = useState<ContactList | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 250);

  // Add contact dialog state
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Edit contact dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [contactToEdit, setContactToEdit] = useState<Contact | null>(null);
  const [editEmail, setEditEmail] = useState('');
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete contact dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit list dialog state
  const [editListDialogOpen, setEditListDialogOpen] = useState(false);
  const [editListName, setEditListName] = useState('');
  const [editListDescription, setEditListDescription] = useState('');
  const [isUpdatingList, setIsUpdatingList] = useState(false);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Subscription token copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy to clipboard');
    }
  };

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [listData, contactsData] = await Promise.all([
        fetchContactList<ContactList>(id),
        fetchContacts<Contact>(id),
      ]);
      setListInfo(listData);
      setContacts(contactsData);
    } catch (err) {
      console.error(err);
      setError(
        'Could not load this contact list. Check your connection and try again.'
      );
      toast.error('Failed to fetch contact details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();

    const handleRefresh = () => fetchData();
    window.addEventListener('agent-action-completed', handleRefresh);
    return () =>
      window.removeEventListener('agent-action-completed', handleRefresh);
  }, [fetchData]);

  const filteredContacts = contacts.filter(
    (contact) =>
      contact.email.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      contact.first_name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      contact.last_name?.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  // Add contact handler
  const handleAddContact = async () => {
    if (!newEmail.trim()) {
      toast.error('Email is required');
      return;
    }

    setIsAdding(true);
    try {
      await createContact({
        email: newEmail.trim(),
        first_name: newFirstName.trim(),
        last_name: newLastName.trim(),
        phone: newPhone.trim(),
        list_ids: [id],
      });
      toast.success('Contact added successfully');
      fetchData();
      setAddDialogOpen(false);
      setNewEmail('');
      setNewFirstName('');
      setNewLastName('');
      setNewPhone('');
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to add contact'));
    } finally {
      setIsAdding(false);
    }
  };

  // Edit contact handlers
  const handleEditClick = (contact: Contact) => {
    setContactToEdit(contact);
    setEditEmail(contact.email);
    setEditFirstName(contact.first_name || '');
    setEditLastName(contact.last_name || '');
    setEditPhone(contact.phone || '');
    setEditDialogOpen(true);
  };

  const handleEditConfirm = async () => {
    if (!contactToEdit || !editEmail.trim()) return;

    setIsUpdating(true);
    try {
      await updateContact(contactToEdit.id, {
        email: editEmail.trim(),
        first_name: editFirstName.trim(),
        last_name: editLastName.trim(),
        phone: editPhone.trim(),
      });
      toast.success('Contact updated successfully');
      fetchData();
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to update contact'));
    } finally {
      setIsUpdating(false);
      setEditDialogOpen(false);
      setContactToEdit(null);
    }
  };

  // Delete contact handlers
  const handleDeleteClick = (contact: Contact) => {
    setContactToDelete(contact);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!contactToDelete) return;

    setIsDeleting(true);
    try {
      await deleteContact(contactToDelete.id);
      toast.success('Contact deleted successfully');
      fetchData();
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to delete contact'));
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setContactToDelete(null);
    }
  };

  // Toggle contact status handler
  const handleToggleStatus = async (contact: Contact) => {
    try {
      const result = await toggleContactStatus<{ message?: string }>(contact.id);
      toast.success(result?.message || 'Status updated');
      fetchData();
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to toggle status'));
    }
  };

  // Edit list handlers
  const handleEditListClick = () => {
    if (!listInfo) return;
    setEditListName(listInfo.name);
    setEditListDescription(listInfo.description || '');
    setEditListDialogOpen(true);
  };

  const handleEditListConfirm = async () => {
    if (!editListName.trim()) return;

    setIsUpdatingList(true);
    try {
      await updateContactList(id, {
        name: editListName.trim(),
        description: editListDescription.trim(),
      });
      toast.success('Contact list updated');
      fetchData();
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to update list'));
    } finally {
      setIsUpdatingList(false);
      setEditListDialogOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={listInfo?.name || 'Contact list'}
        description={
          listInfo?.description || 'View and manage contacts in this list.'
        }
        backHref="/dashboard/contacts"
        backLabel="Back to contacts"
        actions={
          <>
            <Button
              variant="outline"
              onClick={handleEditListClick}
              disabled={!listInfo}
            >
              <Edit className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Edit list</span>
            </Button>
            <Button onClick={() => setAddDialogOpen(true)}>
              <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add contact</span>
            </Button>
          </>
        }
      />

      {isLoading ? (
        <LoadingState label="Loading contacts…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : (
        <>
          {/* Subscription Token Card */}
          {listInfo?.subscription_token && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <LinkIcon
                      className="h-5 w-5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <CardTitle className="text-lg">
                      Public subscription token
                    </CardTitle>
                  </div>
                  {listInfo.double_opt_in && (
                    <Badge variant="warning">Double opt-in enabled</Badge>
                  )}
                </div>
                <CardDescription>
                  Use this token in your signup forms to allow public
                  subscriptions to this list.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <code className="min-w-0 flex-1 rounded-md border border-border bg-muted/50 px-4 py-3 font-mono text-sm text-foreground break-all">
                    {listInfo.subscription_token}
                  </code>
                  <Button
                    variant="outline"
                    className="shrink-0"
                    onClick={() => copyToClipboard(listInfo.subscription_token!)}
                    aria-label={
                      copied
                        ? 'Subscription token copied'
                        : 'Copy subscription token'
                    }
                    title="Copy subscription token"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="h-4 w-4 shrink-0 text-success"
                          aria-hidden="true"
                        />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Copy token</span>
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground break-all">
                  API endpoint:{' '}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
                    POST /api/v1/public/subscribe/
                  </code>
                </p>
              </CardContent>
            </Card>
          )}

          {/* Contacts Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-semibold text-foreground tabular-nums">
              Contacts ({contacts.length.toLocaleString()})
            </h2>
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="search-contacts"
                type="search"
                aria-label="Search contacts in this list"
                placeholder="Search contacts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Contacts Table */}
          {filteredContacts.length === 0 ? (
            <EmptyState
              icon={Mail}
              title={
                searchQuery
                  ? 'No matching contacts'
                  : 'No contacts in this list'
              }
              description={
                searchQuery
                  ? 'No contacts match your search. Try a different email address or name.'
                  : 'Add your first contact to this list to start sending campaigns.'
              }
              action={
                !searchQuery ? (
                  <Button onClick={() => setAddDialogOpen(true)}>
                    <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Add contact</span>
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>First name</TableHead>
                    <TableHead>Last name</TableHead>
                    <TableHead className="hidden md:table-cell">Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContacts.map((contact) => {
                    const effectiveStatus =
                      contact.status ||
                      (contact.is_active ? 'ACTIVE' : 'UNSUBSCRIBED');
                    return (
                      <TableRow key={contact.id}>
                        <TableCell className="font-medium text-foreground">
                          <div className="flex items-center gap-2 min-w-0">
                            <Mail
                              className="h-4 w-4 shrink-0 text-muted-foreground"
                              aria-hidden="true"
                            />
                            <span className="break-all sm:break-normal">
                              {contact.email}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{contact.first_name || '—'}</TableCell>
                        <TableCell>{contact.last_name || '—'}</TableCell>
                        <TableCell className="hidden md:table-cell">
                          {contact.phone ? (
                            <div className="flex items-center gap-1.5 tabular-nums">
                              <Phone
                                className="h-4 w-4 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                              />
                              <span>{contact.phone}</span>
                            </div>
                          ) : (
                            '—'
                          )}
                        </TableCell>
                        <TableCell>
                          <StatusBadge domain="contact" status={effectiveStatus} />
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
                            <Calendar
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              {contact.created_at
                                ? new Date(
                                    contact.created_at
                                  ).toLocaleDateString()
                                : '—'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                aria-label={`Actions for ${contact.email}`}
                                title="Contact actions"
                              >
                                <MoreHorizontal
                                  className="h-4 w-4 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>Actions</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                className="gap-2"
                                onClick={() => handleToggleStatus(contact)}
                              >
                                {contact.status === 'ACTIVE' ? (
                                  <>
                                    <ToggleRight
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    <span>Deactivate</span>
                                  </>
                                ) : (
                                  <>
                                    <ToggleLeft
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    <span>Activate</span>
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="gap-2"
                                onClick={() => handleEditClick(contact)}
                              >
                                <Edit className="h-4 w-4" aria-hidden="true" />
                                <span>Edit</span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="gap-2 text-destructive focus:text-destructive"
                                onClick={() => handleDeleteClick(contact)}
                              >
                                <Trash2
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                                <span>Delete</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}

      <ContactListDialogs
        addDialogOpen={addDialogOpen}
        setAddDialogOpen={setAddDialogOpen}
        newEmail={newEmail}
        setNewEmail={setNewEmail}
        newFirstName={newFirstName}
        setNewFirstName={setNewFirstName}
        newLastName={newLastName}
        setNewLastName={setNewLastName}
        newPhone={newPhone}
        setNewPhone={setNewPhone}
        isAdding={isAdding}
        onAddContact={handleAddContact}
        editDialogOpen={editDialogOpen}
        setEditDialogOpen={setEditDialogOpen}
        editEmail={editEmail}
        setEditEmail={setEditEmail}
        editFirstName={editFirstName}
        setEditFirstName={setEditFirstName}
        editLastName={editLastName}
        setEditLastName={setEditLastName}
        editPhone={editPhone}
        setEditPhone={setEditPhone}
        isUpdating={isUpdating}
        onEditConfirm={handleEditConfirm}
        deleteDialogOpen={deleteDialogOpen}
        setDeleteDialogOpen={setDeleteDialogOpen}
        contactToDeleteEmail={contactToDelete?.email}
        isDeleting={isDeleting}
        onDeleteConfirm={handleDeleteConfirm}
        editListDialogOpen={editListDialogOpen}
        setEditListDialogOpen={setEditListDialogOpen}
        editListName={editListName}
        setEditListName={setEditListName}
        editListDescription={editListDescription}
        setEditListDescription={setEditListDescription}
        isUpdatingList={isUpdatingList}
        onEditListConfirm={handleEditListConfirm}
      />
    </div>
  );
}
