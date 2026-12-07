'use client';

import { useCallback, useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/config/axios';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { TextSizeOptions } from '@/components/ui/text-size-control';
import { getApiErrorMessage } from '@/config/api-error';
import { Loader2, Building, User as UserIcon, Camera, Type } from 'lucide-react';

interface OrganizationDetails {
  name?: string;
  description?: string;
  logo?: string;
  slug?: string;
}

interface ProfileData {
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: string;
  occupation?: string;
  country?: string;
  city?: string;
  address?: string;
  profile_picture?: string;
  organization_details?: OrganizationDetails;
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [orgLogoSrc, setOrgLogoSrc] = useState('/placeholder-logo.png');

  const profileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get('/auth/profile/details/');
      setProfileData(response.data.data);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not load your profile details. Check your connection and try again.');
      setError(message);
      toast.error('Failed to load profile details');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    setOrgLogoSrc(profileData?.organization_details?.logo || '/placeholder-logo.png');
  }, [profileData?.organization_details?.logo]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData) return;
    setIsSaving(true);

    const formData = new FormData();
    formData.append('first_name', profileData.first_name);
    formData.append('last_name', profileData.last_name);
    formData.append('phone_number', profileData.phone_number || '');
    formData.append('occupation', profileData.occupation || '');
    formData.append('country', profileData.country || '');
    formData.append('city', profileData.city || '');
    formData.append('address', profileData.address || '');

    try {
      await api.patch('/auth/profile/details/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Profile updated successfully');
      refreshUser();
      fetchProfile();
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData) return;
    setIsSaving(true);

    const formData = new FormData();
    formData.append('name', profileData.organization_details?.name || '');
    formData.append('description', profileData.organization_details?.description || '');

    try {
      await api.patch('/auth/profile/details/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Organization updated successfully');
      fetchProfile();
    } catch {
      toast.error('Failed to update organization');
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (type: 'profile' | 'logo', file: File) => {
    const formData = new FormData();
    if (type === 'profile') {
      formData.append('profile_picture', file);
    } else {
      formData.append('logo', file);
    }

    try {
      await api.patch('/auth/profile/details/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(`${type === 'profile' ? 'Profile picture' : 'Logo'} updated`);
      fetchProfile();
      if (type === 'profile') refreshUser();
    } catch {
      toast.error('Failed to upload image');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Profile and settings"
        description="Manage your account details, display text size, and organization profile."
      />

      {isLoading ? (
        <LoadingState label="Loading your profile…" />
      ) : error || !profileData ? (
        <ErrorState
          title="We couldn't load your profile"
          message={error || 'Check your connection and try again.'}
          onRetry={fetchProfile}
        />
      ) : (
        <Tabs defaultValue="personal" className="space-y-6">
          <TabsList className="grid h-auto w-full grid-cols-1 gap-1 sm:inline-flex sm:w-auto">
            <TabsTrigger value="personal" className="flex items-center justify-center gap-2">
              <UserIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Personal profile</span>
            </TabsTrigger>
            <TabsTrigger value="organization" className="flex items-center justify-center gap-2">
              <Building className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Organization</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
                  <span>Personal information</span>
                </CardTitle>
                <CardDescription>
                  Update your personal details and how teammates see you.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleUpdateProfile}>
                <CardContent className="space-y-6">
                  <div className="flex flex-col items-start gap-4 rounded-lg border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:gap-6">
                    <Avatar className="h-24 w-24 shrink-0 border-2 border-border">
                      <AvatarImage
                        src={profileData.profile_picture}
                        alt={`${profileData.first_name} ${profileData.last_name}`}
                        onError={() => {
                          console.error('Profile image fail', profileData.profile_picture);
                        }}
                      />
                      <AvatarFallback className="bg-primary text-2xl font-semibold text-primary-foreground">
                        {profileData.first_name?.[0]}
                        {profileData.last_name?.[0]}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-foreground break-words">
                          {profileData.first_name} {profileData.last_name}
                        </h3>
                        <p className="text-sm text-muted-foreground break-all">
                          {profileData.email}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => profileInputRef.current?.click()}
                        >
                          <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Change photo</span>
                        </Button>
                        <p className="text-sm text-muted-foreground">
                          JPEG, PNG, or WebP. Max size 2 MB.
                        </p>
                      </div>
                      <input
                        id="profile-photo-upload"
                        type="file"
                        ref={profileInputRef}
                        className="sr-only"
                        aria-label="Upload profile photo"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload('profile', file);
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First name</Label>
                      <Input
                        id="firstName"
                        value={profileData.first_name}
                        onChange={(e) => setProfileData({ ...profileData, first_name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last name</Label>
                      <Input
                        id="lastName"
                        value={profileData.last_name}
                        onChange={(e) => setProfileData({ ...profileData, last_name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email address</Label>
                      <Input id="email" value={profileData.email} disabled className="bg-muted" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone number</Label>
                      <Input
                        id="phone"
                        value={profileData.phone_number || ''}
                        onChange={(e) => setProfileData({ ...profileData, phone_number: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="occupation">Occupation</Label>
                      <Input
                        id="occupation"
                        value={profileData.occupation || ''}
                        onChange={(e) => setProfileData({ ...profileData, occupation: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        value={profileData.country || ''}
                        onChange={(e) => setProfileData({ ...profileData, country: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      value={profileData.address || ''}
                      onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                      rows={3}
                    />
                  </div>
                </CardContent>
                <CardFooter className="justify-end border-t border-border pt-6">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>Save changes</span>
                  </Button>
                </CardFooter>
              </form>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Type className="h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
                  <span>Text size</span>
                </CardTitle>
                <CardDescription>
                  Make text easier to read across EmailCampaign. Your choice is saved on this browser.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TextSizeOptions />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="organization">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
                  <span>Organization details</span>
                </CardTitle>
                <CardDescription>
                  Manage your organization&apos;s public profile and branding.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleUpdateOrganization}>
                <CardContent className="space-y-6">
                  <div className="flex flex-col items-start gap-4 rounded-lg border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:gap-6">
                    <div className="shrink-0 overflow-hidden rounded-lg border border-dashed border-border bg-background p-3">
                      <Image
                        src={orgLogoSrc}
                        alt="Organization logo"
                        width={96}
                        height={96}
                        className="h-24 w-24 object-contain"
                        unoptimized
                        onError={() => {
                          if (orgLogoSrc !== '/placeholder-logo.png') {
                            setOrgLogoSrc('/placeholder-logo.png');
                          }
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-foreground break-words">
                          {profileData.organization_details?.name || 'My Organization'}
                        </h3>
                        <p className="text-sm text-muted-foreground break-all">
                          URL slug: {profileData.organization_details?.slug || 'Not set'}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => logoInputRef.current?.click()}
                        >
                          <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Change logo</span>
                        </Button>
                        <p className="text-sm text-muted-foreground">
                          Transparent PNG or SVG recommended.
                        </p>
                      </div>
                      <input
                        id="org-logo-upload"
                        type="file"
                        ref={logoInputRef}
                        className="sr-only"
                        aria-label="Upload organization logo"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload('logo', file);
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="orgName">Organization name</Label>
                    <Input
                      id="orgName"
                      value={profileData.organization_details?.name || ''}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          organization_details: {
                            ...(profileData.organization_details || {}),
                            name: e.target.value,
                          },
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orgDesc">Description</Label>
                    <Textarea
                      id="orgDesc"
                      value={profileData.organization_details?.description || ''}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          organization_details: {
                            ...(profileData.organization_details || {}),
                            description: e.target.value,
                          },
                        })
                      }
                      placeholder="Tell us about your organization..."
                      rows={4}
                    />
                  </div>
                </CardContent>
                <CardFooter className="justify-end border-t border-border pt-6">
                  <Button type="submit" disabled={isSaving || !user?.is_org_admin}>
                    {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>{user?.is_org_admin ? 'Update organization' : 'Admin only'}</span>
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
