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
  StatusPill,
  Step,
  Steps,
  SubHeading,
} from '@/components/docs/docs-ui';

export function GettingStartedAndSendingSections() {
  return (
    <>
    {/* ------------------------------------------------------------------ */}
    <Section
      id="overview"
      title="What is EmailCampaign?"
      lead="EmailCampaign is a multi-tenant email marketing platform. Each organization gets its own isolated workspace with its own contacts, templates, sending domains, campaigns and analytics."
    >
      <Prose>
        Everything you do lives inside your organization. Members you invite see your data
        and nothing from any other tenant. Within that workspace you can:
      </Prose>
      <Bullets>
        <Bullet>
          <strong className="text-foreground">Send through your own provider</strong> —
          Gmail or Outlook over SMTP, Amazon SES, SendGrid or Brevo. The platform builds
          the right sending backend from whichever credentials you store.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Use your own domain</strong> — register a
          sending domain, publish the DNS records we generate, and send as{' '}
          <Code>anything@yourcompany.com</Code>.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Build reusable templates</strong> — write
          HTML yourself or generate a first draft with the built-in AI assistant, then
          personalize with contact variables.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Launch and track campaigns</strong> — target
          contact lists, track opens and clicks, and watch delivery, bounce and complaint
          rates update in real time.
        </Bullet>
      </Bullets>
      <Callout variant="note" title="Who this guide is for">
        Organization owners and admins doing first-time setup, and team members who need
        to run day-to-day campaigns. Sections are ordered the way you will actually work
        through them.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="quick-start"
      title="Quick start"
      lead="The shortest path from a new account to a sent campaign. Each step links to the section with the full detail."
    >
      <Steps>
        <Step n={1} title="Create your account and organization">
          Sign up, confirm your email, and log in. Your organization is created for you
          during signup. See <DocLink href="#account">Account &amp; organization</DocLink>.
        </Step>
        <Step n={2} title="Connect an email provider">
          Add SMTP credentials (Gmail, Outlook, or any SMTP host) or an Amazon SES,
          SendGrid or Brevo key under <strong>Settings → Email Providers</strong>. See{' '}
          <DocLink href="#providers">Email providers</DocLink>.
        </Step>
        <Step n={3} title="Optional — verify a custom sending domain">
          Add your domain, publish the DKIM, SPF and DMARC records we generate, then hit
          Verify. See <DocLink href="#domains">Custom domains</DocLink>.
        </Step>
        <Step n={4} title="Import your contacts">
          Upload a CSV or Excel file, or add contacts one at a time, and organize them
          into lists. See <DocLink href="#contacts">Contacts &amp; lists</DocLink>.
        </Step>
        <Step n={5} title="Create a template">
          Write your HTML or generate a draft with AI, and drop in personalization
          variables. See <DocLink href="#templates">Templates &amp; AI</DocLink>.
        </Step>
        <Step n={6} title="Build and send your campaign">
          Walk the campaign wizard, choose your audience and provider, turn on tracking,
          and send. See <DocLink href="#campaigns">Launch a campaign</DocLink>.
        </Step>
        <Step n={7} title="Watch the results">
          Open <strong>Delivery Logs</strong> for delivery, open, click, bounce and
          complaint rates. See <DocLink href="#analytics">Logs &amp; analytics</DocLink>.
        </Step>
      </Steps>
      <Callout variant="tip" title="You can send before you own a domain">
        Steps 3 is optional. With just SMTP credentials from a mailbox you already own you
        can send your first campaign immediately — a custom domain improves deliverability
        and branding, but it is not a prerequisite.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="account"
      title="Create your account and organization"
      lead="Signing up creates both your user account and your organization in one step. Whoever signs up becomes the organization owner."
    >
      <SubHeading>Sign up</SubHeading>
      <Steps>
        <Step n={1} title="Go to the signup page">
          Open <DocLink href="/signup">Get Started</DocLink> and fill in your first and
          last name, your organization name, a username, your email address and a
          password.
        </Step>
        <Step n={2} title="Verify your email address">
          We send a verification link to the address you entered. Click it to activate the
          account. If it does not arrive within a few minutes, check spam and promotions
          folders.
        </Step>
        <Step n={3} title="Log in">
          Sign in at <DocLink href="/login">Log in</DocLink> and you land on your
          dashboard. Forgot your password later? Use the reset link on the login page.
        </Step>
      </Steps>

      <SubHeading>What the organization name is used for</SubHeading>
      <Prose>
        Your organization name is the tenant boundary for every resource — contacts,
        templates, campaigns, domains and logs are all scoped to it. It is also available
        in templates as the <Code>{'{{organization_name}}'}</Code> variable, so it can
        appear in email footers and signatures.
      </Prose>

      <Callout variant="note" title="One email, multiple organizations">
        The same email address can belong to more than one organization. Each membership
        is a separate account record with its own role, so joining a second organization
        does not affect the first.
      </Callout>

      <SubHeading>Manage your profile and password</SubHeading>
      <Prose>
        Update your name and details under <strong>Profile</strong>. Change your password
        under <strong>Settings</strong> — you will be asked for your current password
        before setting a new one.
      </Prose>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="providers"
      title="Connect an email provider"
      lead="A provider is the service that physically delivers your mail. You need at least one before you can send. Add them under Settings → Email Providers → Add Provider."
    >
      <Prose>
        Give the provider a recognizable name (for example &ldquo;Corporate Gmail&rdquo;),
        pick the type, and enter a <strong>From Email</strong> — the address recipients
        see in the From header. Then fill in the type-specific fields below.
      </Prose>

      <SubHeading>SMTP (Gmail, Outlook, or any SMTP host)</SubHeading>
      <DataTable
        headers={['Field', 'What to enter']}
        rows={[
          row('SMTP Host', <>The server hostname, e.g. <Code>smtp.gmail.com</Code> or <Code>smtp.office365.com</Code>.</>),
          row('Port', <>Usually <Code>587</Code> with TLS, or <Code>465</Code> with SSL.</>),
          row('Username', 'Normally the full mailbox address.'),
          row('Password', 'An app password, not your everyday account password (see below).'),
          row('Use TLS / Use SSL', 'Enable TLS for port 587, SSL for port 465. Do not enable both.'),
        ]}
      />
      <Callout variant="warning" title="Gmail and Outlook need an app password">
        Both providers block plain account passwords over SMTP. Turn on two-factor
        authentication in your Google or Microsoft account, generate a dedicated app
        password, and paste that here. If you get an authentication error on save, this is
        almost always the cause.
      </Callout>

      <SubHeading>Amazon SES</SubHeading>
      <DataTable
        headers={['Field', 'What to enter']}
        rows={[
          row('Access Key ID', 'IAM access key with SES send permissions.'),
          row('Secret Access Key', 'The matching secret for that key.'),
          row('Session Token', 'Only needed if you use temporary STS credentials. Leave blank otherwise.'),
          row('Region', <>The SES region your identities live in, e.g. <Code>us-east-1</Code>.</>),
          row('Configuration Set', 'Optional. Set this to receive open, click, bounce and complaint events back from SES.'),
        ]}
      />
      <Callout variant="tip" title="Leaving the SES sandbox">
        A brand-new SES account is sandboxed: you can only send to addresses you have
        verified, with a low daily cap. Request production access in the AWS console
        before running a real campaign.
      </Callout>

      <SubHeading>SendGrid and Brevo</SubHeading>
      <Prose>
        Both need only an <strong>API Key</strong> generated in that provider&apos;s
        dashboard with mail-send permission.
      </Prose>

      <SubHeading>Default provider and health checks</SubHeading>
      <Bullets>
        <Bullet>
          <strong className="text-foreground">Set as default provider</strong> — the
          provider pre-selected when you build a campaign. You can still override it per
          campaign.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Run health check on save</strong> — verifies
          the credentials actually connect before you rely on them. Keep this on; a
          provider that fails its health check will fail mid-campaign otherwise.
        </Bullet>
      </Bullets>
      <Callout variant="security" title="Your credentials are encrypted at rest">
        SMTP passwords, AWS keys and API keys are encrypted before they are stored and are
        never returned in full through the API or shown again in the dashboard. To change
        a secret, re-enter it.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="domains"
      title="Set up a custom sending domain"
      lead="Sending from your own domain — rather than a shared or personal mailbox — is the single biggest improvement you can make to deliverability and brand trust. Manage domains under Dashboard → Domains."
    >
      <SubHeading>Step 1 — Register the domain</SubHeading>
      <Prose>
        Click <strong>Add Domain</strong>, enter the domain you want to send from (for
        example <Code>yourcompany.com</Code>), and choose an ownership mode:
      </Prose>
      <DataTable
        headers={['Ownership mode', 'What it means', 'When to choose it']}
        rows={[
          row(
            <strong className="text-foreground">Platform-managed</strong>,
            'The platform provisions and manages the sending identity for you in its own infrastructure.',
            'The default. Choose this unless you specifically need to send from your own AWS account. Inbound email receiving is only available in this mode.',
          ),
          row(
            <strong className="text-foreground">Organization-owned</strong>,
            'The identity is provisioned inside your own AWS SES account, using an SES provider you already connected.',
            'You want sending reputation, quotas and billing to sit in your AWS account. Requires an Amazon SES provider and a plan that allows organization-owned SES.',
          ),
        ]}
      />
      <Prose>
        You can also change the <strong>MAIL FROM subdomain</strong> — it defaults to{' '}
        <Code>mail</Code>, giving you a MAIL FROM domain of{' '}
        <Code>mail.yourcompany.com</Code>. This is the domain used for bounce handling and
        SPF alignment.
      </Prose>

      <SubHeading>Step 2 — Publish the DNS records</SubHeading>
      <Prose>
        As soon as the domain is registered we generate the exact records to add at your
        DNS provider (Cloudflare, Route 53, GoDaddy, Namecheap, and so on). Each row has a
        copy button. This is what you will see:
      </Prose>
      <DataTable
        headers={['Type', 'Name / Host', 'Purpose']}
        rows={[
          row(
            <Code>CNAME</Code>,
            <Code>&lt;token&gt;._domainkey.yourcompany.com</Code>,
            <>
              <strong className="text-foreground">DKIM signing — required.</strong> Three
              of these are issued. Verification cannot complete until all three resolve.
            </>,
          ),
          row(
            <Code>MX</Code>,
            <Code>mail.yourcompany.com</Code>,
            'Routes bounce and complaint notifications for your custom MAIL FROM domain.',
          ),
          row(
            <Code>TXT</Code>,
            <Code>mail.yourcompany.com</Code>,
            'SPF record authorizing the sending infrastructure for your MAIL FROM domain.',
          ),
          row(
            <Code>TXT</Code>,
            <Code>_dmarc.yourcompany.com</Code>,
            'DMARC policy. Recommended — starts in monitoring mode so nothing is rejected.',
          ),
          row(
            <Code>MX</Code>,
            <Code>yourcompany.com</Code>,
            'Only for platform-managed domains. Required if you want to receive replies in the built-in Inbox.',
          ),
        ]}
      />
      <Callout variant="warning" title="Watch out for auto-appended domains">
        Many DNS panels automatically append your domain to the Name field. If your
        provider does this, enter only the part before your domain — pasting the full host
        would create <Code>...yourcompany.com.yourcompany.com</Code>. Also make sure the
        CNAME records are <em>not</em> proxied (in Cloudflare, set them to
        &ldquo;DNS only&rdquo;).
      </Callout>
      <Callout variant="warning" title="The root MX record replaces your existing mail routing">
        Adding the inbound <Code>MX</Code> record on your root domain redirects mail for
        that domain to the platform. Only add it if the domain does not already receive
        business email elsewhere — otherwise use a dedicated subdomain such as{' '}
        <Code>news.yourcompany.com</Code> for sending.
      </Callout>

      <SubHeading>Step 3 — Verify</SubHeading>
      <Prose>
        DNS changes usually propagate in a few minutes but can take up to 24–48 hours.
        Press <strong>Verify Now</strong> on the domain row to re-check on demand. The
        status moves through these values:
      </Prose>
      <DataTable
        headers={['Status', 'Meaning', 'What to do']}
        rows={[
          row(
            <StatusPill tone="amber">PENDING_DNS</StatusPill>,
            'The domain is registered but the records have not been detected yet.',
            'Publish the records, then press Verify Now.',
          ),
          row(
            <StatusPill tone="blue">PENDING_VERIFICATION</StatusPill>,
            'Records found; verification is in progress.',
            'Wait and re-check. No action needed.',
          ),
          row(
            <StatusPill tone="green">VERIFIED</StatusPill>,
            'The domain is ready to send from.',
            'Create sender emails on it.',
          ),
          row(
            <StatusPill tone="red">FAILED</StatusPill>,
            'Verification could not complete. The error is shown on the row.',
            'Re-check every record for typos, proxying and auto-appended domains.',
          ),
          row(
            <StatusPill tone="red">SUSPENDED</StatusPill>,
            'Sending was halted, usually for reputation or abuse reasons.',
            'Read the suspension reason and contact support.',
          ),
          row(
            <StatusPill tone="gray">DISABLED</StatusPill>,
            'The domain was turned off for your organization.',
            'Contact your organization admin or support.',
          ),
        ]}
      />
      <Callout variant="note" title="Keep the records in place">
        Verification is not a one-time gate. If the DKIM records are later removed or
        edited, the domain can drop out of verified status and sending from it will stop.
      </Callout>

      <SubHeading>Domain limits</SubHeading>
      <Prose>
        How many domains you can register, and whether custom or organization-owned
        domains are available at all, depends on your plan. The Domains page shows your
        current usage against your limit. See{' '}
        <DocLink href="#plans">Plans &amp; limits</DocLink>.
      </Prose>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="sender-emails"
      title="Create sender email addresses"
      lead="Once a domain is verified, create the specific addresses you want to send from. Manage them under Dashboard → Sender Emails."
    >
      <Steps>
        <Step n={1} title="Pick a verified domain">
          Only domains in <StatusPill tone="green">VERIFIED</StatusPill> status can have
          sender addresses created on them.
        </Step>
        <Step n={2} title="Choose the local part">
          The part before the <Code>@</Code> — for example <Code>hello</Code>,{' '}
          <Code>news</Code> or <Code>support</Code>, giving you{' '}
          <Code>hello@yourcompany.com</Code>.
        </Step>
        <Step n={3} title="Set a display name">
          The friendly name recipients see, such as &ldquo;Acme Newsletter&rdquo;. You can
          edit this at any time without recreating the address.
        </Step>
      </Steps>

      <Callout variant="tip" title="Use a real, monitored address">
        Avoid <Code>noreply@</Code>. Mailbox providers treat addresses that never accept
        replies less favorably, and replies from interested recipients are valuable. Pair
        a real address with the Inbox so nothing goes unanswered.
      </Callout>

      <SubHeading>Receiving replies</SubHeading>
      <Prose>
        Sender addresses on <strong>platform-managed</strong> domains can also receive
        mail, and each one is marked as receiving-capable in the list. Addresses on
        organization-owned SES domains are send-only — replies go wherever your own MX
        records point. See <DocLink href="#inbox">Inbox</DocLink>.
      </Prose>

      <SubHeading>Suspending and deleting</SubHeading>
      <Prose>
        Deleting a sender address stops it being selectable for new campaigns. An address
        may also be marked <StatusPill tone="red">SUSPENDED</StatusPill> by the platform,
        with the reason shown on the row — suspended addresses cannot send until the issue
        is resolved. The number of sender addresses you can hold across all domains is
        capped by your plan.
      </Prose>
    </Section>
    </>
  );
}
