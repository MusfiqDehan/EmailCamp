'use client';

import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

interface CampaignActionDialogsProps {
  campaignName: string;
  statusLabel: string;
  launchDialogOpen: boolean;
  setLaunchDialogOpen: (open: boolean) => void;
  onLaunchConfirm: () => void;
  duplicateDialogOpen: boolean;
  setDuplicateDialogOpen: (open: boolean) => void;
  duplicateName: string;
  setDuplicateName: (value: string) => void;
  onDuplicateConfirm: () => void;
  scheduleDialogOpen: boolean;
  setScheduleDialogOpen: (open: boolean) => void;
  scheduledDateTime: string;
  setScheduledDateTime: (value: string) => void;
  isScheduling: boolean;
  onScheduleConfirm: () => void;
  resetDialogOpen: boolean;
  setResetDialogOpen: (open: boolean) => void;
  isResetting: boolean;
  onResetConfirm: () => void;
  cancelDialogOpen: boolean;
  setCancelDialogOpen: (open: boolean) => void;
  isCancelling: boolean;
  onCancelConfirm: () => void;
}

export function CampaignActionDialogs({
  campaignName,
  statusLabel,
  launchDialogOpen,
  setLaunchDialogOpen,
  onLaunchConfirm,
  duplicateDialogOpen,
  setDuplicateDialogOpen,
  duplicateName,
  setDuplicateName,
  onDuplicateConfirm,
  scheduleDialogOpen,
  setScheduleDialogOpen,
  scheduledDateTime,
  setScheduledDateTime,
  isScheduling,
  onScheduleConfirm,
  resetDialogOpen,
  setResetDialogOpen,
  isResetting,
  onResetConfirm,
  cancelDialogOpen,
  setCancelDialogOpen,
  isCancelling,
  onCancelConfirm,
}: CampaignActionDialogsProps) {
  return (
    <>
      <ConfirmDialog
        open={launchDialogOpen}
        onOpenChange={setLaunchDialogOpen}
        title="Launch campaign"
        description={`Start sending "${campaignName}" to your selected contact lists now?`}
        confirmLabel="Launch now"
        onConfirm={onLaunchConfirm}
      />

      <Dialog open={duplicateDialogOpen} onOpenChange={setDuplicateDialogOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] max-h-[90dvh] overflow-y-auto sm:w-full">
          <DialogHeader>
            <DialogTitle>Duplicate campaign</DialogTitle>
            <DialogDescription>
              Create a copy of this campaign with a new name.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
            <Label htmlFor="duplicateName">Campaign name</Label>
            <Input
              id="duplicateName"
              value={duplicateName}
              onChange={(e) => setDuplicateName(e.target.value)}
              placeholder="Enter campaign name"
              onKeyDown={(e) => {
                if (e.key === 'Enter') onDuplicateConfirm();
              }}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => setDuplicateDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={onDuplicateConfirm}
              disabled={!duplicateName.trim()}
            >
              Duplicate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] max-h-[90dvh] overflow-y-auto sm:w-full">
          <DialogHeader>
            <DialogTitle>Schedule campaign</DialogTitle>
            <DialogDescription>
              Choose when you want this campaign to be sent.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="scheduledAt">Send date and time</Label>
              <Input
                id="scheduledAt"
                type="datetime-local"
                value={scheduledDateTime}
                onChange={(e) => setScheduledDateTime(e.target.value)}
                min={new Date(
                  new Date().getTime() - new Date().getTimezoneOffset() * 60000
                )
                  .toISOString()
                  .slice(0, 16)}
              />
              <p className="text-sm text-muted-foreground">
                Select a future date and time for the campaign to be sent.
              </p>
            </div>
            {scheduledDateTime && (
              <div className="rounded-lg border border-border bg-muted/50 p-3">
                <p className="text-sm text-muted-foreground">
                  Campaign will be sent on:
                </p>
                <p className="mt-1 text-base font-semibold text-foreground tabular-nums">
                  {new Date(scheduledDateTime).toLocaleString(undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            )}
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => setScheduleDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={onScheduleConfirm}
              disabled={!scheduledDateTime || isScheduling}
            >
              {isScheduling ? 'Scheduling…' : 'Schedule campaign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent className="w-[calc(100vw-2rem)] max-h-[90dvh] overflow-y-auto sm:w-full">
          <AlertDialogHeader>
            <AlertDialogTitle>Reset campaign to draft</AlertDialogTitle>
            <AlertDialogDescription>
              This returns the campaign to draft status and clears any scheduled
              send time. Use this if the campaign is stuck or you want to make
              changes before sending.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="my-2 space-y-1 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-foreground">
            <p>
              <span className="font-semibold">Current status:</span>{' '}
              {statusLabel}
            </p>
            <p className="text-muted-foreground">
              After resetting, you can edit and re-launch or re-schedule the
              campaign.
            </p>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isResetting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onResetConfirm}
              disabled={isResetting}
              className="bg-warning text-warning-foreground hover:bg-warning/90"
            >
              {isResetting ? 'Resetting…' : 'Reset to draft'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ConfirmDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        title="Cancel campaign"
        description={`Cancel "${campaignName}"? Remaining unsent recipients will not receive emails, and any scheduled send will be removed.`}
        confirmLabel="Cancel campaign"
        variant="destructive"
        busy={isCancelling}
        onConfirm={onCancelConfirm}
      />
    </>
  );
}
