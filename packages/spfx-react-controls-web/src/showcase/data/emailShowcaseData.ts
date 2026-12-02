import type { IEmailItem } from '@spteck/spfx-react-controls';

export const emailSampleData: IEmailItem[] = [
  {
    id: 'msg-001',
    subject: 'Q1 Performance Report — Action Required',
    preview:
      'Hi Team, please review the attached Q1 performance report before the all-hands meeting on Friday. Revenue is up 12% and active users grew by 8%.',
    from: { name: 'Alice Johnson', address: 'alice.johnson@contoso.com' },
    toRecipients: [{ name: 'Engineering Team', address: 'engineering@contoso.com' }],
    receivedDateTime: new Date(Date.now() - 25 * 60 * 1000).toISOString(), // 25 min ago
    isRead: false,
    hasAttachments: true,
    attachments: [
      { id: 'att-1', name: 'Q1-Report-2026.xlsx', contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 48200 },
      { id: 'att-2', name: 'Q1-Slides.pptx', contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', size: 2100000 },
    ],
    importance: 'high',
    flagStatus: 'notFlagged',
    categories: ['Work', 'Finance'],
    webLink: 'https://outlook.office.com/mail/inbox/id/msg-001',
  },
  {
    id: 'msg-002',
    subject: 'Re: Project Phoenix — Design Review Feedback',
    preview:
      "Thanks for sharing the mockups. The overall direction looks great. I have a few suggestions on the navigation pattern — let's discuss at the next sync.",
    from: { name: 'Bob Smith', address: 'bob.smith@contoso.com' },
    toRecipients: [{ address: 'me@contoso.com' }],
    receivedDateTime: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 h ago
    isRead: true,
    isReply: true,
    hasAttachments: false,
    importance: 'normal',
    flagStatus: 'flagged',
    categories: ['Project Phoenix'],
    webLink: 'https://outlook.office.com/mail/inbox/id/msg-002',
  },
  {
    id: 'msg-003',
    subject: 'FW: Security patch deployment — schedule confirmation',
    preview:
      'Forwarding from IT. The security patch window is Saturday 02:00–04:00 UTC. All services will be briefly unavailable. Please acknowledge.',
    from: { name: 'Carol White', address: 'carol.white@contoso.com' },
    toRecipients: [{ address: 'me@contoso.com' }],
    receivedDateTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    isRead: false,
    isForward: true,
    hasAttachments: false,
    importance: 'high',
    flagStatus: 'notFlagged',
    categories: ['IT', 'Urgent'],
    webLink: 'https://outlook.office.com/mail/inbox/id/msg-003',
  },
  {
    id: 'msg-004',
    subject: 'Team lunch — Thursday 12:30 PM, Café Luka',
    preview:
      'Hi all, just a reminder that this week\'s team lunch is at Café Luka (ground floor). Please RSVP in the calendar invite if you haven\'t already.',
    from: { name: 'David Brown', address: 'david.brown@contoso.com' },
    toRecipients: [{ name: 'All Hands', address: 'allhands@contoso.com' }],
    receivedDateTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    isRead: true,
    hasAttachments: false,
    importance: 'low',
    flagStatus: 'complete',
    categories: ['Social'],
    webLink: 'https://outlook.office.com/mail/inbox/id/msg-004',
  },
  {
    id: 'msg-005',
    subject: 'Draft: Proposal for new onboarding workflow',
    preview: 'This is a draft summarising the proposed changes to the onboarding workflow for new hires.',
    from: { name: 'Me', address: 'me@contoso.com' },
    toRecipients: [],
    sentDateTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    isRead: true,
    isDraft: true,
    hasAttachments: false,
    importance: 'normal',
    flagStatus: 'notFlagged',
    categories: [],
    webLink: undefined,
  },
  {
    id: 'msg-006',
    subject: 'Azure cost report — May 2026',
    preview:
      'Your Azure subscription spent $4,230 last month. Top cost drivers: AKS Cluster (38%), Storage Accounts (22%), App Services (18%).',
    from: { name: 'Azure Advisor', address: 'azure-advisor@microsoft.com' },
    toRecipients: [{ address: 'me@contoso.com' }],
    receivedDateTime: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    isRead: false,
    hasAttachments: true,
    attachments: [
      { id: 'att-3', name: 'may-2026-azure-costs.csv', contentType: 'text/csv', size: 14800 },
    ],
    importance: 'normal',
    flagStatus: 'notFlagged',
    categories: ['Azure', 'Finance'],
    webLink: 'https://outlook.office.com/mail/inbox/id/msg-006',
  },
];

/** HTML body used for the EmailBody showcase demos. */
export const sampleHtmlBody = `
<div style="font-family: Arial, sans-serif; color: #333333; max-width: 640px;">
  <p>Hi Team,</p>
  <p>
    Please find below the summary of our Q1 2026 performance metrics.
    Full details are attached — please review before Friday's all-hands meeting.
  </p>

  <table style="border-collapse: collapse; width: 100%; margin-bottom: 16px;">
    <thead>
      <tr>
        <th style="padding: 8px 12px; border: 1px solid #e0e0e0; background: #f5f5f5; text-align: left;">Metric</th>
        <th style="padding: 8px 12px; border: 1px solid #e0e0e0; background: #f5f5f5; text-align: left;">Value</th>
        <th style="padding: 8px 12px; border: 1px solid #e0e0e0; background: #f5f5f5; text-align: left;">Change</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="padding: 8px 12px; border: 1px solid #e0e0e0;">Revenue</td>
        <td style="padding: 8px 12px; border: 1px solid #e0e0e0;">$2.4M</td>
        <td style="padding: 8px 12px; border: 1px solid #e0e0e0; color: #107c10;">▲ 12%</td>
      </tr>
      <tr style="background: #fafafa;">
        <td style="padding: 8px 12px; border: 1px solid #e0e0e0;">Active Users</td>
        <td style="padding: 8px 12px; border: 1px solid #e0e0e0;">42,500</td>
        <td style="padding: 8px 12px; border: 1px solid #e0e0e0; color: #107c10;">▲ 8%</td>
      </tr>
      <tr>
        <td style="padding: 8px 12px; border: 1px solid #e0e0e0;">Support Tickets</td>
        <td style="padding: 8px 12px; border: 1px solid #e0e0e0;">1,240</td>
        <td style="padding: 8px 12px; border: 1px solid #e0e0e0; color: #d13438;">▼ −3%</td>
      </tr>
    </tbody>
  </table>

  <blockquote style="border-left: 3px solid #0078d4; padding-left: 12px; color: #555; margin: 0 0 16px 0;">
    "Q1 results reflect our continued investment in product quality and customer success." — CEO
  </blockquote>

  <p>
    Key action items:
  </p>
  <ul>
    <li>Review the full report attachment before the meeting.</li>
    <li>Prepare your team's highlights (3 slides max).</li>
    <li>Submit questions to <a href="mailto:allhands@contoso.com">allhands@contoso.com</a> by Thursday noon.</li>
  </ul>

  <p>
    Best regards,<br />
    <strong>Alice Johnson</strong><br />
    <span style="color: #666; font-size: 12px;">Head of Product · Contoso Corp</span>
  </p>
</div>
`;

/** HTML body with external image references — used for the blocked-images showcase. */
export const sampleHtmlBodyWithExternalImages = `
<div style="font-family: Arial, sans-serif; color: #333333; max-width: 640px;">
  <img src="https://via.placeholder.com/600x200/0078d4/ffffff?text=Newsletter+Banner" alt="Newsletter Banner" style="width: 100%; margin-bottom: 16px;" />
  <h2 style="color: #0078d4;">May Newsletter</h2>
  <p>Welcome to our monthly round-up! Here's what happened in May:</p>
  <ul>
    <li>🚀 New feature: AI-powered search launched</li>
    <li>📈 User retention improved by 15%</li>
    <li>🛡️ SOC 2 Type II certification renewed</li>
  </ul>
  <p>
    <img src="https://via.placeholder.com/200x120/f3f2f1/333333?text=Team+Photo" alt="Team Photo" style="float: right; margin-left: 12px; border-radius: 4px;" />
    Our engineering team shipped 42 features this quarter. We're proud of every single one.
    Read the full retrospective on our <a href="https://blog.contoso.com">engineering blog</a>.
  </p>
  <br style="clear: both;" />
  <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 16px 0;" />
  <p style="font-size: 12px; color: #888;">
    You received this because you subscribed to Contoso updates.
    <a href="#">Unsubscribe</a>
  </p>
  <!-- Tracking pixel (blocked automatically) -->
  <img src="https://tracker.example.com/open?id=abc123" width="1" height="1" style="display:none" alt="" />
</div>
`;
