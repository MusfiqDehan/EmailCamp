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

export function CampaignBuilderSections() {
  return (
    <>
    {/* ------------------------------------------------------------------ */}
    <Section
      id="contacts"
      title="Contacts and lists"
      lead="Contacts are the people you send to. Lists group them so campaigns can target a defined audience. Manage both under Dashboard → Contacts."
    >
      <SubHeading>Adding contacts</SubHeading>
      <Bullets>
        <Bullet>
          <strong className="text-foreground">One at a time</strong> — use{' '}
          <strong>New Contact</strong> for email, name, phone and any tags.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Bulk import</strong> — use{' '}
          <strong>Import</strong> to upload a <Code>.csv</Code>, <Code>.xlsx</Code> or{' '}
          <Code>.xls</Code> file up to 10 MB.
        </Bullet>
      </Bullets>

      <SubHeading>Preparing your import file</SubHeading>
      <Prose>
        Put a header row on top with one column per field. At minimum include an email
        column; first name, last name and phone are recognized as well and feed the
        personalization variables. During import you can:
      </Prose>
      <Bullets>
        <Bullet>Assign every imported row to an existing contact list.</Bullet>
        <Bullet>
          Apply tags to the whole batch — for example <Code>imported, q1-leads</Code> —
          which makes it easy to find or clean up that batch later.
        </Bullet>
      </Bullets>
      <Callout variant="tip" title="Clean the file before you upload">
        Remove duplicates, strip trailing spaces from addresses, and drop anything you are
        not certain opted in. A list full of stale or purchased addresses generates
        bounces and complaints that damage the sending reputation of your whole domain.
      </Callout>

      <SubHeading>Working with lists</SubHeading>
      <Prose>
        A contact can belong to several lists at once, and the campaign wizard shows each
        list&apos;s contact count as you select it. Structure lists around how you
        actually segment — by product interest, lifecycle stage or region — rather than by
        import batch.
      </Prose>

      <Callout variant="note" title="Contact limits">
        Your plan sets a maximum number of contacts. If an import would exceed it, the
        import is rejected — remove contacts you no longer mail, or move to a larger plan.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="templates"
      title="Templates and AI content"
      lead="Templates are reusable email designs. A campaign always sends a template, so create at least one before your first send. Manage them under Dashboard → Templates."
    >
      <SubHeading>Creating a template</SubHeading>
      <DataTable
        headers={['Field', 'What it does']}
        rows={[
          row('Template Name', 'Internal label used to find it in the campaign wizard.'),
          row('Category', 'Groups templates by purpose — newsletter, promotional, transactional, verification, and so on.'),
          row('Email Subject', 'Default subject line. A campaign can override it.'),
          row('Preview Text', 'The short snippet shown after the subject in most inboxes. Leaving it empty wastes prime real estate.'),
          row('Description', 'Internal note about when to use this template. Not sent to recipients.'),
          row('Tags', 'Free-form labels for organizing your template library.'),
          row('Email Content', 'The HTML body, written in the built-in editor.'),
        ]}
      />

      <SubHeading>Generating a draft with AI</SubHeading>
      <Prose>
        Rather than starting from a blank editor, fill in the template name and subject,
        then open the AI panel and press <strong>Generate with AI</strong>. You can steer
        the output with:
      </Prose>
      <Bullets>
        <Bullet>
          <strong className="text-foreground">Tone</strong> — professional, friendly,
          urgent, and so on.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Audience</strong> — who you are writing to,
          e.g. &ldquo;SaaS founders&rdquo;.
        </Bullet>
        <Bullet>
          <strong className="text-foreground">Call to action</strong> — the action you
          want, e.g. &ldquo;Start free trial&rdquo;.
        </Bullet>
      </Bullets>
      <Prose>
        The assistant fills in the body, plain-text alternative, description, tags and
        preview text. Everything it writes is fully editable — treat it as a first draft
        and always read it before sending.
      </Prose>

      <Callout variant="tip" title="Test what you build">
        Send yourself a test before adding a template to a real campaign. Check it in at
        least one desktop client and one mobile client — HTML email rendering varies far
        more than web rendering does.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="variables"
      title="Personalization variables"
      lead="Variables let one template produce a personalized email for every recipient. Write them in double curly braces with no spaces, like {{first_name}}."
    >
      <Prose>
        Values are substituted at send time from the contact record, the campaign and your
        organization. These are the variables available:
      </Prose>

      <SubHeading>Contact</SubHeading>
      <DataTable
        headers={['Variable', 'Resolves to', 'Example']}
        rows={[
          row(<Code>{'{{email}}'}</Code>, "The contact's email address", 'john.doe@example.com'),
          row(<Code>{'{{first_name}}'}</Code>, 'First name', 'John'),
          row(<Code>{'{{last_name}}'}</Code>, 'Last name', 'Doe'),
          row(<Code>{'{{full_name}}'}</Code>, 'First and last name combined', 'John Doe'),
          row(<Code>{'{{phone}}'}</Code>, 'Phone number', '+1234567890'),
        ]}
      />

      <SubHeading>Campaign and organization</SubHeading>
      <DataTable
        headers={['Variable', 'Resolves to', 'Example']}
        rows={[
          row(<Code>{'{{campaign_name}}'}</Code>, 'Name of the sending campaign', 'Summer Sale 2025'),
          row(<Code>{'{{campaign_subject}}'}</Code>, 'The subject line used', "Don't miss our summer deals!"),
          row(<Code>{'{{from_name}}'}</Code>, "Sender's display name", 'ACME Corp'),
          row(<Code>{'{{from_email}}'}</Code>, "Sender's email address", 'hello@acme.com'),
          row(<Code>{'{{organization_name}}'}</Code>, 'Your organization name', 'ACME Corporation'),
        ]}
      />

      <SubHeading>System</SubHeading>
      <DataTable
        headers={['Variable', 'Resolves to', 'Notes']}
        rows={[
          row(
            <Code>{'{{unsubscribe_url}}'}</Code>,
            'A unique one-click unsubscribe link for this recipient',
            <strong className="text-foreground">Required for compliance. Include it in every marketing template.</strong>,
          ),
          row(<Code>{'{{view_in_browser_url}}'}</Code>, 'A link to view the email in a browser', 'Useful when images or CSS are blocked.'),
          row(<Code>{'{{current_date}}'}</Code>, 'The date the email is sent', 'December 17, 2025'),
          row(<Code>{'{{current_year}}'}</Code>, 'The current year', 'Handy for copyright footers.'),
        ]}
      />

      <Callout variant="warning" title="Always set fallbacks">
        If a contact has no first name, <Code>{'{{first_name}}'}</Code> would otherwise
        render as an awkward gap — &ldquo;Hi ,&rdquo;. The campaign wizard lets you set a
        default first name (for example &ldquo;there&rdquo;), plus a company name and
        current year, which are used whenever the contact record is missing a value.
      </Callout>
      <Callout variant="tip" title="Spelling matters">
        Variables are matched exactly and are case-sensitive, with no spaces inside the
        braces. <Code>{'{{ first_name }}'}</Code> and <Code>{'{{First_Name}}'}</Code> will
        not be substituted — they will be delivered as literal text.
      </Callout>
    </Section>

    {/* ------------------------------------------------------------------ */}
    <Section
      id="campaigns"
      title="Build and launch a campaign"
      lead="The campaign wizard walks you through details, template, audience, sending configuration and review. Start it from Dashboard → Campaigns → New Campaign."
    >
      <Steps>
        <Step n={1} title="Campaign details">
          Name the campaign, add optional tags and an internal description, then write the{' '}
          <strong>Email Subject</strong> recipients will see and the{' '}
          <strong>Preview Text</strong> that follows it in the inbox.
        </Step>
        <Step n={2} title="Select a template">
          Choose from your template library. A live preview renders below the selector so
          you can confirm you picked the right one.
        </Step>
        <Step n={3} title="Choose your audience">
          Select one or more contact lists. Each card shows how many contacts it holds, so
          you can see your total reach before committing.
        </Step>
        <Step n={4} title="Sending configuration and tracking">
          Pick the provider to send through, then set your tracking options and
          personalization fallbacks (described below).
        </Step>
        <Step n={5} title="Review and launch">
          Confirm everything on the review step, then send. The campaign moves to{' '}
          <StatusPill tone="blue">SENDING</StatusPill> and delivery is processed in the
          background — you can leave the page.
        </Step>
      </Steps>

      <SubHeading>Tracking options</SubHeading>
      <DataTable
        headers={['Option', 'What it does', 'Recommendation']}
        rows={[
          row(
            'Track Email Opens',
            'Embeds an invisible pixel so opens are recorded.',
            'On. Note that privacy features in some mail clients inflate or suppress open counts.',
          ),
          row(
            'Track Link Clicks',
            'Rewrites links so clicks are attributed to the campaign and recipient.',
            'On. Clicks are a far more reliable engagement signal than opens.',
          ),
          row(
            'Include Unsubscribe Link',
            'Guarantees an unsubscribe link is present in the sent email.',
            <strong className="text-foreground">Always on for marketing email.</strong>,
          ),
        ]}
      />

      <SubHeading>Personalization fallbacks</SubHeading>
      <Prose>
        On the same step you can set a <strong>Company Name</strong>, a{' '}
        <strong>Recipient First Name Placeholder</strong> used when a contact has no first
        name, and the <strong>Current Year</strong>. These fill in the corresponding
        template variables for this campaign.
      </Prose>

      <SubHeading>Campaign statuses</SubHeading>
      <DataTable
        headers={['Status', 'Meaning']}
        rows={[
          row(<StatusPill tone="gray">DRAFT</StatusPill>, 'Saved but not sent. Fully editable.'),
          row(<StatusPill tone="amber">SCHEDULED</StatusPill>, 'Queued to start automatically at its scheduled time.'),
          row(<StatusPill tone="blue">SENDING</StatusPill>, 'Currently being delivered in batches.'),
          row(<StatusPill tone="green">SENT</StatusPill>, 'Delivery has finished. Analytics keep updating as opens and clicks arrive.'),
          row(<StatusPill tone="amber">PAUSED</StatusPill>, 'Sending was interrupted and can be resumed where it left off.'),
          row(<StatusPill tone="red">CANCELLED</StatusPill>, 'Stopped permanently. Cannot be resumed.'),
        ]}
      />

      <SubHeading>Pausing and resuming</SubHeading>
      <Prose>
        A campaign that is sending can be paused from its detail page and resumed later —
        useful if you spot a mistake mid-send. Emails already delivered cannot be recalled,
        so pause as early as you can.
      </Prose>

      <Callout variant="tip" title="Warm up before a big send">
        If your domain or provider is new, do not send to your entire list on day one.
        Start with a few hundred of your most engaged contacts and increase volume over a
        week or two. Mailbox providers judge sudden volume spikes from unknown senders
        harshly.
      </Callout>
    </Section>
    </>
  );
}
