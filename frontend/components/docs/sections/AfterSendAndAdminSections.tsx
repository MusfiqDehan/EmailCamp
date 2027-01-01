import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DocLink } from '@/components/docs/docs-link';
import {
  Bullet,
  Bullets,
  Callout,
  Code,
  DataTable,
  Prose,
  row,
  Section,
  Step,
  Steps,
  SubHeading,
} from '@/components/docs/docs-ui';

export function AfterSendAndAdminSections() {
  return (
    <>
    {/* ------------------------------------------------------------------ */}
    <Section
      id="analytics"
      title="Delivery logs and analytics"
      lead="Dashboard → Delivery Logs is the record of every email your organization has sent, with rates rolled up across the top."
    >
      <DataTable
        headers={['Metric', 'What it tells you']}
        rows={[
          row('Total Emails', 'How many messages were dispatched.'),
          row('Delivered / Delivery Rate', 'Share accepted by the receiving mail server. Below roughly 95% suggests list quality problems.'),
          row('Open Rate', 'Share of recipients who opened. Directional only — some clients pre-fetch images, others block the pixel.'),
          row('Unique Opens', 'Distinct recipients who opened, ignoring repeat opens by the same person.'),
          row('Click Rate', 'Share who clicked a tracked link. The most trustworthy engagement measure.'),
          row('Bounce Rate', 'Share that could not be delivered. Keep this under about 2%.'),
          row('Complaint Rate', 'Share who marked the message as spam. Keep this under about 0.1% — this is the metric that gets senders blocked.'),
        ]}
      />

      <SubHeading>Per-message detail</SubHeading>
      <Prose>
        The log table lists individual sends with their recipient, campaign and current
        delivery status, and can be filtered while you investigate a specific problem. It
        is the first place to look when someone reports they did not receive an email.
      </Prose>

      <Callout variant="warning" title="Act on hard bounces and complaints">
        A hard bounce means the address does not exist — remove it, because repeatedly
        mailing dead addresses signals to mailbox providers that your list is not
        maintained. Never re-mail someone who filed a complaint.
      </Callout>

      <Callout variant="note" title="Where the events come from">
        Delivery, bounce, complaint, open and click events are reported back by your
        sending provider. If you send through Amazon SES, set a{' '}
        <strong>Configuration Set</strong> on the provider — without it SES does not send
        these events back and your log will show sends but little downstream detail.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="inbox"
      title="Inbox and replies"
      lead="Dashboard → Inbox collects mail sent to your sender addresses so replies to a campaign do not disappear into an unmonitored mailbox."
    >
      <Prose>
        The Inbox shows unread count, inbox and sent totals, and the number of connected
        accounts, with <strong>Inbox</strong>, <strong>Sent</strong> and{' '}
        <strong>Trash</strong> folders.
      </Prose>
      <Callout variant="note" title="Requirements">
        Receiving works for sender addresses on <strong>platform-managed</strong> domains
        that have the inbound <Code>MX</Code> record published on the root domain. Sender
        addresses on organization-owned SES domains are send-only. See{' '}
        <DocLink href="#domains">Custom domains</DocLink>.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="unsubscribes"
      title="Unsubscribes and compliance"
      lead="Honoring opt-outs is both a legal requirement and the cheapest way to protect your sending reputation."
    >
      <Prose>
        Every marketing template should contain{' '}
        <Code>{'{{unsubscribe_url}}'}</Code>, and every campaign should have{' '}
        <strong>Include Unsubscribe Link</strong> enabled. Each recipient receives a unique
        link; following it opens a public unsubscribe page and immediately opts that
        contact out of future sends — no login required on their part.
      </Prose>
      <Bullets>
        <Bullet>Only send to people who actually opted in. Never upload purchased lists.</Bullet>
        <Bullet>Make it obvious who is emailing and why the recipient is hearing from you.</Bullet>
        <Bullet>Include a valid postal address in your footer where your jurisdiction requires it.</Bullet>
        <Bullet>
          Process opt-outs promptly — the platform does this automatically, so do not
          re-add unsubscribed contacts through a later import.
        </Bullet>
      </Bullets>
      <Callout variant="warning" title="Re-importing undoes your opt-outs">
        If you import an old file that still contains people who unsubscribed, you risk
        mailing them again. Filter your source data before every import.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="notifications"
      title="Notifications"
      lead="The platform keeps you informed about campaign progress and delivery events without you needing to refresh."
    >
      <Bullets>
        <Bullet>
          <strong className="text-foreground">In-app, real time</strong> — the dashboard
          holds a live connection, so campaign progress and delivery events appear as they
          happen. Review the history under <strong>Notifications</strong>.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Browser push</strong> — opt in and your
          browser will notify you about important events even when the dashboard tab is
          not focused. Your browser will ask permission the first time.
        </Bullet>
      </Bullets>
      <Callout variant="note" title="If real-time updates stop">
        Corporate firewalls and some VPNs block the persistent connection that powers live
        updates. The dashboard still works — figures refresh when you reload the page.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="team"
      title="Team, roles and permissions"
      lead="Organizations are multi-user. Every member works inside the same workspace, with what they can do determined by their role."
    >
      <DataTable
        headers={['Role', 'Can do']}
        rows={[
          row(
            <strong className="text-foreground">Owner</strong>,
            'Full control of the organization, including provider credentials, domains, billing-related settings and membership.',
          ),
          row(
            <strong className="text-foreground">Admin</strong>,
            'Manage organization resources and settings — contacts, templates, campaigns, domains, sender addresses and team insights.',
          ),
          row(
            <strong className="text-foreground">Member</strong>,
            'Day-to-day campaign work within the organization, without access to administrative settings.',
          ),
        ]}
      />
      <SubHeading>Team Insights</SubHeading>
      <Prose>
        Organization admins get a <strong>Team Insights</strong> view showing member
        count, templates in use, most-used templates, notification volume and recent
        template activity — useful for seeing which assets your team actually relies on.
      </Prose>
      <Callout variant="security" title="Least privilege">
        Only grant owner or admin to people who genuinely need to change provider
        credentials and domains. A mistake at that level affects every campaign your
        organization sends.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="plans"
      title="Plans and limits"
      lead="Your organization is assigned a package that determines both hard limits and which features are switched on."
    >
      <SubHeading>Limits</SubHeading>
      <DataTable
        headers={['Limit', 'Applies to']}
        rows={[
          row('Contacts', 'Total contacts you may store.'),
          row('Campaigns per month', 'How many campaigns you may create in a calendar month.'),
          row('Emails per day / month', 'Sending volume ceilings.'),
          row('Emails per minute', 'Throughput throttle applied while a campaign sends.'),
          row('Batch size', 'How many messages are dispatched per batch during a send.'),
          row('API requests per minute', 'Rate limit on API access.'),
          row('Max domains', 'Sending domains you may register.'),
          row('Max sender emails', 'Sender addresses across all your domains.'),
        ]}
      />

      <SubHeading>Feature flags</SubHeading>
      <DataTable
        headers={['Feature', 'What it unlocks']}
        rows={[
          row('Custom domain', 'The ability to register and verify your own sending domains at all.'),
          row('Organization-owned SES', 'Provisioning domains inside your own AWS SES account instead of the platform-managed one.'),
          row('Bulk email', 'Large-audience campaign sending.'),
          row('Advanced analytics', 'The fuller reporting surface on delivery logs.'),
          row('A/B testing', 'Running variant tests on campaigns.'),
          row('Priority support', 'Faster support response targets.'),
        ]}
      />

      <Callout variant="note" title="Unlimited and per-organization exceptions">
        A limit shown as unlimited means no cap is enforced for that dimension. Platform
        administrators can also grant per-organization overrides on top of your package,
        so your effective limit may be higher than the standard plan — the Domains and
        Sender Emails pages always show your real current usage and ceiling.
      </Callout>
      <Prose>
        Compare the standard tiers on the{' '}
        <DocLink href="/#pricing">pricing section</DocLink> of the homepage.
      </Prose>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="security"
      title="Security and data handling"
      lead="A short summary of how your credentials and tenant data are protected."
    >
      <Bullets>
        <Bullet>
          <strong className="text-foreground">Tenant isolation</strong> — every contact,
          template, campaign, domain and log entry is scoped to your organization and is
          not reachable by any other tenant.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Encrypted credentials</strong> — SMTP
          passwords, AWS keys and provider API keys are encrypted before storage and are
          never returned in full through the API or displayed again in the dashboard.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Authenticated sessions</strong> — access is
          token-based, and role checks are enforced on every request rather than only in
          the interface.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Soft deletion</strong> — deleting a record
          removes it from your workspace while preserving an audit trail, so accidental
          deletions can be investigated.
        </Bullet>
      </Bullets>
      <Callout variant="security" title="Rotate credentials you no longer use">
        If a team member with provider access leaves, rotate the SMTP app password or IAM
        key in the upstream provider and re-enter it here. Removing their platform account
        alone does not invalidate credentials they may have copied.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="deliverability"
      title="Deliverability best practices"
      lead="Landing in the inbox is earned. These are the practices that matter most, in rough order of impact."
    >
      <Steps>
        <Step n={1} title="Authenticate your domain">
          Publish DKIM, SPF and DMARC as described in{' '}
          <DocLink href="#domains">Custom domains</DocLink>. Unauthenticated mail is
          increasingly rejected outright by major providers.
        </Step>
        <Step n={2} title="Send only to people who opted in">
          Permission is the foundation. Everything else is optimization on top of it.
        </Step>
        <Step n={3} title="Warm up new domains and providers gradually">
          Build volume over days or weeks rather than sending your full list on the first
          day.
        </Step>
        <Step n={4} title="Keep your list clean">
          Remove hard bounces immediately, and stop mailing contacts who have not engaged
          in a long time. Inactive recipients drag down your engagement signals.
        </Step>
        <Step n={5} title="Make unsubscribing easy">
          A visible unsubscribe link produces far fewer spam complaints than a hidden one.
          A complaint hurts you much more than an opt-out does.
        </Step>
        <Step n={6} title="Write like a human">
          Avoid all-caps subject lines, walls of exclamation marks, and image-only emails
          with no text. Keep a sensible ratio of text to images.
        </Step>
        <Step n={7} title="Watch your rates every send">
          Rising bounce or complaint rates are the earliest warning that something is
          wrong. Investigate before the next campaign, not after.
        </Step>
      </Steps>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="troubleshooting"
      title="Troubleshooting"
      lead="The issues organizations hit most often during self-onboarding, and how to resolve them."
    >
      <DataTable
        headers={['Symptom', 'Likely cause and fix']}
        rows={[
          row(
            <strong className="text-foreground">Verification email never arrived</strong>,
            'Check spam and promotions folders first. Confirm the address was typed correctly; if it was wrong, sign up again with the correct address.',
          ),
          row(
            <strong className="text-foreground">Provider fails its health check</strong>,
            'For Gmail or Outlook, you almost certainly used your account password instead of an app password. Otherwise re-check host, port and the TLS/SSL combination — port 587 uses TLS, port 465 uses SSL, never both.',
          ),
          row(
            <strong className="text-foreground">Domain stuck on PENDING_DNS</strong>,
            'The DKIM records are not resolving. Check for a domain auto-appended to the Name field by your DNS panel, and make sure the CNAMEs are not proxied. Propagation can take up to 48 hours.',
          ),
          row(
            <strong className="text-foreground">Domain shows FAILED</strong>,
            'Read the error text on the domain row, correct the record it names, then press Verify Now. A single mistyped DKIM token blocks the whole verification.',
          ),
          row(
            <strong className="text-foreground">Cannot create a sender email</strong>,
            'The domain must be VERIFIED, and you must be under your plan’s sender-email limit. Both are shown on their respective pages.',
          ),
          row(
            <strong className="text-foreground">Campaign will not send</strong>,
            'Confirm you selected a provider, at least one contact list with contacts in it, and a template. Check that the sending address is not suspended and that you have not hit a daily or monthly volume limit.',
          ),
          row(
            <strong className="text-foreground">Variables appear as literal text</strong>,
            <>
              The variable name does not match exactly. Use{' '}
              <Code>{'{{first_name}}'}</Code> — lowercase, underscores, no spaces inside
              the braces.
            </>,
          ),
          row(
            <strong className="text-foreground">Emails land in spam</strong>,
            <>
              Usually missing domain authentication or list quality. Work through{' '}
              <DocLink href="#deliverability">Deliverability best practices</DocLink>{' '}
              in order.
            </>,
          ),
          row(
            <strong className="text-foreground">Opens look implausibly low or high</strong>,
            'Open tracking is approximate. Privacy protection in some mail clients pre-loads the tracking pixel, and others block it entirely. Judge performance by clicks.',
          ),
          row(
            <strong className="text-foreground">Import rejected</strong>,
            'The file must be .csv, .xlsx or .xls and under 10 MB, and the import must not push you past your contact limit. Split very large files into batches.',
          ),
          row(
            <strong className="text-foreground">SES sends succeed but no open/click data</strong>,
            'Set a Configuration Set on the Amazon SES provider. Without it, SES does not report events back to the platform.',
          ),
        ]}
      />
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="support"
      title="Getting help"
      lead="If this guide did not answer your question, here is where to go next."
    >
      <Bullets>
        <Bullet>
          <strong className="text-foreground">Check Delivery Logs first</strong> — for
          anything about a specific message, the per-message status in the log is the
          fastest answer.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Ask your organization admin</strong> — plan
          limits, feature availability and role changes are set at the organization level.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Contact support</strong> — for suspended
          domains or addresses, plan changes, or anything you cannot resolve from the
          dashboard. Include your organization name, the domain or campaign involved, and
          what you have already tried.
        </Bullet>
      </Bullets>

      <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
        <h3 className="text-xl font-bold tracking-tight text-foreground">
          Ready to send your first campaign?
        </h3>
        <p className="mt-2 text-base text-muted-foreground">
          Create your organization and work through the quick start — most teams are
          sending within an afternoon.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/signup">
              <span>Create your organization</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="#quick-start">Back to quick start</Link>
          </Button>
        </div>
      </div>
    </Section>
    </>
  );
}
