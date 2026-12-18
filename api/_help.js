// The app's Help guide: one source for the Help page AND the Help assistant's knowledge.
// audience: 'all' (everyone) or 'admin' (admins only). Plain HTML, no scripts.
// Never mention how the app is built or hosted, which AI models it uses, or any keys/passwords.

export const HELP_SECTIONS = [
  {
    id: 'start', group: 'Getting started', title: 'What this app does', audience: 'all',
    html: `<p><b>Duda Site Auditor</b> checks Duda websites before and after launch, so no client ends up with another client's details, broken links or missing SEO basics.</p>
<p>It reads every page of a website on <b>Desktop, Tablet and Mobile</b>, including side panels (hamburger menus), popups and elements hidden on some devices, and compares everything with the site's <b>Business Info</b> in Duda: business name, phone numbers, emails, address, social links and domain.</p>
<p>Each problem becomes an <b>audit item</b> (like <b>#12</b>) that the team works through until the website is clean, then the fixes are confirmed on the live, published website.</p>
<h4>The process in short</h4>
<ol>
<li><b>Add</b> a website (paste its site ID or editor link), or pick one from <b>Live DR Sites</b>.</li>
<li>The app <b>backs the website up in Duda</b>, then <b>scans</b> it and lists the audit items.</li>
<li>The team <b>fixes</b> each item in the Duda editor and rescans (fixed items close themselves), or sets a status by hand (Done, For clarification, On hold or False alarm).</li>
<li><b>📋 Summary</b> writes up what was found and fixed for the group chat.</li>
<li>When every item is closed, <b>publish</b> the site in Duda.</li>
<li>Click <b>🌐 Verify on live site</b> to confirm the fixes are really live.</li>
<li>Set the website's status to <b>Complete</b>.</li>
</ol>
<h4>Finding your way</h4>
<p>The <b>menu on the left</b> is grouped by what you are doing: <b>Home</b>; <b>Work</b> (Audits, Projects); <b>Websites</b> (DR Websites, Tickets, Duda comments); <b>Insights</b> (Lead analysis, Leaderboards, Trends). Settings, Help and your account are at the bottom. You only see what your role includes. On a phone the same menu is a bar along the bottom (Home, Audits and your most-used pages) with <b>More</b> for the rest.</p>
<p><b>+ New</b> (top right) starts an audit or a project. <b>🔍 Search</b> finds anything. The <b>💡 light bulb</b> holds What's New, About, AI Status, Activity, Suggestions and Suggest a feature. The <b>☀️ / 🌙</b> button changes how the app looks. See <b>Home, the menu and how the app looks</b> for all of it.</p>`,
  },
  {
    id: 'account', group: 'Getting started', title: 'Your account', audience: 'all',
    html: `<h4>Signing up and signing in</h4>
<ul>
<li>Create an account with your work email. You'll get a 6-digit code by email to confirm it.</li>
<li>Accounts from the agency's email domain are ready right away. Other accounts wait for an admin to approve them (you'll get an email when approved).</li>
<li>An admin can also add you directly: you get your email and a <b>temporary password</b>. The first time you sign in with it you choose your own password before anything else; the temporary one stops working after 7 days if unused.</li>
<li>Forgot your password? Use <b>Forgot password</b> on the sign-in screen to get a reset code. To change it while signed in: your avatar → <b>Change password</b>.</li>
<li><b>Remember me</b> keeps you signed in for 30 days on that browser. Without it, you're signed out after 12 hours.</li>
</ul>
<h4>Your settings (click your avatar, top right)</h4>
<ul>
<li><b>Display name</b>: your <b>real full name</b> (first and last). Nicknames and usernames are refused, so everyone knows who did what, even years later.</li>
<li><b>🛡 My security log</b>: every time you signed in or out, wrong passwords typed on your account, password changes and changes an admin made to your account, with the device and approximate network address, for the last 90 days. If you see something you didn't do, change your password and tell an admin. Nobody else on the team can see it except the Super Admin.</li>
<li><b>Pop-up notifications stay on screen for</b>: 4 seconds up to "until I close them". <b>Show a test notification</b> previews it, and also sends a Slack test message when your Slack option is ticked.</li>
<li><b>Open the Duda editor and previews on</b>: <b>White-label</b> (the agency's editor address) or <b>Duda</b> (my.duda.co). This only changes where your Editor and Preview links take you. The audit is the same for everyone.</li>
<li><b>Also message me on Slack</b> (when Slack is connected): you get a Slack message from <b>Site Auditor</b> when someone mentions you, replies to you or assigns you an item. It uses the Slack account with the same email as here. <b>Send a test message</b> checks it works.</li>
<li><b>Sign out</b> is at the bottom of the same window.</li>
</ul>`,
  },
  {
    id: 'team', group: 'Getting started', title: 'Team members and who is online', audience: 'all',
    html: `<ul>
<li>Click the <b>⚙ gear</b> (top right) → <b>Team members</b> to see everyone on the team, how many websites each person is assigned, and whether they're online. The gear opens <b>General settings</b>: everything that applies to the whole app (team, roles, your notifications, ticket settings, domain monitoring, integrations, security log). Settings for one website are on that website's profile.</li>
<li>The coloured dots at the top right show who's online: <b>green</b> = active now, <b>grey</b> = idle (no activity for a while), no dot = offline. Click them to see what each person is working on.</li>
<li>Click a teammate's <b>name</b> anywhere (a comment, a mention, the member list) to see who they are: their email, whether they're online, any previous names, and what they've been working on.</li>
<li><b>Display names are unique.</b> If someone tries to use a name that's taken, they're asked to add a surname or initial, so a mention always points to one person.</li>
<li>Mentions remember the person, not the text: if they change their display name later, older mentions show the new name (hover to see the name used at the time).</li>
<li>On <b>Team members</b> you can search and filter by <b>Everyone</b>, <b>Online now</b>, <b>Offline</b> and <b>Switched off</b>.</li>
<li>When Slack is connected, click a teammate's <b>name</b> in a pop-up or in the "is also here" bar to open a Slack chat with them.</li>
</ul>`,
  },
  {
    id: 'search', group: 'Getting started', title: 'Searching the app', audience: 'all',
    html: `<p><b>🔍 Search</b> at the top right (or press <b>/</b>, or <b>Ctrl+K</b> / <b>⌘K</b>) finds anything as you type:</p>
<ul>
<li><b>Websites</b>: by business name, site ID, domain or label. Enter opens its profile. Websites on Live DR Sites that are not audited yet are found too.</li>
<li><b>People</b>: by name or email; opens what they have been working on.</li>
<li><b>Pages and actions</b>: "trends", "add member", "change my password", "ticket settings".</li>
<li><b>Filters</b>: "domains expiring", "websites down", "not audited", "who is online".</li>
<li><b>Answers</b>: ask a question such as <i>what is a false alarm?</i> or <i>what is the process after dev?</i> and the best passages from Help and What's New are shown, with the matching words highlighted. Pick one to open that Help page.</li>
</ul>
<p>Use ↑ ↓ and Enter, or click. You only see the pages and actions your role allows. Answers come straight from Help, so they stay up to date with every new feature. If nothing matches, open Help to browse every topic or ask the Help assistant.</p>`,
  },
  {
    id: 'home', group: 'Getting started', title: 'Home, the menu and how the app looks', audience: 'all',
    html: `<h4>Home</h4>
<p><b>Home</b> is the first page. It shows what needs you today: domain problems, domains to renew, clients waiting for an answer, new tickets, projects past their date and critical audit items. Each number opens the page that deals with it. Under it, <b>My work</b> lists the audits, projects and tickets that are with you. Admins also see a short <b>Setup</b> list (people waiting for approval, names to fix, connections). You only see the parts your role includes.</p>
<h4>Audits, Projects: what is the difference?</h4>
<ul>
<li>An <b>audit</b> is a check of one website: every problem found, who is fixing it and its status. You can audit any website, with or without a project.</li>
<li>A <b>project</b> follows a website being <i>built</i>, from the client's files to launch, with who has it now and what is late. Open a project to start its audit when it is ready; the two stay linked.</li>
</ul>
<h4>The menu</h4>
<ul>
<li><b>Home</b>; <b>Work</b>: Audits, Projects; <b>Websites</b>: DR Websites (every website in Duda), Tickets (from clients), Duda comments; <b>Insights</b>: Lead analysis, Leaderboards, Trends.</li>
<li>Click the <b>☰</b> button (top left) to fold the menu away for more room, and again to bring it back.</li>
<li>Each page has a short note on what it is for. Click <b>✕</b> to hide it; <b>Settings → Appearance &amp; start page → Show the page tips again</b> brings them back.</li>
<li><b>+ New</b> (top right) starts an audit or a project.</li>
</ul>
<h4>On a phone</h4>
<p>A bar along the bottom has <b>Home</b>, <b>Audits</b> and the pages you use most. <b>More</b> (or the ☰ button) opens the full menu. A red mark on a tab means something there needs you.</p>
<h4>How the app looks</h4>
<ul>
<li>The <b>☀️ / 🌙</b> button (top right) or <b>Settings → Appearance &amp; start page</b>: <b>Auto</b> follows your device, <b>Light</b> or <b>Dark</b>, and seven colours.</li>
<li>These are saved to your account, so they follow you to any device. Clients can change theirs too, from the 🎨 button on their page.</li>
<li>Under <b>Open the app on</b> you can choose Home, Audits, Projects, DR Websites or Tickets as the page you land on.</li>
</ul>`,
  },
  {
    id: 'admin-members', group: 'Getting started', title: 'Managing members (admins)', audience: 'admin',
    html: `<ul>
<li><b>＋ Add member</b> (⚙ → Team members): enter their <b>real full name</b> (first and last; one-word names and nicknames are refused), their work email and their <b>role</b>, then press <b>Check if Slack available</b>, which says whether a Slack account uses that email, so Slack messages will reach them. Create stays off until you have checked. Tick <b>Adjust what they can do after creating</b> to set exceptions to the role straight away. You get a <b>temporary password</b> to send them privately (<b>Copy all</b> copies the address, email and password); they must choose their own the first time they sign in, and it expires after 7 days if unused. Their row shows <b>Temporary password</b> until they do.</li>
<li><b>Needs full name</b> marks an account whose name is not a first and last name; <b>Fix name</b> corrects it (the old name stays in its history).</li>
<li>New accounts from outside the agency's email domain show under <b>Admin for Approval</b> on <b>Team members</b>. Click <b>Approve</b> or <b>Reject</b>. Admins also get a notification (bell, desktop and Slack if connected) when someone signs up.</li>
<li>Change someone's role with the <b>Member / Admin</b> menu. Admins can approve accounts, manage roles, reset passwords, see the app-wide <b>Activity</b> page and the <b>False alarms</b> list.</li>
<li>When Slack is connected, each member shows <b>Slack ✓</b> or <b>No Slack match</b>. "No Slack match" means no Slack account uses that email, so Slack messages can't reach them: they should register here with the same email they use in Slack. Nobody needs to install anything in Slack.</li>
<li><b>Reset password</b> creates a new temporary password. Send it to the person privately; they must choose their own the next time they sign in.</li>
<li><b>🪝 Duda webhook log</b> (⚙ → Duda webhook log, admins who set up the Duda connection): every notice Duda sends the app on its own: <b>PUBLISH</b> / <b>UNPUBLISH</b> (a website went live, was republished or taken offline: the auto audits read it again), the comment events (<b>NEW_CONVERSATION</b>, <b>NEW_COMMENT</b>, <b>CONVERSATION_UPDATED</b>, <b>COMMENT_EDITED</b>, <b>COMMENT_DELETED</b>), <b>CONTACT_FORM_SENT_V2</b> (a visitor sent a form), <b>DOMAIN_UPDATED</b>, <b>CERTIFICATE_CREATED</b> and the website events (<b>SITE_CREATED</b>, <b>SITE_RESTORED</b>, <b>SITE_RESET</b>, <b>SITE_TEMPLATE_SWITCHED</b>). Each kind's count for 24 hours and 7 days, a chart of the last 48 hours hour by hour (a burst of publishes shows as one tall bar), then the events (when, what, website, who, a few details) with a search, a filter and a CSV. The last 5,000 events are kept. Form contents and comment text are never kept in the log.</li>
<li><b>Security logs</b>: only the Super Admin sees other people's (<b>Security log</b> on their row, or ⚙ → Security log → <b>Everyone</b>, filterable by person and kind). Admins are told when an account gets five wrong passwords in 15 minutes.</li>
<li><b>Switch off</b> an account when someone leaves. They can't sign in any more, but their name stays on every audit item, comment and scan they touched, so nothing loses its history. Switched-off people are hidden from the assignee lists (an item already assigned to them still shows their name), and you can <b>Switch back on</b> any time.</li>
<li><b>Delete</b> (on a switched-off account) removes it for good: their name disappears from old items. Prefer <b>Switch off</b>.</li>
<li>Name changes are recorded: the member's card lists previous names, and the app-wide <b>Activity</b> page shows who renamed themselves and when.</li>
<li>Some accounts are protected and can't be changed.</li>
<li>Members don't see who is an admin.</li>
</ul>`,
  },
  {
    id: 'filters', group: 'Audits', title: 'Saved filters: tabs on Audits and DR Websites', audience: 'all',
    html: `<p>Above the <b>Audits</b> list and <b>DR Websites</b> there is a row of tabs. Each one is a saved filter: click it and the list shows only those websites, in its own order. The number on a tab is how many websites it has.</p>
<ul>
<li><b>Built in:</b> on Audits, <b>All</b>, <b>All open websites</b> (not Complete), <b>Assigned to me</b> and <b>SEO Websites</b> (Duda label "SEO Customer"); on DR Websites, <b>All</b> and <b>SEO Websites</b>.</li>
<li><b>＋ New filter</b> makes your own. Write what you want in plain words, close to SQL, and the editor says straight away how many websites match:
<ul><li><span class="mono">label = "SEO Customer" AND published &lt; 7d</span>: SEO websites published in the last 7 days</li>
<li><span class="mono">commented = me OR falsealarm = me</span>: websites you commented on or marked a False alarm</li>
<li><span class="mono">assigned = nobody AND critical &gt; 0</span>, <span class="mono">scanned &gt; 30d</span>, <span class="mono">label contains MFG</span>, <span class="mono">NOT status = Complete</span></li></ul></li>
<li><b>How to write one:</b> <span class="mono">field</span>, a sign, a value. Join with <b>AND</b> / <b>OR</b> (AND counts first), turn around with <b>NOT</b>, group with brackets. Text: <span class="mono">=</span>, <span class="mono">!=</span>, <span class="mono">contains</span>. Numbers: <span class="mono">&gt; &lt; &gt;= &lt;=</span>. Dates: <span class="mono">published &lt; 7d</span> is "in the last 7 days", <span class="mono">&gt; 30d</span> "longer ago" (h, d, w, m, y), or a day like <span class="mono">2026-11-01</span>. People: <span class="mono">me</span>, <span class="mono">nobody</span>, a name or an email. Every field is listed in the editor under <b>How to write a filter</b>, with examples you can click. <b>Add a condition</b> writes one for you.</li>
<li><b>Sort:</b> both lists have a sort menu (newest added, recently worked on, scanned, published, name, label, most critical); a filter can bring its own sort.</li>
<li><b>Share with the team</b> makes it a tab for everyone (👥). Only you (and the admins) can change or delete it. Without sharing, only you see it.</li>
<li>The tab you had open is remembered on this computer.</li>
</ul>`,
  },
  {
    id: 'audits', group: 'Audits', title: 'The Audits page', audience: 'all',
    html: `<p><b>Audits</b> lists every website the team is auditing.</p>
<ul>
<li>Both site lists show a <b>Comments</b> column. Click the count and it opens that website's conversations, with the new ones highlighted for a few seconds.</li>
<li><b>Search</b> by business name, site ID or who added it. Filter by website status, assignee, and (once Live DR Sites has loaded) <b>Live or not</b>: sites no longer live in Duda, or with domain problems.</li>
<li>Each row shows the assignee, the website status, the scan status, open issues by severity, and progress: must-fix items closed / total (<b>✓ Must-fix done</b> when they are all closed), with design polish (fonts, duplicate photos) counted separately underneath. See <b>Must-fix first, design polish after</b>.</li>
<li><b>Rescan</b> scans one website again. <b>Rescan all shown</b> rescans every website in the current filter.</li>
<li><b>✕</b> takes that audit off the list, with its items, comments and activity log (admins, or the person who added it). The website itself is untouched in Duda, and the removal is listed under <b>Removed from Audits</b> with the reason. See <b>Removing an audit</b>.</li>
</ul>
<h4>A website's page</h4>
<ul>
<li>Under the name: the site ID and when it was <b>last published</b> in Duda.</li>
<li><b>Open editor ↗</b>: the Duda editor. <b>Live site ↗</b>: the published website visitors see. <b>Draft preview ↗</b>: the editor's current version, including changes that aren't published yet (this is what scans read).</li>
<li><b>📋 Summary</b> writes a short note for the group chat (see below). <b>Export CSV</b> downloads the audit items. <b>Rescan</b> scans the draft again.</li>
<li><b>💾 Backup</b> (under the last scan): the latest backup of the website made from here, and <b>Back up now</b> to make another.</li>
</ul>
<h4>Summary for the group chat</h4>
<p><b>📋 Summary</b> on a website's page writes a plain-text note of the audit, ready to paste into Slack or Google Chat:</p>
<ul>
<li><b>What the app checked</b>: how many pages, on which devices, how many links and images, and that every contact detail was compared with Business Info (and the client's brief, if there is one) and cross-checked with the client's comments.</li>
<li><b>What was found</b>: each problem once, however many places it was in. The same wrong phone number in 15 meta descriptions is one entry, not 15. Each entry says what was found and where on the page (meta description, page text, click-to-call links…), what Business Info says is correct, whether the client mentioned it in a comment, the pages it was on (a., b., c. and how many more), and whether it is fixed. For example:<br><i>1. Wrong phone number. Found (732) 800-3960 in the meta description and social share description. The correct number is (609) 642-8206 (Business Info). Not mentioned in any of the 14 client comments on this website. Found on these pages: a. /ceramic-coating b. /ppf c. /window-tint …and 10 more pages. ✅ Fixed — all 26 places, confirmed by a rescan</i></li>
<li>Spelling works the same way: <i>Found "Buff &amp; Beyond", but Business Info says "Buff&amp;Beyond", which is the official spelling.</i></li>
<li><b>Smaller fixes</b> and <b>Still to do (minor)</b> are counted by kind.</li>
<li><b>Checked and ruled out</b> (false alarms) and <b>Still open</b>.</li>
<li>Choose <b>Whole audit</b>, <b>Last 24 hours</b> or <b>Last 7 days</b>, and how many pages to list per issue (3, 5, 10 or all). Edit the text if you like, then <b>Copy</b>.</li>
</ul>
<h4>Backups in Duda</h4>
<ul>
<li>Before every scan <b>somebody starts</b> (the first scan, <b>Rescan</b>, <b>Scan chosen pages</b>, <b>Audit now</b> on SEO Websites), the app makes a backup of the website in Duda, named <span class="mono">R8</span> + your initials + <span class="mono">_b4_audit_</span> + the date and time, e.g. <span class="mono">R8RR_b4_audit_20261007_0930</span>. If one was made in the last 30 minutes, that one is enough. The <b>automatic</b> SEO audits make none.</li>
<li><b>Your initials</b> are the first letters of your name (a word with a number in it, like "8bit", is left out). To use other letters, set <b>Initials for backups</b> in your account (your picture, top right).</li>
<li><b>Back up now</b> makes one at any time. Two in the same minute get <span class="mono">_2</span> on the end.</li>
<li>Backups live in Duda, not here. To restore one, open the editor and use <b>Site History</b>.</li>
<li>Duda keeps at most <b>50</b> manual backups per website. When it's full, the app says so; delete old ones in Site History.</li>
<li>If a backup fails, the scan still runs, and the page says why.</li>
</ul>
<h4>Website statuses</h4>
<ul>
<li><b>Not started</b>: added, nobody has worked on it yet.</li>
<li><b>In progress</b>: set automatically after the first scan. The team is working on it.</li>
<li><b>Complete with query</b>: done, but a question remains (for the client or a lead).</li>
<li><b>Complete</b>: all items closed, published and verified on the live site.</li>
<li><b>On hold</b>: paused, for example waiting on the client.</li>
</ul>`,
  },
  {
    id: 'add', group: 'Audits', title: 'Adding websites', audience: 'all',
    html: `<ul>
<li>Click <b>+ Add website</b>. Paste <b>site IDs</b> (like <code>cb89784b</code>) or <b>Duda editor links</b>, one per line (commas work too). Both white-label and my.duda.co links work.</li>
<li>As you type, each new ID shows its business name or domain from Live DR Sites. "Not in the published list" means the ID may have a typo, or the site isn't published.</li>
<li>Websites already in Audits are skipped and shown with <b>Open existing audit</b>.</li>
<li>Pick who to <b>Assign</b> it to, then <b>Add &amp; start audit</b>. The scan starts right away.</li>
<li>When the scan finishes, the person who <b>added</b> the website and the person it's <b>assigned</b> to are notified (bell, desktop, and Slack if they've switched it on). If you ran the scan yourself you just see it on screen.</li>
<li>You can also add a website from <b>Live DR Sites</b> with <b>Audit this website</b>.</li>
<li><b>A website outside our Duda</b> (WordPress, another agency's Duda, anything else): paste its <b>address</b> (<code>www.example.com</code>). The dialog says "outside our Duda". The address of one of our own published websites is recognised and added as that Duda website instead.</li>
</ul>
<h3>Outside websites</h3>
<ul>
<li>There is no Duda Business Info to compare with, so the scan <b>reads the business details off the website itself</b>: the <b>footer</b> first, then its <b>Google business data (schema)</b>, then the rest of the home page and its contact page. Where the footer and the schema disagree (another phone number, another name), the footer's is used and the disagreement is shown; the scan also reports the schema as different.</li>
<li>Its pages come from its <b>sitemap</b> (the one robots.txt names, or /sitemap.xml, /sitemap_index.xml, /wp-sitemap.xml); without one, the scan starts at the home page and follows its links. Every page is read <b>as visitors see it</b>, on the live website: there is no preview, editor or backup.</li>
<li>Then every page is checked against those details like any audit: phone numbers, emails, names, addresses, links, schema, spelling and the rest.</li>
<li>Open <b>Profile</b> to <b>check, edit or add</b> to the details (another phone line, a second email) and <b>Save details</b> or <b>Save and rescan</b>. Saved details are kept as they are on every later scan; until then a note on the audit asks for them to be checked.</li>
</ul>
<h3>Private audits</h3>
<ul>
<li>An outside website added by the app owner's personal account (<code>regencia.reymark28@gmail.com</code>, or the accounts in <code>PRIVATE_AUDITS_FOR</code>) is <b>🔒 Private</b>: only that account sees it, anywhere. Nobody else, admins included, can find, open or change it, be assigned or mentioned on it, or see it in the scan line, Team status, the activity logs or the False alarms list: to everybody else it is simply not there. Only its owner's own tabs ever scan it. It still takes one of the team's scan places while it scans, so somebody else's scan may wait in the line for a moment, as it would behind any scan.</li>
<li>It counts in <b>no numbers</b>: not the Audits and Home totals (shown apart as "+ 1 private"), not anybody's items done or False alarms, not the stats or leaderboards. Its AI use is still part of the app's AI costs (the money is real), without its name.</li>
<li>An outside website added by anybody else is a normal team audit.</li>
</ul>`,
  },
  {
    id: 'scan', group: 'Audits', title: 'Scanning and rescanning', audience: 'all',
    html: `<ul>
<li><b>One scan line for the whole team, kept on the server.</b> Rescan, Rescan all, Scan chosen pages and SEO auto audits all join the same line. Everybody sees the same line, in the same order, from any computer.</li>
<li><b>Every open tab of the app scans for the line</b>, yours and everyone's, even a tab in the background: each takes the next website from the top, 2 at a time per tab, and the team scans at most 6 at once. The scan line says which tabs are scanning for it (<b>Scanning for the line:</b> this tab, Ann (2 tabs)…).</li>
<li><b>You can close your tab.</b> A website still waiting is safe in the line. A website your tab is scanning goes straight back to the <b>front</b> of the line when the tab closes or reloads, and another open tab starts it again from the beginning (the row says <b>↻ back in line</b> and why). If a computer just goes to sleep, the same happens within 3 minutes.</li>
<li><b>If no tab is open anywhere</b>, nothing scans: the line waits on the server and starts moving as soon as somebody who can scan opens the app. The scan line says so in red.</li>
<li><b>What is scanning, and what is waiting?</b> The <b>🔄 2 · ⏳ 10</b> chip in the top bar shows it on every page; the Audits page has the same at the top. Click either (or <b>See the line</b>) for the scan line: <b>Now</b> for the ones scanning, with what each is doing ("Reading pages 45/113", "✨ AI checking alt text") and <b>in whose browser</b>; then the line numbered 1, 2, 3…. Each row says <b>🤖 Auto audit</b> or <b>👤 By hand</b> (and which kind), <b>who added it and why</b>, and who moved it last.</li>
<li><b>Changing the order:</b> drag any row, or use <b>Move to the front</b> / <b>Remove</b>. The change is made on the server, so everybody sees it at once and it stays put. The row notes who moved it.</li>
<li><b>Who goes first:</b> a <b>Rescan</b> by hand (or chosen pages) goes ahead of <b>Rescan all</b> and SEO auto audits, just after any rows somebody dragged to the top.</li>
<li><b>Auto audits wait for the team:</b> SEO auto audits only start when nothing from the team is scanning or waiting; they carry on by themselves afterwards. <b>⏸ Pause all auto audits</b> (in the scan line, or on SEO Websites) stops them starting until somebody presses <b>Resume auto audits</b> (or 12 hours pass); one already running finishes.</li>
<li><b>Queued?</b> The top of the audit says <b>Number 3 of 10</b> in the team's scan line, names what is scanning now, says who added it and why, and has <b>Move it to the front</b>, <b>See the whole line</b> and <b>Take it out of the line</b>. Rescan shows its place instead.</li>
<li><b>A tab opened before an update</b> does not scan (it would use the old checks): reload it to help. A tab from before the shared line kept its own little line; its websites move into the team's line by themselves.</li>
<li>An audit's tabs: <b>Profile</b>, <b>📊 Audit Report</b> (the findings at a glance and every scan, to compare), <b>🔎 Audit results</b> (everything the scan found, in its own row of tabs: Audit items, 🎨 Design polish, 📏 SEO Lengths, 📄 vs Docs and 🚫 Audit exceptions), <b>Comments</b> and <b>Activity log</b>.</li>
<li>It reads the Duda <b>preview</b> (what's in the editor now, published or not) on Desktop, Tablet and Mobile.</li>
<li>The scan status shows <b>Queued</b>, <b>Scanning 12/45</b> with a progress bar and the current step, then <b>✓ Scan complete</b> or <b>Scan failed</b>. "Interrupted, rescan" means the tab running it was closed.</li>
<li><b>Only one scan per website runs at a time.</b> While it is waiting in the line or being scanned, the Rescan button is greyed out and says where it is.</li>
<li>During the AI steps, a <b>Skip AI</b> button lets you finish the scan without the AI checks. Skipped parts become "AI check pending" items.</li>
<li><b>Rescanning keeps your work.</b> The same issue keeps its number (#12), status, assignee and comments. New issues get new numbers.</li>
</ul>
<h3>Fix it in the editor, then rescan</h3>
<p>You don't have to change an item's status after fixing it. Fix the problem in the Duda editor, rescan, and anything that is <b>no longer on the website closes by itself</b>.</p>
<ul>
<li>It is set to <b>Done</b>, keeps its number, and is labelled <b>✓ Fixed on rescan</b>. Opening it says who rescanned and when. It counts towards the website's progress like any item you closed by hand.</li>
<li>Done items are hidden by the default filter, as always. Pick <b>Done</b> in the Status filter to see them.</li>
<li>An item from a check that has since been corrected closes as <b>✓ Check corrected — closed</b> instead, because there was nothing to fix.</li>
<li><b>Your decisions stand.</b> An item you already marked <b>Done</b> or <b>False alarm</b> is left as it is. <b>On hold</b> and <b>For clarification</b> items do close if the problem is gone.</li>
<li><b>Only pages that were scanned count.</b> If a page wasn't part of the scan, its items are not judged.</li>
<li><b>Marked Done but not actually fixed?</b> If a rescan still finds an item someone marked <b>Done</b>, it goes back to <b>Open</b>, labelled <b>⚠ Still there after rescan</b>. A note at the top of Audit items lists them, and whoever marked it Done is told by name (bell and Slack, under <b>Items reopened against you</b>). The note clears itself once each one has a new status. If the scan is wrong about it, mark it <b>False alarm</b> instead. False alarms are never reopened by a rescan.</li>
<li><b>If it comes back, it reopens.</b> A later rescan that finds it again sets it back to <b>Open</b> with the same number, labelled <b>↺ Back after a rescan</b>.</li>
<li><b>Fixing one of several identical items</b> (say the 2nd of five links) changes the others' CSS selectors. Those are recognised as the same items: they keep their numbers and statuses, and are not counted as fixed or new.</li>
<li>Items written by hand are never closed this way. No scan can see them, so only a person can close them.</li>
</ul>
<h3>Recheck just a few items</h3>
<p>Fixed one or two things and don't want to wait for the whole website? <b>⟳ Recheck</b> scans only the pages those items are on (Desktop, Tablet and Mobile, plus the home page) and checks whether they are still there.</p>
<ul>
<li><b>One item:</b> press <b>⟳ Recheck</b> under its status in the list, or <b>⟳ Recheck this item</b> in its side panel.</li>
<li><b>Several:</b> tick them in the list and press <b>⟳ Recheck</b> in the bar that appears.</li>
<li>Gone → closed as <b>Done</b>, labelled <b>✓ Fixed · rechecked</b>. Still there → stays as it is, labelled <b>⟳ Still there · rechecked</b>. An item someone marked <b>Done</b> that is still there reopens, just like a rescan.</li>
<li>It checks the editor preview, like Rescan, so a fix shows up before you publish. It only judges the items you picked; anything new on those pages appears on the next full Rescan.</li>
<li>Some items can't be rechecked on their own, because the check compares the whole website: duplicate titles or descriptions, fonts, repeated photos, the favicon, broken internal links, and another business's name found on one page and searched for everywhere. Use <b>Rescan</b> for those. False alarms, items written by hand and AI check pending items aren't rechecked either.</li>
<li>AI items use the same AI check as a scan. If the AI is out of credits, they are reported as couldn't check and left as they are.</li>
</ul>
<h3>When new checks are added</h3>
<p>The check list grows over time. A finished audit is <b>never</b> changed behind your back: it keeps exactly the items it was given, and no new item appears until somebody rescans that website. A <b>Complete</b> audit stays Complete.</p>
<ul>
<li>A website scanned before the newest checks shows a <b>blue note at the top of its Audit items</b>: how many checks were added, and <b>See what was added</b> for the full list in plain words.</li>
<li><b>Rescan now</b> runs it. <b>Not now</b> hides the note on that website — for you only, and it comes back the next time checks are added.</li>
<li>Rescanning <b>keeps every item you already have</b>, including everything marked <b>False alarm</b> or <b>On hold</b>, and everything marked <b>Done</b> that the scan no longer finds. The new checks only add new <b>Open</b> items, so a website at 24/24 might become 24/31.</li>
<li>Checks added this way are <b>warnings and notes, never critical</b>, so your critical counts don't move.</li>
<li>To find them all: on <b>Audits</b>, the toolbar button <b>✨ Scanned before the newest checks</b> filters the list to them, and each one is flagged in the <b>Scan</b> column. Filter first, then <b>Rescan all shown</b> if you want the lot done at once.</li>
</ul>
<h3>When a check is corrected</h3>
<p>Sometimes a check was <b>wrong</b>, not just missing — it flagged things that were never a problem. That usually starts with somebody marking an item <b>False alarm</b> and an admin agreeing (<a href="#/help/suggest">how that works</a>); the moment they set it to <b>Audit Adjusted</b>, everything below happens on its own, with no update needed.</p><p> The items it already produced are still sitting on websites, looking exactly like work. Those are not quietly deleted (an item may have your comments, a status, a number somebody quoted in Slack), so they are <b>marked</b> instead.</p>
<ul>
<li>The website shows an <b>orange note</b> at the top of its Audit items: how many items came from the corrected check, what was wrong with it, and <b>Rescan to clear them</b>.</li>
<li>Each affected item carries <b>⚠ This check was corrected — rescan</b> next to its finding, and says the same thing when you open it. <b>Don't work through them.</b></li>
<li>There is no <b>Not now</b> on this one — a wrong item is not optional noise, and hiding it would leave somebody fixing a problem that doesn't exist.</li>
<li>On <b>Audits</b>, the <b>Scan</b> column flags the website with <b>⚠ A check was corrected — rescan</b>.</li>
<li>Items you already marked <b>Done</b>, <b>False alarm</b> or <b>On hold</b> are left alone and not marked — you've already made your decision about them.</li>
<li>Rescanning replaces them with whatever the corrected check finds. If something was a real problem all along, it comes straight back, with its number.</li>
</ul>
<h3>On an update day</h3>
<p>The scan runs <b>in your browser tab</b>, using the checks that tab loaded when you opened it. So a tab left open across an update is still running the <b>old</b> checks, and a rescan from it quietly hands back the old answers — which looks exactly like "the fix didn't work".</p>
<ul>
<li>The app watches for this. When it spots an update it shows an orange note on <b>Audits</b> and on each website: <b>The app has been updated since you opened this tab</b>.</li>
<li>If you start a scan or rescan from a stale tab it <b>stops you</b> and offers <b>Reload and scan</b> — which reloads and then starts the scan you asked for, so nothing is lost.</li>
<li>Reloading takes a second and loses nothing. If in doubt on an update day, reload first.</li>
</ul>`,
  },
  {
    id: 'removed', group: 'Audits', title: 'Removing an audit (and finding it again)', audience: 'all',
    html: `<p>The <b>✕</b> on a row takes that audit <b>off the Audits list</b>. It does <b>not</b> touch the website: the Duda site stays exactly as it is, still published, still listed under <b>Live DR Sites</b>. Only the audit here — its items, comments and activity log — is thrown away.</p>
<ul>
<li>You're asked <b>why</b>, and a reason is required. It takes a second now and saves the "why is this one gone?" argument in six months.</li>
<li>The assignee, the person who added it and whoever marked it Complete are told that you removed it, and why.</li>
<li>It's then listed on <b>Removed from Audits</b> with the business name, the <b>site ID</b>, how far the audit had got, who removed it, when, and the reason.</li>
<li><b>Audit again</b> on that page puts the site ID back in the Add dialog, so a site that comes back after a few months is one click away from a fresh scan.</li>
<li>Admins see everything removed; everyone else sees what they removed, added or was assigned to.</li>
</ul>
<p class="small muted">The audit itself isn't a backup and can't be restored — "Audit again" starts a new scan. The newest 400 removals are kept.</p>`,
  },
  {
    id: 'polish', group: 'Audit items', title: 'Must-fix first, design polish after', audience: 'all',
    html: `<p>Every audit has two lists, so the work that affects the business can be finished first and be <b>seen</b> to be finished.</p>
<ul>
<li><b>Audit items</b>: everything that affects the business and what Google reads: contact details, the business name, broken links and pictures, buttons that go to the wrong place, spelling, SEO titles and descriptions, schema, alt text, forms.</li>
<li><b>🎨 Design polish</b>: <b>inconsistent fonts</b> and <b>photos used more than once</b>. Real, and worth fixing, but they don't change what a visitor or Google learns about the business, so they come after.</li>
</ul>
<h4>On the Audits list</h4>
<ul>
<li><b>Closed</b> counts the must-fix audit items only. When they are all closed it reads <b>✓ Must-fix done</b>, whatever font or photo items are left. Underneath, <b>🎨 Polish 0/122</b> is the design polish, and clicking it opens that tab.</li>
<li>The severity counts (critical, warning, info) are must-fix too; open design polish is its own <b>🎨 polish</b> count.</li>
<li><b>Open critical issues</b> and <b>Must-fix done</b> at the top are filters: click one to list just those websites. The <b>Must-fix</b> menu does the same, with <b>Must-fix still open</b> too.</li>
</ul>
<h4>On a website</h4>
<ul>
<li>The tabs show what is still open: <b>Audit items 3</b>, <b>🎨 Design polish 118</b>. A ✓ means everything on that tab is closed.</li>
<li>An audit item opened by its number (#57) opens on the tab it belongs to, and Previous / Next stay on that tab.</li>
<li>Everything else works the same on both tabs: filters, ticking several items and setting their status at once, comments, Recheck.</li>
<li><b>📏 SEO Lengths</b> is a third list: SEO titles, meta descriptions and alt text that are longer or shorter than ideal. Worth tidying after the audit items. What those words <i>say</i> (spelling, punctuation, spacing, a wrong name or phone, a missing title or description) stays on <b>Audit items</b>. The Audits list counts it like design polish: <b>📏 SEO Lengths 0/12</b> under the Closed column and a <b>📏 length</b> count.</li>
<li>The <b>🎨 Design polish</b> tab opens with what it is and how many font and photo items are left, then the list; the fonts and pictures used on the website are underneath it. The scan details and Business Info are on the Audit items tab.</li>
</ul>`,
  },
  {
    id: 'items', group: 'Audit items', title: 'Reading an audit item', audience: 'all',
    html: `<ul>
<li><b>ID</b> (#12): stays the same across rescans. Type <b>#12</b> in the search box to jump to it, or in a comment to link it.</li>
<li><b>Severity</b>: <b>critical</b> (wrong or harmful: another business's details, wrong phone, broken important link, wrong noindex), <b>warning</b> (should be fixed), <b>info</b> (nice to fix).</li>
<li><b>Category</b>: Contact info, Business name, Social, Links, Images / Alt, Meta / SEO, Schema, Content, Accessibility.</li>
<li><b>Page / path</b>: the page it's on (click to open the preview). "+3 more pages" means the same issue appears on other pages too.</li>
<li><b>Where</b>: Header, Footer, Body, Side panel (hamburger menu), Popup, Head / Meta, and the devices it shows on. A device marked as hidden means the element exists but is hidden on that device.</li>
<li><b>Unique CSS selector</b>: points to the exact element (see "Finding an element").</li>
<li><b>Found / Expected</b>: what the page has vs. what Business Info says.</li>
<li><b>✨ AI notes</b>: some items were flagged by the AI (alt text naming another business, wrong location in text, placeholder text). The note explains why and may suggest better wording with a Copy button.</li>
<li>Click the item (or its ID) to open the side panel with all details, the status buttons, the assignee and the discussion. Use the ↑ ↓ buttons to move between items and <b>Esc</b> to close.</li>
</ul>`,
  },
  {
    id: 'statuses', group: 'Audit items', title: 'Audit item statuses', audience: 'all',
    html: `<p><b>When it was added, and when its status changed:</b> under each item's status in the list are two short lines. The first says when a scan found it: <b>Added Tue, Dec 1, 10:06 PM</b>; <b>Back Wed, Dec 2, 9:40 AM</b> when a rescan found it again after it had been closed (hover for when it was first found); or <b>Added by Fri, Nov 20</b> for an older item that was already there in the oldest scan the audit still keeps (it may be older). The second says when its status last changed and who changed it: <b>Changed Wed, Dec 2, 9:15 PM · Reymark</b>, or "fixed on rescan", "check corrected" and the like when the app closed it after a rescan. An item nobody has touched shows only the first line. Hover either for the full date. Changing only the assignee does not move it. The item's side panel shows when it was added too.</p>
<p><b>Status changed / Added or back</b> and <b>Changed: today / yesterday / last 7 days / Custom dates…</b> (next to the search box): pick which date to look at, then the period. <b>Status changed</b> shows only the items whose status changed in that period, by your own clock; with <b>Done</b> in the status filter it is what was closed today. <b>Added or back</b> shows what a scan found, or found again, in that period: everything new from today's scan. <b>Custom dates…</b> opens two date boxes (From, to), starting at today; both days are included. <b>Sort: last status change first</b> puts the most recent changes on top; <b>Sort: newest added first</b> puts the newest finds (and items that came back) on top. Every change is also in the audit's <b>Activity log</b>.</p>
<table class="help-table"><tbody>
<tr><td><b>Open</b></td><td>Needs fixing. The default.</td></tr>
<tr><td><b>For clarification</b></td><td>"I have a question before I can fix this." Picking it <b>asks you what the question is</b> and who can answer — see below.</td></tr>
<tr><td><b>Done</b></td><td>Fixed in the Duda editor. Confirm later with <b>Verify on live site</b>.</td></tr>
<tr><td><b>On hold</b></td><td>"We know what to do, but it can't be done yet." Waiting on someone outside the team. Leaves the default list.</td></tr>
<tr><td><b>False alarm</b></td><td>Not actually a problem. You're asked why — that reason becomes a comment on the item and a <a href="#/help/suggest">report against the check</a> you can follow. You can also approve the value so it's never flagged again.</td></tr>
</tbody></table>
<p class="small muted">Rule of thumb: someone <i>inside</i> the team can answer → For clarification. Waiting on someone <i>outside</i> → On hold. Only Done and False alarm count as cleared.</p>
<h3>Changing several items at once</h3>
<ul>
<li>Tick the box at the start of each row (or the box in the header for every item shown). A bar appears with <b>Set status…</b>, <b>Assign to…</b> and <b>⟳ Recheck</b>.</li>
<li><b>False alarm</b> asks for the reason once, and that reason goes on every selected item. <b>For clarification</b> asks its question once, posted on the first item.</li>
<li>Only rows you can see are selected: changing a filter drops any ticked row it hides.</li>
</ul>
<h3>Asking for clarification</h3>
<p>An item parked on "For clarification" without saying what the question is leaves the work stuck quietly, so picking that status asks for the question up front.</p>
<ul>
<li>Type the question. It's <b>posted as a comment on the item</b>, so the answer has somewhere to land and the whole exchange stays with the finding.</li>
<li>Type <b>@</b> to tag a member, or <b>@Admins</b> to reach every admin at once. Everyone tagged gets it on the <b>bell</b>, on their <b>desktop</b> and in <b>Slack</b>.</li>
<li><b>@Admins</b> is worked out when you send it, so it always means whoever is an admin today — not whoever was one when you typed it.</li>
<li>You can attach a screenshot, same as any comment.</li>
</ul>
<h3>Finding what's waiting</h3>
<ul>
<li>On <b>Audits</b>, a website with a question outstanding shows <b>❓ N waiting on an answer</b> under its name.</li>
<li>The <b>For clarification</b> tile at the top is a filter — click it to see only those websites, click again to clear.</li>
<li>Inside a website, the <b>For clarification</b> chip does the same for the item list.</li>
</ul>`,
  },
  {
    id: 'find', group: 'Audit items', title: 'Finding an element (Show on page, preview, editor)', audience: 'all',
    html: `<ul>
<li><b>👁 Show on page</b>: opens a snapshot of the page inside the app with the element outlined in red. Hidden elements are revealed (side panels are opened, hidden or animated elements are shown) and a note explains where it lives. Along the top: <b>Draft preview ↗</b> (the editor's current version of the page, which is what scans read), <b>Published page ↗</b> (the same page on the live website, as visitors see it) and <b>Editor ↗</b> (the page in the Duda editor). When the element is hidden on the page, it says so: <b>visitors don't see it</b>, it is only in the page's code, and it may not be in the editor at all.</li>
<li><b>Hidden text still counts.</b> Scans read the page as the server first sends it, which is also what Google, Ahrefs and Semrush read, so text hidden from visitors is audited like any other. Each page with a flagged piece of text is also drawn the way a browser draws it, and anything the page's own styles hide is labelled <b>👁 Hidden on the page</b>: visitors don't see it, search engines and SEO tools do. Find it in the editor (hidden blocks, the element's settings or custom code) and fix or remove it.</li>
<li><b>Hidden web-designer credits and links.</b> A credit such as "Website by …" or "Designed by …" naming anyone other than our own agencies is reported, and one hidden from visitors is <b>critical</b>: somebody's advertising on the client's website that only search engines see. A link to another website hidden from visitors is reported too. An <b>H1 heading that exists but is hidden</b> on a device is said plainly ("the H1 is hidden on Desktop") instead of "no H1".</li>
<li><b>The one exception</b>: Duda's newer widgets are sent with a hidden blank template inside them (the accordion's "Title or Question", which it copies when somebody clicks Add Item). Duda's scripts replace it as the page loads, it is not in the editor, and it is not content, so wording checks leave it out. Compare <b>View Page Source</b> (Ctrl+U, the page as first sent) with <b>Inspect</b> (the page after its scripts ran) to see the difference</li>
<li><b>Copy</b>: copies the CSS selector.</li>
<li><b>▶ Show on preview</b>: opens the Duda preview of that page on the item's device. When the item has visible text, the browser scrolls to it and highlights it.</li>
<li><b>🌐 Show on live</b>: opens that page on the published website, as visitors see it (only when the website is published), in its own tab. <b>⌖ DSA Highlight</b> outlines the element there too. A fix made in the editor shows there only after it is published.</li>
<li><b>How long a scan takes</b>: a ⏱ timer under the progress bar counts from the moment the scan starts; afterwards the scan summary shows "⏱ took …", and <b>📊 Audit Report → Scan history</b> has a <b>Took</b> column for every scan (also in each scan's report and its download). Older scans have no time on record.</li>
<li><b>⚡ Apply check updates</b> (the note at the top of an audit scanned before the newest checks): runs only the checks that changed since its scan. A <i>corrected</i> check re-reads only the pages its items are on (an item it no longer raises closes as "check corrected"); a <i>new</i> check reads every page but runs only itself; the file checks read only robots.txt, sitemap.xml and llms.txt. The AI, contrast pictures and link checks run only when the change needs them, no Duda backup is made, and statuses, numbers and comments all stay. Open <b>What ⚡ Apply check updates will do</b> to see which items and how many pages first. Updates from before this existed can only be applied with a full rescan.</li>
<li><b>🛠 Technical SEO</b>: what search engines and AI assistants read. Structured data on every page (valid JSON, @type and @context, Google's required and recommended properties for a local business, a more exact type than "LocalBusiness" for an auto shop, review ratings, the website address in it, FAQ blocks), robots.txt (missing, blocking search engines or AI assistants, no Sitemap line), sitemap.xml (missing, empty, other websites' addresses) and llms.txt (missing, format, business name, a phone or email not in Business Info). The files are read on the published website. Duda makes all three on every publish; a custom file replaces them under Indexing & Crawling → URL Redirect. Wrong details inside the schema (name, phone, email, address) stay on Audit items. Duda rebuilds these files on every publish, so an llms.txt item quotes the line it found and the day it was read; <b>↻ Read the files again</b> (on the Technical SEO tab) reads only the three files and updates their items.</li>
<li><b>📇 NAP</b>: the business's name, address, phone, email and website everywhere it appears, side by side: Business Info (the fact), the website (✓ or the items that differ), the home page's schema, llms.txt, and Google, Facebook, Yelp and the other profiles (<b>Check Google & profiles</b>). Below it, what a consistent NAP needs.</li>
<li><b>Automation emails</b>: an address in Business Info that exists for a system (…@robot.zapier.com, form parsers, no-reply) is kept apart: never expected on the website, and critical wherever it is shown (page, email link, schema, llms.txt).</li>
<li><b>The list of audit items</b>: each item shows its title, <b>Found</b> (what is on the website, in red) and <b>Expected</b> (what it should be, in green). The <b>Where</b> column has the page, the part of the page (and the devices, when it is not on all of them) and the Preview / Live pills. The quick buttons under each item: <b>👁 Page</b> (highlight it), <b>▶ Preview</b>, <b>🌐 Live</b>, <b>✎ Editor</b>, <b>⧉ Copy selector</b>, <b>⟳ Recheck</b>; things in the page's head (title, favicon, tags) have no spot on the page, so they only get Recheck. <b>📸 Proof</b> opens the picture. Click anywhere else on the item to open its panel, with the full selector and everything else.</li>
<li><b>Preview / Live pills</b> (under WHERE, in the list and on the item): after every scan of a published website, the app reads the same pages on the live website too. <b>✗ Preview ✗ Live</b> = the problem is in the editor and visitors see it; <b>✗ Preview ✓ Live</b> = only in the editor (not published yet, or fixed on live another way); <b>✓ Preview ✗ Live</b> = fixed in the editor, publish it; a dashed <b>? Live</b> = could not be compared (a check that needs a person, an item written by hand, or the live page did not load); <b>– Live</b> = the website is not published. Both pills always show. <b>? Live · check</b> means that page was not compared yet: click it to read just that page on the live website (a rescan or ⟳ Recheck this item does it too). Any <b>Live</b> pill can be clicked to check again. <b>Auto audit items</b> (read from the published page's text) use the scan's element for the same thing on that page when there is one (and say which item), otherwise they open the page at their words. An item the live read does not raise the same way (the AI checks, proofreading) is looked for by its words on the live page.</li>
<li><b>Finding the spot without an id:</b> Show on preview / Show on live also send the item's words. The browser scrolls to and highlights those words by itself, and <b>⌖ DSA Highlight</b> uses them when the element has no unique selector on that page. Drag the bookmark to your bookmarks bar again (Help → highlighter) to get this.</li>
<li><b>✎ Show in editor</b>: opens that page in the Duda editor and copies the selector for you. Each website has one editor tab: on the next item it loads in the same tab instead of opening another (<b>▶ Show on preview</b> does the same with its own preview tab). Closed it? The next click opens a new one.</li>
<li><b>⌖ DSA Highlight</b> (one-time setup, click <b>?</b> next to the links): a bookmark you drag to your bookmarks bar. On the preview or in the editor, click it to scroll to the element and flash a red outline. In the editor it reads the copied selector (allow clipboard access the first time) or lets you paste it. If it says "hidden on this view", switch to the item's device or open the side panel and click it again.</li>
<li><b>⌖ Console snippet</b> (in the item panel): copies a small snippet you can paste in the browser console on the preview to outline the element.</li>
</ul>
<p>Editor and preview links follow your <b>White-label / Duda</b> setting in your account.</p>`,
  },
  {
    id: 'comments', group: 'Collaboration', title: 'Comments, mentions and assignments', audience: 'all',
    html: `<ul>
<li>Every item has its own <b>discussion</b>, and every website has a <b>Comments</b> tab for general talk.</li>
<li>Type <b>@</b> to tag a teammate (they're notified), and <b>#12</b> to link an item.</li>
<li>Paste screenshots with <b>Cmd/Ctrl+V</b> or click <b>Image</b>. Images are resized automatically.</li>
<li>Click <b>Reply</b> to quote someone. <b>Cmd/Ctrl+Enter</b> sends.</li>
<li>Each website has an assignee (the "site default"). Each item can be assigned to someone else; they're notified.</li>
<li><b>Team notes.</b> A conversation nobody on the client side has ever commented in is a note the team left itself — "2 new location pages added by SEO" — and Duda leaves those unresolved forever, because nobody resolves their own notes. They are tagged <b>team note</b> in grey rather than an amber <b>unresolved</b>, they are kept out of <b>New to you</b> and <b>Unresolved</b>, and they have a <b>Team notes</b> chip of their own so nothing is hidden. The moment a client comments in one it becomes an ordinary conversation again. A thread longer than ten comments is never called a note, because the app can't see far enough back to be sure.</li>
<li>On <b>Duda comments</b> and <b>Live DR Sites</b>, unread comments are shown as two capsules — an amber <b>2 client</b> and a grey <b>1 team</b> — because the two mean different things: a client comment you haven't read is somebody waiting on you, one of ours is a colleague keeping you posted. A side with nothing in it shows no capsule. Conversations that arrived before this was switched on still show a plain <b>new</b> count until their next comment.</li>
<li><b>Every count on an Audits row is a way in.</b> Click <b>24 warning</b> and the website opens showing exactly those twenty-four — same for critical, outdated, info, for clarification and on hold. The numbers are worked out the same way the audit list filters, so the count and the list always agree.</li>
<li>The <b>💬 count</b> on the Audits list is every comment on that website, including the ones left on individual audit items. <b>Click it</b> and it opens the discussion with those included, on the newest one — and flashes the control that did it, so you can get there yourself next time.</li>
<li>From the discussion, <b>Show the discussed audit items</b> filters the audit list to just the items somebody has commented on. The same filter is the <b>💬 Discussed</b> chip beside Critical / Warning / Info.</li>
<li>Whenever the audit list is filtered it says so above the table — <b>Showing 2 of 38 · filtered by …</b> — with a <b>Clear filters</b> link, so a short list is never a mystery.</li>
<li>Each website's <b>Activity log</b> records scans, rescans, status changes, comments, live checks and False alarm triage (who set a report to what, and their note) with date, time and who did it.</li>
</ul>`,
  },
  {
    id: 'roles', group: 'Collaboration', title: 'Roles and what each one allows', audience: 'all',
    html: `<p>A role is two things: a <b>name</b> and a <b>list of what it allows</b>. The app ships with two \u2014 <b>Admin</b> and <b>Member</b> \u2014 and you can rename them and add as many more as your team needs.</p>
<p><b>Members \u2192 \ud83e\udde9 Roles</b> (needs <i>Create and change roles</i>).</p>
<h3>Renaming and adding</h3>
<ul>
<li><b>Rename anything.</b> If your "Members" are really developers, call the role <b>Dev</b>. Nobody has to be moved \u2014 it is the same role under a better name.</li>
<li><b>Add what you need</b> \u2014 QA, Project Manager, Content, whoever. Give the role a name, tick what it allows, save.</li>
<li><b>Admin always allows everything</b> and cannot have permissions taken off it. You can rename it, but not weaken it \u2014 an app nobody can get back into is not a state worth being able to reach. The app also refuses to remove the last Admin.</li>
<li>Admin and Member are built in: they can be renamed and (except Admin) changed, but not removed. Roles you create can be removed.</li>
</ul>
<h3>Removing a role people already have</h3>
<p>Say five people are Project Managers and you remove that role. Nobody is left without a role, and nobody is quietly promoted \u2014 so the app <b>refuses until you say what those people become instead</b>. It tells you how many there are and names them, you pick the replacement role, and they are moved in the same step. Everything they have done is untouched; only what they are allowed to do changes.</p>
<h3>Seeing only your own websites</h3>
<p><b>See every website</b> is a permission like any other. Without it, somebody's Audits list holds only the websites they have been <b>assigned or added themselves</b> \u2014 and a website <b>stays on their list after it moves on</b>. A dev who had it, then handed it to QA, then to the project manager, still sees it: the app remembers everybody a website has passed through, not just whoever holds it now. Opening one that was never theirs, even by typing the address, comes back as not found \u2014 the list is narrowed on the server, not in the page.</p>
<h3>Live DR Sites</h3>
<p>The whole page is a permission, and so is each thing on it, so a role can be given the list without the buttons:</p>
<ul>
<li><b>See Live DR Sites</b> \u2014 without it the page is not in the menu and the address is refused.</li>
<li><b>Pull the list from Duda</b> and <b>Check domains</b> \u2014 the two buttons at the top right.</li>
<li><b>See the audit column and start audits from there</b> \u2014 the Audit column and the "Audit this website" button. Usually QA rather than everybody.</li>
</ul>
<h3>One person, one exception</h3>
<p>Sometimes one person needs something their role doesn't have. <b>Members \u2192 Access</b> (beside their name) opens the same permission grid for that person alone. Tick something the role doesn't have, or untick something it does, and they are badged <b>Custom access</b> in the list.</p>
<p>Only the <b>difference</b> is stored, never a copy of the role. So when the role changes later, everybody on it moves with it and only the deliberate exceptions stay behind \u2014 and when an admin reviews it, the additions are highlighted green and the removals red, because those are exactly what was stored. <b>Put back to plain \u2039role\u203a</b> clears them.</p>
<h3>Changing somebody's access while they are working</h3>
<p>It takes effect <b>there and then</b>. Their page notices on its next request to the server (or within a couple of minutes if they are sitting completely idle), tells them their access has changed, and redraws itself. If they were on a website they can no longer see, they are taken back to the list with an explanation rather than dropped on an error. Nothing they have typed is lost.</p>
<p>Before it saves, the app checks whether that person is <b>in the middle of something</b> \u2014 "Serena is working on Spotless Detailing right now (item #14). Change their role anyway?" \u2014 so nobody has the floor pulled out from under them without the person doing it knowing.</p>
<h3>Looking through somebody else's eyes</h3>
<p><b>Roles \u2192 \ud83d\udc41 View as</b> on any role, or <b>Members \u2192 Access \u2192 \ud83d\udc41 View as \u2039name\u203a</b> for one person including their exceptions. A dark band sits across the top until you leave.</p>
<p>It is not a mock-up: <b>the server applies it too</b>, so while you are previewing you are refused exactly what they would be refused, admin or not. That is what makes it worth trusting. You are still yourself \u2014 anything you do is recorded under your own name.</p>
<h3>A note on two permissions</h3>
<ul>
<li><b>Create and change roles</b> is the keys to the building: anyone who has it can grant themselves everything else. Give it out as carefully as Admin.</li>
<li><b>See enquirers' contact details</b> is worth thinking about separately. Without it, somebody still sees that an enquiry arrived, which page it came from and which source \u2014 enough to do QA on a form \u2014 but not the customer's name, email or phone. The details are removed before they leave the server, not hidden in the page.</li>
</ul>
<h3>Where permissions apply</h3>
<p>Both places, always. The app leaves out buttons and tabs a role cannot use, and <b>every request is checked again on the server</b>. The screen is a convenience; the server is the rule.</p>
<p>A change takes effect the next time that person loads the app.</p>`,
  },
  {
    id: 'analysis', group: 'Collaboration', title: 'Lead analysis', audience: 'all',
    html: `<p><b>Lead analysis</b> in the menu reads the form enquiries of every website together, to catch what one website on its own cannot show:</p>
<ul>
<li><b>📭 Forms gone quiet</b>: websites that usually get enquiries and suddenly get none — usually a broken form, a broken website or a domain problem. Admins get a daily alert (Notifications → <b>Forms gone quiet</b>).</li>
<li><b>📊 Across all websites</b>: which websites get plenty of enquiries, which get none, and the busiest ones.</li>
<li><b>🗑 Junk and blasts</b>: the same spam sent to many clients. This one needs the analysis database; the other two work from the app's own numbers.</li>
</ul>
<h3>Junk and real enquiries</h3>
<p>Every enquiry is sorted as it arrives, in three steps, and most never reach the third:</p>
<ul>
<li><b>What the team has taught it</b> \u2014 a phrase, a sender or a message somebody has already ruled on.</li>
<li><b>Rules</b> \u2014 this kind of pitch is formulaic: "I came across your website", "first page of Google", "link building", a URL in a message that asks for nothing. Against that, the words a real customer uses: quote, price, book, my car, tint, ceramic, this week.</li>
<li><b>The AI</b>, only for what the rules could not settle \u2014 and one answer covers every copy of the same message, wherever else it landed.</li>
</ul>
<p>Nothing is ever deleted. A false negative wastes somebody a minute; a false positive loses a job the shop never hears about, so everything leans towards calling an enquiry real. <b>Mark as junk</b> or <b>Mark as real</b> on any enquiry overrules it, with your name against the decision, and you can teach it the phrase or the sender at the same time.</p>
<p>One deliberate limit: the same message arriving on several websites is strong evidence of a blast \u2014 but it never convicts an enquiry that is plainly asking for work. Two customers can phrase a request identically; a blast cannot ask for a quote on its own car.</p>
<h3>Forms gone quiet</h3>
<p>Each website is compared with <b>its own rhythm</b>: the usual gap between enquiries is a year divided by the year's count, and a website is listed when it has gone <b>three of those gaps, and at least three weeks</b>, with none. A shop that gets ten a month and has had none for three weeks is listed; one that gets one a month is not. Only published websites with six or more enquiries in the year are judged. Each row says how long, the usual rate, roughly how many enquiries it would have had by now, and what to check: a domain problem, or <b>no contact form found on the live website</b> (from the auto audit). <b>Open</b> goes to its Form submissions.</p>
<p>A form that quietly breaks \u2014 the recipient changed, a redesign dropped the widget \u2014 looks exactly like a slow month, and nobody notices for weeks. This page lists websites that <b>used to get enquiries and have stopped</b>, with how long and how busy they usually are.</p>
<p>It counts <b>real</b> enquiries only. On a website where a third of submissions are junk, a raw count hides the thing worth knowing: the spam carries on while the customers stop.</p>
<h3>Across all websites</h3>
<p>What the busy websites do differently: which kinds of page produce enquiries, where they come from, what day and hour people get in touch. Counts only, <b>nobody named</b>, and a row needs <b>at least three websites</b> behind it before it is shown \u2014 otherwise it is one shop's story dressed up as a pattern.</p>
<p>No single client can see this. It is the one thing that comes from holding hundreds of websites rather than one.</p>
<h3>Junk and blasts</h3>
<p>The same message sent to more than one client. Any one shop sees an odd email; across the whole list it is plainly a blast.</p>
<h4>Status: where the enquiries are</h4>
<p>The top of Lead analysis always shows three things:</p>
<ul><li><b>Stored in the app</b>: every form submission, kept in the app's main storage with the audits and comments. Each website's Form submissions and Contacts read from here, so nothing depends on the analysis database.</li>
<li><b>Past submissions fetched from Duda</b>: the one-off fetch of each website's last 12 months, as a percentage of websites done. It runs a few websites at a time while someone has the app open, and finishes by itself.</li>
<li><b>Analysis database</b>: a separate database that the three tabs here need. Until it is connected they stay empty; once connected, <b>⇪ Bring enquiries in</b> copies everything across and the percentage shows how much it holds.</li></ul>`,
  },
  {
    id: 'profiles', group: 'Collaboration', title: 'Profiles, form submissions and client access', audience: 'all',
    html: `<p>Every website has <b>one Profile</b>, and it looks the same whichever way you arrive: the <b>Profile</b> tab of an audit, or <b>Profile</b> on Live DR Sites (an audited website opens its audit's Profile tab; one not audited yet opens the same layout).</p>
<p>The profile is split into <b>tabs</b>, so you see one thing at a time instead of one very long page: <b>🏠 Overview</b> · <b>🔎 Auto audit</b> · <b>🌐 Online presence</b> · <b>🩺 Site health</b> · <b>📊 Analytics</b> · <b>👥 Contacts</b> · <b>✉️ Form submissions</b>. The tab bar stays at the top while you scroll (on a phone, swipe it sideways), a small count on a tab says there is something to look at (red when something is super critical), and the address follows the tab, so a reload or a shared link opens the same one. <b>open →</b> on an Overview card goes to its tab.</p>
<h3>🏠 Overview</h3>
<ul>
<li><b>Picture</b>: a small picture of the website's home page, taken the first time somebody opens the profile, and again after the website is published or once a week. Click it to open the preview.</li>
<li><b>Name, domain, site ID</b> (with <b>Copy</b>), launch date, last publish and labels; <b>Client contact</b>; <b>View as client</b>, <b>Audit this website</b> (when not audited yet) and <b>Open editor</b>.</li>
<li><b>Domain health</b>: working or not, when the domain registration must be renewed (red within 7 days), the certificate as information only, speed, when it was last checked, and <b>Check now</b>.</li>
<li><b>Website checks</b>: <b>Auto audit</b>, <b>Online presence</b>, <b>Domain health</b> and <b>Site health</b> at a glance. <b>Work and activity</b>: <b>Visits</b>, <b>Form submissions</b>, <b>Audit</b>, <b>Comments</b> and <b>Client tickets</b>, each a link into what explains it.</li>
</ul>
<h3>The other tabs</h3>
<ul>
<li><b>👥 Contacts</b>: everyone who filled in a form, one line per person, made automatically from every submission (the same person is recognised by email or phone, and junk is left out). Click a contact for their latest message; search; <b>Export CSV</b>. Needs <b>See enquirers' contact details</b>. Clients get the same list on their own page under <b>Contacts</b>.</li>
<li><b>📊 Analytics</b>, <b>🩺 Site health</b>, <b>🔎 Auto audit</b> and <b>🌐 Online presence</b>, each on its own tab, and the website's <b>✉️ Form submissions</b> list (old links to the audit's Form submissions open this tab).</li>
<li>On the client page, <b>Comments</b> shows the client's own conversations in the Duda editor and the team's replies (signed "Your team"). The team's own Comments tab and notes the team left itself are never shown to clients.</li>
<li><b>👁 View as client</b> (on every profile and on the audit page, for anyone whose role includes <b>Profile: View as client</b>; admins always have it) shows the website's client page exactly as the client sees it, for any website, on Audits or not.</li>
</ul>
<h3>🩺 Site health</h3>
<ul>
<li>Google's <b>Lighthouse</b> (the same check as PageSpeed Insights) run on the <b>live</b> website, on <b>📱 Mobile</b> and <b>🖥 Desktop</b>: <b>Performance</b>, <b>Accessibility</b>, <b>Best practices</b> and <b>SEO</b> out of 100, each with a word (Good 90+, Needs work 50–89, Poor below 50) and the change since the last check.</li>
<li><b>Page speed</b>: how long until something shows, the main content shows, the page stops being frozen, and how much it jumps around; plus what real Chrome visitors experienced over the last 28 days, when Google has enough of them.</li>
<li><b>Fix first</b>: the biggest time savings. <b>Checks that failed</b>: accessibility, best-practice and SEO checks that did not pass. <b>Performance over the last checks</b> once there are a few.</li>
<li>Checked on its own the first time the profile is opened and then once a week when somebody opens it; <b>↻ Check now</b> any time (about a minute). Only published websites can be checked. Scores move a few points between runs even when nothing changed.</li>
</ul>
<p>Nothing was created to make this work: an audited website's Profile is its audit record, and a website not audited yet is assembled from the Duda list, so every website already has one.</p>
<h3>Form submissions</h3>
<ul>
<li>New submissions arrive on their own once Duda's connection is switched on \u2014 the same connection that brings client comments in.</li>
<li><b>Live DR Sites \u2192 \u2709\ufe0f Get form submissions</b> fetches them for <b>every website currently listed</b>, so the filters above the table decide the scope: search for a label, or pick "Not audited yet", and only those are fetched. It asks how many months back, then works through them a few at a time with a running count, and <b>Stop</b> ends it cleanly \u2014 whatever has been fetched is kept.</li>
<li>The <b>Enquiries</b> column on that page shows how many are stored for each website and when the last one arrived. Click the number to open that website's submissions. A website that is not in Audits yet has no profile to open, so it offers to add it first \u2014 no scan is started, and the enquiries are already there waiting.</li>
<li><b>Import history from Duda</b> (admins) brings in what Duda already holds for that website, a month at a time, up to a year. Running it twice is safe, and it <b>repairs as well as adds</b>: Duda keeps the original of every submission, so anything the app once read wrongly is read again and rewritten. Your own <b>junk</b> and <b>real</b> rulings are the one thing it never touches.</li>
<li><b>Every live website has a profile</b>, audited or not — the <b>Profile</b> button on any Live DR Sites row opens it. A website that has never been audited has no record and does not need one: its profile is built from the website list and its own enquiries. Nothing is created until somebody presses <b>Audit this website</b>.</li>
<li><b>Form submissions arrive on their own.</b> Duda tells the app the moment any website in the account receives one, so nothing is polled and nothing needs scheduling. The <b>Enquiries</b> column on Live DR Sites says <b>none yet</b> for a website that genuinely has none and <b>waiting…</b> for one whose history is still being fetched.</li>
<li><b>History catches itself up.</b> Every published website is queued once for its past year, and the queue empties a few websites at a time while somebody has the app open — the note above the list says how many are left. A website joins the queue when it is published, when it is sent for audit, and when it first appears in the website list, so a customer being onboarded already has their data.</li>
<li><b>"Page not recorded".</b> Duda's form history does not say which page a form was on — only enquiries that arrive live do. Those older ones are counted in their own bucket at the bottom of <b>By page</b> rather than being credited to the homepage, and every enquiry from now on records its page.</li>
<li><b>The same enquiry is only ever stored once.</b> Duda's history gives a submission no id of its own, so the app recognises one by what the customer wrote and when. The live copy and the imported copy of the same enquiry become one — keeping the page the live one knew — and importing the same history twice adds nothing. Somebody asking again days later is still two enquiries.</li>
<li><b>If a submission reads as "[object Object]"</b>, it was stored before the app understood that form's shape. What the customer wrote is safe in Duda — only our copy is unreadable, so it is hidden rather than shown, a banner appears above the list, and <b>Import history from Duda</b> puts it right.</li>
<li>They are grouped three ways, because they answer different questions: <b>by page</b> (which pages produce work), <b>by form</b> (one page can host more than one), and <b>by source</b> (which marketing actually produces enquiries, from the UTM tags on the link the visitor arrived by).</li>
<li>Duda keeps its own copy of every submission, so nothing here is the only copy \u2014 an import can always be run again.</li>
</ul>
<h3>Client access</h3>
<p>A client can be given their own sign-in that shows them their website and nothing else. On the Profile, use <b>Manage client access</b> (admins only): add a person by name and email, and they get an email saying their dashboard is ready. They set their own password with <b>Forgot password</b> \u2014 we never set one for them.</p>
<p>A client account is <b>not</b> a team member. They never appear in Members, in @mentions or as an assignee, and the team's pages refuse their account outright rather than hiding things from it.</p>
<p><b>One person, several websites:</b> a client's account lists the websites they may see. Give one person two websites and a <b>Website</b> picker appears at the top of their menu; each website has its own pages. Nothing else needs setting up.</p>
<h3>What a client sees</h3>
<p>Their own portal, laid out like the team's app: a menu on the left with line icons (on a phone, a bar along the bottom with <b>Home, Analytics, Enquiries, Requests</b> and <b>More</b>).</p>
<ul>
<li><b>Overview</b> \u2014 a picture of their website's home page, whether it is <b>live and working</b>, when it was last published and launched, when the <b>domain renews</b> (with a reminder under 60 days), and four tiles: visits in the last 30 days, enquiries in the last 30 days, speed on mobile and open requests. Buttons to visit the website, edit it, or send a request.</li>
<li><b>Analytics</b> \u2014 visits, visitors, page views and what visitors did (form sent, tapped to call…), per day and per month, devices, browsers and countries, for 30 days, 90 days or 12 months. If the website has <b>Google Analytics</b> connected they also get <b>Pages &amp; sources</b> (most visited pages, organic vs ads); with <b>Search Console</b>, <b>Google search</b> (the searches that found them and their <b>average position</b>, i.e. their ranking).</li>
<li><b>Website health</b> \u2014 their <b>domain</b> (does it open the website, registration renewal date and registrar, secure connection, response time, last checked), their <b>DNS records</b> in plain words (where the website and email live, who manages the DNS) with a warning not to change them without the team, <b>outages</b> in the last 12 months, and Google's <b>speed and quality</b> scores on a phone and a computer. Speed is checked automatically once a week when they open the page (needs the app's PageSpeed key); they cannot run it more often.</li>
<li><b>Enquiries</b> \u2014 a <b>Summary</b> (charts by month, page, source and day), every <b>Form submission</b> (filterable), and <b>People</b> (their contacts, with likely spam set aside).</li>
<li><b>Requests</b> \u2014 their questions and change requests (this used to be called Tickets).</li>
<li><b>Comments</b> \u2014 the conversation about their website in the editor.</li>
<li><b>Edit website</b> \u2014 opens their website's editor, signed in as them, without a Duda password. The link is made at the moment they click it and lasts about two minutes.</li>
<li><b>Account</b> \u2014 their name, email (read-only: ask us to change it), company, and phone number; <b>change password</b>; switch emails about their requests on or off; light / dark and colour; their own recent sign-ins; and <b>Sign out</b>.</li>
</ul>
<p>They never see audit items, severities, false alarm reports, who marked what, anything the team writes to itself, who connected their analytics, our Google account, or any other company's website.</p>
<h3>Checking it yourself \u2014 View as client</h3>
<p>On a Profile, <b>\ud83d\udc41 View as client</b> opens the real client view for that website, with a dark band across the top so nobody mistakes it for the team's pages. It is not a mock-up: it asks the server for exactly what a client would be given, so if something internal ever did leak, this is where you would see it. <b>Back to the team view</b> returns.</p>
<p>It is worth a glance after any change that touches a website's page \u2014 it takes five seconds and it is the only way to be sure.</p>
<h4>Spam in Contacts</h4>
<p>Contacts are split into <b>People</b> and <b>🚫 Likely spam</b>. A contact is likely spam when its messages read as a sales pitch (SEO, backlinks, marketing agencies, "I noticed your website…"), carry a link and ask for nothing a customer would, or when the name is a web address, an email or random letters. Click one to see <b>why</b>. Nothing is deleted: click <b>Not spam, a real person</b> to move it back (or <b>Mark as spam</b> on anyone else). The choice is kept for that website, and clients can do the same on their own page. <b>Export CSV</b> exports the list you are looking at, so People exports without the spam.</p>`,
  },
  {
    id: 'analytics', group: 'Collaboration', title: 'Website analytics', audience: 'all',
    html: `<p>Every website's <b>Profile</b> has an <b>📊 Analytics</b> tab (and a <b>Visits</b> card on its Overview). Pick <b>30 days</b>, <b>90 days</b> or <b>12 months</b>.</p>
<h3>Duda (always on)</h3>
<ul>
<li><b>Visits</b>, <b>Unique visitors</b> and <b>Page views</b>, each with the change against the period before (▲ / ▼).</li>
<li>What visitors did: <b>Form submits</b>, <b>Click to call</b>, <b>Click to email</b>, <b>Click to map</b>. (The <b>Form submissions</b> card above counts the enquiries this app has stored; Duda's own count can differ slightly.)</li>
<li><b>Daily visits</b> (weekly for 12 months), <b>Visits, last 12 months</b>, <b>Operating systems</b>, <b>Browsers</b> and <b>Countries</b>. Hover a chart for the numbers. If Duda sends the totals but no breakdown for a range, the chart says so instead of drawing a flat line.</li>
<li>No setup: every website has it. Numbers are kept for 6 hours; <b>Refresh now</b> fetches them again.</li>
</ul>
<h3>Custom analytics (added per website)</h3>
<p><b>＋ Add custom analytics</b> (needs <b>Connect custom analytics</b> in your role) adds more sources to one website. Each gets its own tab:</p>
<ul>
<li><b>Google Analytics 4</b>: sessions, users, page views, engagement rate, daily sessions, top pages, and where visitors came from. Enter the GA4 <b>property ID</b> (numbers only, from Admin → Property settings).</li>
<li><b>Google Search Console</b>: search clicks, impressions, click rate, average position and the top search queries. Enter the property as Search Console shows it (<code>sc-domain:example.com</code> or the full https:// address). It runs about three days behind.</li>
</ul>
<p>Before connecting, give the Google account shown on that screen <b>Viewer</b> access in Google Analytics (Admin → Property access management) or Search Console (Settings → Users and permissions). The app tries it before saving, so a wrong ID or missing access is said straight away. More providers can be added to the same list later.</p>
<p>Clients never see analytics. <b>See website analytics</b> and <b>Connect custom analytics</b> are separate switches on the Roles screen.</p>
<h4>Which pages, and from Google or from ads?</h4>
<p>Duda's analytics only reports totals, devices (operating system and browser) and countries. It does <b>not</b> say which page was viewed or where a visitor came from. For that, connect the website's <b>Google Analytics</b> (＋ Add custom analytics): its tab shows <b>Top pages</b> and <b>Where visitors came from</b>, with the share that was <b>Organic</b> (Google search, social), <b>Ads</b> (paid search, display) and the rest (direct, referral, email). <b>Search Console</b> adds the searches that found the website and the <b>pages people reach from Google search</b>.</p>
<h4>Daily visits</h4>
<p><b>Daily visits</b> is the number of visits each day over the range you picked (30 days, 90 days, or weekly for 12 months), with unique visitors as a second line. <b>Visits, last 12 months</b> is the same month by month.</p>
<h4>Site health needs a key</h4>
<p>Site health asks Google's Lighthouse (PageSpeed Insights) to test the live website. Google only runs these reliably for apps with their own free key; without one it answers "Google is limiting how many checks can run". The app owner adds it once (the Site health box shows the steps); <b>Settings → Integrations</b> shows whether it is there.</p>`,
  },
  {
    // Owner only: the one-time Google connection.
    id: 'analytics-setup', group: 'More', title: 'Connecting Google for analytics (one time)', audience: 'owner',
    html: `<p>Google Analytics and Search Console are read with <b>one Google service account for the whole app</b>. Set it up once:</p>
<ol>
<li>In Google Cloud, create (or pick) a project, enable the <b>Google Analytics Data API</b> and the <b>Google Search Console API</b>.</li>
<li>Create a <b>service account</b>, add a key (JSON) and download it.</li>
<li>In Vercel → the project → Settings → Environment Variables, add <code>GOOGLE_SERVICE_ACCOUNT</code> with the whole JSON (or the JSON base64-encoded), then redeploy.</li>
<li>Open any website's Profile → Analytics → <b>＋ Add custom analytics</b>: it now shows the service account's email. Give that email Viewer access in each GA4 property / Search Console site you connect.</li>
</ol>`,
  },
  {
    id: 'proof', group: 'Audit items', title: 'Proof pictures: show that an item was really there', audience: 'all',
    html: `<p>When someone says an item was never on the website, a <b>📸 proof picture</b> shows it was: a cropped picture of that part of the page with a red box around the problem, the date and time, the page and the device, and the element's code.</p>
<ul>
<li><b>Taken by itself</b> after every scan for the <b>critical</b> items that don't have one yet (up to 25 per scan), while the problem is still on the page.</li>
<li><b>By hand</b>: <b>📸 Capture proof</b> on any item.</li>
<li><b>When an item is marked False alarm</b>: it is pictured first, so if it turns out to be real the picture is there.</li>
<li>Click the thumbnail for the full picture. <b>The code on the page</b> shows the element as it was. Items in the page's head (SEO title, meta description) keep their code only, as there is nothing on screen to picture.</li>
<li>Downloaded scan reports and comparisons include the pictures of their items.</li>
<li>Pictures are small (a part of the page, about 20–40 KB) and kept for 6 months.</li>
</ul>`,
  },
  {
    id: 'seo-websites', group: 'Live DR Sites', title: 'SEO Websites: audited again after every publish', audience: 'all',
    html: `<p><b>DR Websites → 🔍 SEO Websites</b> lists the published websites with the Duda label <b>SEO Customer</b> (any capitals): the websites the SEO company (seo@8bitcreative.com) works on.</p>
<ul>
<li>Each one is audited again <b>4 hours after its last publish</b> (so several publishes in a row are audited once, when they are done), one website at a time. A website not on Audits yet is added first.</li>
<li><b>Where it runs:</b> scans run in a browser, so a due website is audited by an open tab of someone who may scan websites, with <b>Run the auto audits in this tab</b> ticked (it is on unless you untick it). Only one tab audits a website at a time; a website published overnight is audited when the first person opens the app.</li>
<li><b>Auto audit</b> column: <i>Due now</i>, <i>Due in 2h 10m</i>, <i>✓ Audited</i> (after the latest publish) or <i>Failed</i> (hover for why). <b>Audit now</b> runs it straight away.</li>
<li><b>Pages by the SEO company</b>: read from Duda's activity log (pages created by seo@8bitcreative.com). The same list is attached to the scan in the audit's Audit Report ("🔍 SEO auto audit"), and the scan's <b>📋 View</b> report shows each of those pages with how many audit items it has.</li>
<li>These scans don't ring anyone's bell; open the audit's Audit Report or Audit results to see what was found.</li>
</ul>
<p class="small">The label and the email can be changed by the app owner (SEO_LABEL, SEO_EMAIL, SEO_DELAY_HOURS).</p>`,
  },
  {
    id: 'docs', group: 'Audits', title: 'vs Docs: check a website against its copy documents', audience: 'all',
    html: `<p>The <b>📄 vs Docs</b> tab on an audit checks the website against the Word documents (.docx) it was built from: the full "Website Writing" document, or a one-page one ("PPF Page").</p>
<ul>
<li><b>Copy, section by section</b> (open a page): the document (the source of truth) on the left, the website on the right. A section is a heading and what follows it, up to the next heading (paragraphs, list items, a button; a packages section has one per package). Sections are found by what they say, so a section the designer put somewhere else is still found, marked <b>↕ Moved</b>, with where it is on the website. Inside each section, block by block: <b>✓ Same</b>, <b>≠ Changed</b> (<span style="background:#fbdada;text-decoration:line-through">red</span> words are in the document but not on the website, <span style="background:#d4f2df">green</span> words are on the website but not in the document), <b>⇄ Replaced</b> (something else is in its place, both shown), <b>✗ Missing</b> (with what it should come after), <b>＋ Not in the document</b>. A whole section the website does not have says where it should go. Tick <b>Only differences</b> to hide what matches. The header, footer, menus and forms are left out.</li>
<li><b>Draft and live, in one check:</b> every check reads the draft (Duda's preview) and, once the website is published, the live website too. Each page shows both results side by side (<b>Draft 92% · 7 differences</b>, <b>Live ✗ Not live yet</b>); open it and pick <b>Draft</b> or <b>Live</b> to see that side's comparison. A page on the draft but not live says to publish it; a page that is the same on both says so. A website not published yet is checked on the draft only. The page list comes from Duda at the moment of the check, so pages a designer has just added are found too (marked <b>new page</b>), without a full scan first.</li>
<li><b>Drop the documents</b> on the dashed area at the top of the tab (one or several at once), or click it, or use <b>＋ Add documents</b>: .docx files (up to 3 MB each; from Google Docs, File → Download → Microsoft Word). Each gets its own tab, and <b>⬇ Download the document</b> gives the file back.</li>
<li>The document is read the way the writers write: <b>TITLE / PAGE NAME / META TITLE</b> is the SEO title (even when it says "Page name"), <b>META DESCRIPTION</b>, <b>BUTTON&gt;</b> lines are buttons (a "CALL (xxx) xxx-xxxx" button is a phone button), <b>DEVELOPER&gt;&gt;&gt;</b> and <b>INSERT&gt;&gt;&gt;</b> lines are notes, "Website Pages To Include" is the list of pages, and the table at the top is the client's details. The AI then names each page the way the website would.</li>
<li><b>🔎 Check the website against this document</b>: each document page is found on the website, first by its SEO title or an address in the document, then by the AI (it allows renaming: "Paint Protection Film" may be "Gloss PPF", "Window Tinting" may be "Window Tint"). Pages the website does not have are listed as <b>Missing page</b>. The website must have been scanned once, so the app knows its pages.</li>
<li>For each page found: the <b>SEO title</b> and <b>meta description</b> (same or different, with both versions), the <b>copy</b> (how many pieces are on the page word for word, what is missing, what was changed), and the <b>buttons</b>: every button the document asks for must be there (the designer may add more), the same button words must not go to different places on one page ("Get a Quote" to Contact Us at the top and to Ceramic Coating at the bottom), a button must not open a page that does not exist, and a call button must dial the number in Business Info.</li>
<li><b>Client details</b>: the document's business name, email, phone, address and colours against Business Info, so a client who has changed their details since the build shows up.</li>
<li><b>Audit these pages</b> runs the full audit on just the document's pages, and <b>⬇ Download this check</b> saves the result as a report. The last 10 checks of each document are kept.</li>
</ul>
<p class="small">Not checked yet: whether icons and pictures suit the copy.</p>`,
  },
  {
    id: 'scan-pages', group: 'Audits', title: 'Scan chosen pages only', audience: 'all',
    html: `<p>An audit's <b>⋯</b> menu → <b>🎯 Scan chosen pages</b>: pick pages from the website's last scan and the full audit runs on just those (contact details, spelling, contrast, links, page fit…). Useful after adding or fixing one page.</p>
<ul><li>Items on the other pages, and the checks that compare the whole website (duplicate titles, fonts, repeated photos), stay exactly as they were; a full <b>Rescan</b> updates those.</li>
<li>The scan history marks it as a scan of chosen pages, and it has its own report like any scan.</li>
<li>The website has to have been scanned in full once first.</li></ul>`,
  },
  {
    id: 'dashboard', group: 'Audits', title: 'Audit Report: what an audit found, and how it compares', audience: 'all',
    html: `<p>Every audit has a <b>📊 Audit Report</b> tab (it used to be called Dashboard): the findings at a glance, and a record of every scan so the next scan, or another tool, can be compared with it.</p>
<ul>
<li><b>📄 Make a report</b>: a PDF for the business owner. The window asks which report and what to leave out, showing how many items each choice removes. <b>False alarms and exempt items are always left out</b>, so a mistaken item never reaches the client; <b>For clarification</b>, <b>On hold</b> and <b>readability / colour contrast (WCAG)</b> are left out unless you tick them back in; design polish, Technical SEO files and Info notes can be left out too. Two more choices: <b>The team's notes and screenshots</b> (on by default) adds the comments on each item, with the pictures attached to them, under that item in the PDF; and, for the Progress report, <b>What is still to do</b> (on by default): untick it for a report of the completed work only. Your choices are remembered on this computer.
<ul>
<li><b>📋 Findings report</b> (what is on the website now and how to fix it): a cover with what was checked, what to fix first and how to read it, then each finding written up the way a reviewer would explain it: the page by name and address, what is there now with the exact words (the SEO title, the H1, the text found) and the Business Info detail it conflicts with, and a recommendation, with the options when the answer depends on the business. Findings are grouped by subject (B business details and locations, C page content, P photos, L links and forms, G Google, R readability, D design) and numbered (B01, C01…). Related items on one page become one finding, and the same kind of finding on several pages is written up once, with a table of the pages. It ends with what was corrected since the scan before, the pages reviewed, and what the review does not check. Every scan in the history has its own <b>📄 PDF</b> of this report.</li>
<li><b>📋 Findings report → Fixed items only</b>: for the team or the boss, what was done between two dates and nothing still open. The cover gives the totals (items fixed, how many were critical, pages improved, how many a later scan confirmed) and lists the critical fixes; then <b>Critical fixes</b> in full, then the other fixes grouped by subject. Each fix shows <b>Before</b> (what the audit found) and <b>After</b> (the correction it expected, or "Corrected" when it was a change to make rather than set wording), <b>Why it matters</b>, how it was confirmed (a later scan no longer found it, or the team marked it Done), the before picture, and the team's notes and screenshots. False alarms and exempt items are never in it; the Leave out choices apply. Only for the audit as it is today (open it from today's report).</li>
<li><b>🏆 Website health report</b> (for the shop owner): the <b>work completed</b> in a date range (From, To, or a quick pick: since the first or last scan, last 7 or 30 days, this or last month). An update counts when a later scan no longer found the problem, or when the team marked it Done. Each update is written in neutral words and in proportion to the change (removing a hidden gallery caption reads “Removed unused default titles and captions from the gallery”, not as a problem across the website), with what changed and its practical purpose, grouped under headings such as Content Refinements, Gallery Content Cleanup, Brand Consistency, or Page Title and Description Updates. No claims about rankings, leads, trust or lost business, and the old wrong text is not quoted; a significant correction (like contact details) is still listed plainly. Only completed work is listed: an item marked Done counts as done and published, and nothing pending or in progress is mentioned. Click <b>Next: review the wording</b> to read and change the headline and each update's heading, title and purpose, untick any you want left out (what the audit recorded is shown to you, never in the PDF), then <b>Export the PDF</b>. No scores, severity words or technical terms: those stay in the internal reports.</li>
</ul>
The write-ups come from the Site Auditor AI from the facts the scan collected (remembered for 60 days, so making a report again is quick); without it they are written more plainly. Every page address in the PDF is a link.</li>

<li><b>Tiles</b>: open items, critical open, how much is closed, Done, pages scanned and how many scans are on record.</li>
<li><b>Open items by severity</b>: one bar split into Critical, Outdated, Warning and Info, with the number of each and the work status (Open, For clarification, On hold, Done, False alarm), and how many are open on each list (Audit items, Design polish, SEO Lengths).</li>
<li><b>Open items by category</b> and <b>Pages with the most open items</b>: where the work is. Each bar shows open items, and "/ n" how many were found in all.</li>
<li><b>Scan history</b>: a column per scan, stacked by severity (hover or tab to a column for its numbers), a line saying what changed since the first scan, and a table with every scan: date, critical, warning, info, total, the change since the previous one, what was fixed and what was new.</li>
<li><b>＋ Add another tool's result</b>: type in what Semrush, Ahrefs, Screaming Frog or a manual QA pass found (errors → Critical, warnings, notices → Info), with the date and a note. It sits in the history striped, and is only ever compared with an earlier result <b>from the same tool</b>, because every tool counts differently.</li>
<li><b>⬇ Download as CSV</b>: the whole history, for a report or a spreadsheet.</li>
<li><b>📋 View</b> on any scan in the table: that scan's own report, with its numbers, the severity and category charts, the status of each item at the time, and <b>every item it found</b> (search them, or filter by severity). <b>⬇ Download this report</b> saves it as a web page that opens in any browser and prints to PDF.</li>
<li><b>Compare</b>: from a report, pick another scan (or <b>Today</b>) and press <b>Compare</b>, or use <b>⇄ First scan vs today</b>. It shows what was <b>✓ Fixed</b> (in the earlier scan, gone in the later one), what is <b>＋ New</b> and what is <b>still there</b>, before-and-after bars by severity and a table by category. If the checks were updated in between, it says so, since some "new" items are newly checked rather than newly broken. <b>⬇ Download this comparison</b> saves it as a report too.</li>
<li><b>📋 Today's report</b>: the audit as it is right now, with today's statuses.</li>
</ul>
<p class="small">Each scan's items are kept for its last 40 scans. Scans made before reports were kept show their numbers only ("numbers only").</p>`,
  },
  {
    id: 'demo', group: 'More', title: 'Demo mode: show the app without showing any client', audience: 'owner',
    html: `<p>For a show and tell with a prospect or a new client: the whole app works as usual, but every <b>business name</b>, <b>person</b>, <b>phone</b>, <b>email</b>, <b>website address</b> and <b>street address</b> is swapped for a made-up one. Our own names (Detailers Roadmap, 8bit Creative) are swapped too.</p>
<ul>
<li><b>Start it</b>: your profile (your photo, bottom left) → <b>🎭 Start demo mode</b>, or type "demo" in Search, or open the app with <span class="mono">?demo=1</span> at the end of its address (for example <span class="mono">https://audits.8bitcreative.com/?demo=1</span>). You need to be signed in: nobody else can open it.</li>
<li><b>Stop it</b>: click your profile (your photo, bottom left) → <b>Exit demo</b> at the bottom. Nothing on the screen says demo mode is on, so the people watching don't see it. It also ends by itself after 8 hours.</li>
<li>The same business always gets the same made-up name ("Summit Auto Spa"), so a story told across pages still makes sense. Phones become (555) 555-01xx, website addresses end in <span class="mono">.example</span>.</li>
<li><b>Pictures</b> (team photos, screenshots, website previews) are blurred. <b>Comment and ticket text</b> is hidden.</li>
<li><b>View-only</b>: nothing can be changed or saved, and downloads are off, so a made-up name can never be saved over a real one or leave in a file. Copying gives the made-up words.</li>
<li>Only your browser changes. Everyone else sees the app as normal.</li>
<li>Demo mode is only for the app owner's account. Nobody else sees the button or the search entry, and opening the app with <span class="mono">?demo=1</span> on another account simply opens the normal app.</li>
</ul>
<p class="small">Names are learnt from what the app loads, and emails, phones and web addresses are caught by their shape. Words quoted from a website's own text (an audit item's "Found") can still contain a name the app has never seen, such as another shop's name: look over a page once before you share your screen.</p>`,
  },
  {
    id: 'notifications', group: 'Collaboration', title: 'Notifications and "someone is on this website"', audience: 'all',
    html: `<ul>
<li>You are told when <b>your own</b> scan finishes too, so you can start one and go and do something else — except on a <b>Rescan all shown</b>, which would ring dozens of times.</li>
<li>The <b>bell</b> collects mentions, replies, assignments, <b>finished scans</b> and any change to a website you own (see <b>Who owns an audit</b> below). Click one to jump to the item.</li>
<li>New notifications also pop up at the top right (macOS style). Hover to pause the timer, ✕ to close. Set how long they stay in your account settings.</li>
<li><b>Desktop notifications</b>: allow them when asked, and you'll get alerts even when the tab is in the background.</li>
<li><b>Slack</b> (when connected): the same updates as a Slack message from <b>Site Auditor</b>. Turn it on or off in your account settings.</li>
<li><b>Someone is on this website</b>: when you open a website a teammate is working on (or they open yours), a pop-up tells you, and the bar under the title shows "… is also here" and which item they're on. Talk to them so you don't fix the same item twice.</li>
</ul>
<h3>Choosing what you get told about</h3>
<p>Open the avatar at the top right → <b>Your account</b>, and scroll to <b>What you get told about</b>. It's a small grid: the kinds of notification down the side, the ways they can reach you across the top.</p>
<ul>
<li><b>Mentions and replies</b> — someone types @your name, or replies to one of yours.</li>
<li><b>Work assigned to you</b> — an audit item or a whole website given to you, taken off you, or reopened.</li>
<li><b>Duda comments waiting</b> — clients have left comments nobody has answered.</li>
<li><b>Scans finishing</b> — a scan you started, or a rescan of a website you completed.</li>
<li><b>False alarm reports</b> — somebody reports an item, or answers a report you made.</li>
<li><b>Feature suggestions</b> — a suggestion is sent, answered or commented on.</li>
<li><b>Accounts and admin</b> (admins only) — someone signs up and needs approving, or an audit is removed.</li>
</ul>
<p>The columns are <b>Bell</b>, <b>Pop-up</b> (the card on screen, or a desktop alert when the app is minimized), <b>Slack</b> and <b>Email</b>. A dash means that notification has never used that channel and never will, so there's nothing to switch.</p>
<p><b>Everything is on unless you turn it off</b>, and anything added to the app later starts out reaching everybody — a new notification going quietly to nobody is the worse mistake. Your choices only change what reaches <b>you</b>; nobody else's notifications are affected, and nobody is told what you switched off.</p>
<p>One exception: <b>a mention always reaches your bell</b>. You can stop the Slack message, the pop-up and the email for mentions, but the bell row is always written — so a teammate who tags you and waits is never waiting on somebody who switched themselves off. That row reads <b>Always</b> instead of a tick box.</p>
<p>The <b>Also message me on Slack</b> checkbox above the grid is the master switch for Slack. Turn it off and the whole Slack column greys out; turn it back on and your per-notification choices are exactly as you left them. Sign-in codes and “your account is approved” are not notifications and always arrive.</p>
<h3>Finding one thing in the bell</h3>
<p>Everything lands in one list, which gets hard to read once there's a lot in it. The bell is split into tabs, and a tab only appears when there's something in it:</p>
<ul>
<li><b>All</b> — everything, newest first.</li>
<li><b>Duda comments</b> — a client has been waiting for an answer. The one to check first. The pop-up lists each comment on its own line (its number, how long it has waited and the device, then the comment in quotes), with how many are waiting and the oldest at the top.</li>
<li><b>Mentions & replies</b> — someone tagged you, replied to you, or assigned you an item.</li>
<li><b>Scans</b> — a scan or rescan finished.</li>
<li><b>Audits</b> — a website assigned to you, taken off you, reopened or removed, False alarms, and what an admin decided about a false alarm you reported.</li>
<li><b>Admin</b> — sign-ups waiting for approval, and feature suggestions.</li>
</ul>`,
  },
  {
    id: 'customers', group: 'Collaboration', title: 'Customers: one profile, many websites', audience: 'all',
    html: `<p>A <b>customer</b> is one person with their own sign-in to the client portal. One customer can have <b>any number of websites</b>: they see all of them in their portal and switch between them with the <b>Website</b> picker at the top of their menu.</p>
<h4>Where to find them</h4>
<ul>
<li><b>Websites → Customers</b> lists every customer with their websites. Search by name, email, company or website, and filter: <b>Waiting for first sign-in</b>, <b>No websites</b>, <b>More than one website</b>, and <b>Admin test profiles</b>.</li>
<li>On any website's <b>Profile</b>, the <b>Customer</b> line shows who owns it, with <b>+ New customer</b> and <b>Add to an existing customer</b>.</li>
<li>On <b>DR Websites</b>, the <b>Any customer</b> filter shows websites <b>with a customer account</b> or with <b>no customer account</b>, and each row names its customer.</li>
</ul>
<h4>Creating a customer</h4>
<ol>
<li>Click <b>+ New customer</b> (on Customers, on a website's Profile, or in the band at the top while you <b>View as client</b> a website that has no customer yet).</li>
<li>Enter their name and email (company and phone are optional), and search to add every website they own.</li>
<li>Leave <b>Create a temporary password</b> chosen. The app shows the password <b>once</b>, with a ready-made message to copy and send them.</li>
<li>The first time they sign in, they must choose their own password. The temporary one works for 7 days.</li>
</ol>
<p>Prefer email? Choose <b>Email them a link</b> and they set their own password with Forgot password.</p>
<p>A customer who already exists is never created twice: adding the same email offers to <b>add the website to their account</b> instead.</p>
<h4>Managing a customer</h4>
<p>Click <b>Manage</b>: change their name, company or phone, add or remove websites, give them a <b>new temporary password</b> (their current one stops working), or remove the account (their websites are not touched).</p>
<h4>View as customer</h4>
<p><b>👁 View as customer</b> opens the portal exactly as they see it, with all their websites. <b>👁 View as client</b> on a website does the same when the website has one customer; a website with no customer shows the portal for that website alone, with <b>+ Create customer account</b> in the band at the top.</p>
<h4>Admin test profiles</h4>
<p>Admins are listed under <b>Admin test profiles</b>. Give your own test profile a few websites and use <b>View as customer</b> to try the portal as a customer with several websites. It never changes how you sign in, and nothing is sent to a real customer.</p>
<p>Only people whose role includes <b>Give clients access to a website</b> can create or change customers; <b>Profile: View as client</b> is enough to see the list and preview.</p>`,
  },
  {
    id: 'requests', group: 'Collaboration', title: 'Client tickets (questions and change requests)', audience: 'all',
    html: `<p>Instead of texting or emailing, clients <b>send a ticket</b> from their own page, on a phone or a computer. Tickets arrive on <b>Tickets</b> in the menu.</p>
<p>Clients call these <b>requests</b>. The <b>Send a request</b> button is on their Overview and on <b>Requests</b>. On a phone it also floats above the bottom bar. It asks which kind, and explains each one right under it:</p>
<ul>
<li><b>💬 General question</b>: anything not about the website's content or design, such as billing, the domain, email or their account. They type the question and can add a photo or screenshot.</li>
<li><b>🖍 Website change</b>: a change request for the website. They mark it on a picture of the page, as below. Each mark becomes its own ticket, with a picture of exactly where.</li>
</ul>
<h4>Marking a website change</h4>
<ol>
<li>They choose <b>Website change</b>.</li>
<li>Their website opens <b>live</b>: <b>Desktop</b> by default, the way a 1920 × 1000 screen shows it, scaled to fit. <b>Tablet</b> and <b>Phone</b> switch the view, and <b>+ −</b> zoom. They browse as usual: click through pages, open menus and pop-ups, tap slider arrows. Forms, and links to other websites, are switched off.</li>
<li>When they see what should change, they pick a tool: <b>Highlight</b> (tap a line of text or drag across it), <b>Tap item</b> (a picture, button or block), <b>Box</b>, <b>Circle</b> or <b>Arrow</b>. They draw <b>right on the live page</b>, pop-ups included, with no waiting. While a tool is on, two fingers (or the mouse wheel) scroll the page, and the marks move with it. <b>✋ Browse</b> lets them click around again. Drafts can be dragged and resized.</li>
<li>They write what should change and press <b>Send</b>. It turns green at once. The picture for the team is taken a few seconds later, in the background, with the mark drawn on. The server opens the same page and repeats their clicks, so an open menu or pop-up is in it too.</li>
</ol>
<p>If a picture could not be taken, the ticket is still there, with the page, device, and the exact text or element they marked. Open it and press <b>📷 Take the picture now</b>. For something a page can't show by itself, such as a slider that moves on its own, they can use <b>📷 My screenshot</b> instead. Unsent drafts stay with the page, and come back next time.</p>
<p class="small muted">Nothing is installed in the website. The page passes through the app with a small helper added, so real visitors are never affected. It runs locked down inside the app, so it cannot see or act on the client's account.</p>
<p><b>Layers</b> (pull the panel up) lists every mark with its number. Each one can be hidden or locked, so it does not get moved by accident. <b>Hide sent</b> clears the finished ones out of the way, and the marks fade while the page is being moved. If the connection drops, a request waits and sends itself when the connection is back. A retry never sends it twice.</p>
<h4>The daily limit</h4>
<p>Each client can send a set number of tickets a day (10 to start), questions and changes together. After that they can keep marking, and the drafts wait for the next day. Admins change the default under <b>Tickets → ⚙ Settings</b>.</p>
<p><b>A different limit for one customer:</b> in the same settings, under <b>A different limit for one client</b>, choose the client and type any number up to 10,000, tick <b>No limit</b> for unlimited, or set 0 to pause their requests. Their page then says "No daily limit" or shows their own number.</p>
<h4>On our side</h4>
<ul>
<li>Questions have no page tools or change check: answer them and set a status. Filter the list to <b>💬 General questions</b> or <b>🖍 Website changes</b>.</li>
<li>Everyone whose role can <b>answer change requests</b> is told on the bell and in Slack, one request at a time. Admins can pick who is told in Settings instead. Turn your own off under your account → Notifications → <b>Client change requests</b>.</li>
<li>Open a request to see the picture, what they marked, and the page and device. <b>See it on the whole page</b> shows every mark on that picture. <b>Open in editor</b> goes straight to that page.</li>
<li><b>Has it changed?</b> Opening a request reads the current draft of that page and says whether the spot still says what the client marked. Use this to tell an old request from one already fixed.</li>
<li>Set a status (Received, In progress, Waiting on client, On hold, Done, No change needed), assign it, and <b>write to the client</b>, who sees it on their Change requests page. <b>Team notes</b> are never shown to the client. Several requests can be ticked and updated together.</li>
<li>When a client answers, the request comes back to <b>Received</b> and whoever it is assigned to is told.</li>
</ul>
<p class="small muted">Pictures of pages are kept for two weeks, or two months once a request points at one. The small picture on each request is kept for good.</p>`,
  },
  {
    id: 'comments-duda', group: 'Collaboration', title: 'Duda comments (from clients and the editor)', audience: 'all',
    html: `<p>Anyone who opens a website in the Duda editor — a teammate, or the client looking at their draft — can leave a comment pinned to the page. Those comments now appear here, on the <b>Duda comments</b> page in the top menu. They are separate from this app's own comments on an audit item.</p>
<h4>What you get</h4>
<ul>
<li><b>Every website in the Duda account</b>, not only the ones on the Audits list. A site does not have to be added to Audits to read its comments — and it does not have to be published either, which matters because most client comments land on a draft.</li>
<li>Each conversation shows the <b>page</b>, the <b>device</b> it was left on, who wrote it, when, and whether it is resolved.</li>
<li>Comments are marked <b>client</b> or <b>internal</b>. Anyone with an account here, or an address at the agency's domain, is internal; anyone else is the client. An admin can correct that on any name.</li>
<li><b>New to you</b> is per person: reading a website's comments clears your own count, not everyone's.</li>
<li>A conversation shows its <b>number</b> (as in the Duda editor), the opening comment, and its replies grouped underneath.</li>
<li><b>Resolved conversations are hidden</b> unless you tick <b>Show resolved</b> — otherwise a website that has been tidied up looks like a wall of "Resolved".</li>
<li>Search <b>inside</b> a website's comments to find the one you remember.</li>
<li>Some conversations say <b>"started before comments were connected"</b>. Only what was said since the connection was switched on can be here; open it in the Duda editor to read the whole thread.</li>
<li><b>It updates by itself.</b> Nothing needs refreshing: a new comment appears within a second or two, even while you are reading that website. The <b>↻ Refresh</b> button is only there for reassurance.</li>
<li>If it turns out to need work, <b>Add to Audits</b> is on the same screen.</li>
</ul>
<h4>The one notification</h4>
<p class="small muted">It only fires when the <b>client</b> spoke last. A teammate's own note — a worklog, or "this has been updated, let us know" — means we are holding the ball, not the client waiting, so it never rings. The alert names the conversation number and device, and carries two buttons: one into this app on that website, one straight into the Duda editor.</p>
<p>New comments do <b>not</b> notify anyone — there would be too many. The single exception: when a <b>client</b> comment has gone <b>24 hours with no reply from anyone on the team and is still unresolved</b>, the admins are told, once. Replying in Duda or resolving the conversation both count as answering. Weekends do not count, so a Friday-evening comment is flagged on Monday, not Saturday.</p>
<h4>Switching it on (admins)</h4>
<ul>
<li>Open <b>Duda comments</b> → <b>⚙ Duda connection</b> → <b>Connect to Duda</b>. That is the whole setup: it subscribes for the entire account in one click, using the app's existing Duda access. Nothing has to be requested from Duda and nothing is installed per website.</li>
<li>The panel shows what it subscribed to, whether deliveries are arriving, and lets you pause or disconnect at any time. Subscriptions on the Duda account that this app did not make are left alone.</li>
</ul>
<h4>Two things it cannot do</h4>
<ul>
<li><b>Reading only.</b> Replying and resolving still happen in the Duda editor — there is no way to write a comment from here. When someone resolves one there, it turns green here within a second.</li>
<li><b>No history.</b> Only comments made from the day this was switched on can appear. Anything said before that cannot be fetched.</li>
</ul>
<h3>Who counts as one of us</h3>
<p>Every comment is marked <b>client</b> or <b>team</b>, and only a client's unanswered comment ever raises an alert. Getting that right matters, and guessing from email domains fails the moment a teammate comments from a personal address — which is exactly the comment that then looks like a client waiting for an answer.</p>
<p>Four things are checked, best answer first:</p>
<ol>
<li><b>Your own correction.</b> <b>not the client?</b> beside any comment wins over everything else, for good.</li>
<li><b>They have an account in this app.</b></li>
<li><b>Duda says so.</b> Duda knows exactly who is <b>staff</b> and who is a <b>customer</b>, and it's asked automatically the first time an address turns up — nothing to set up. The answer is kept for a month.</li>
<li><b>Your Slack workspace</b>, if you've read it in (below). This is what catches someone Duda has never heard of.</li>
</ol>
<p>Only if none of those know the person does it fall back to the email domain.</p>
<h3>Ask Duda about everyone</h3>
<p>Duda has no way to list the people in an account — you can only ask about one at a time. <b>👥 Who is on the team → Ask Duda about everyone who has commented</b> does exactly that: it walks every address that has ever left a comment and asks Duda about each, which arrives at the same list from the other end. It shows who came back as staff, who came back as a customer, and who has no Duda account at all. Duda is asked in batches, so on a big account click it again to carry on.</p>
<h3>Reading Slack</h3>
<ul>
<li><b>👥 Who is on the team</b> (admins, on the Duda comments page) reads your Slack workspace once and keeps the list. Anyone in it counts as team, whatever address they comment from.</li>
<li><b>Slack guests are deliberately left as clients.</b> A client invited into a shared channel is a Slack member too, and counting them as team would silence the comments this is here to catch. The panel names them so you can check.</li>
<li>Bots, deactivated accounts and anyone whose email Slack won't share are skipped.</li>
<li><b>not the client?</b> beside any comment still wins over everything, including Slack. Use it for the odd exception.</li>
<li>It's a snapshot, not a live feed — click <b>Read Slack again</b> after someone joins or leaves.</li>
</ul>
<p class="small muted">Needs the Slack app to have the <b>users:read</b> and <b>users:read.email</b> permissions. If they're missing, the panel says so.</p>
<h3>Knowing what to answer first</h3>
<p>On a busy Monday the question isn't what came in last, it's <b>who has been waiting longest</b>. The page answers that before anything else:</p>
<ul>
<li>A line at the top says how many client comments are waiting, on how many websites, and names the one that has waited longest with the date it came in. It turns red once anyone has been waiting two days or more.</li>
<li>The list is <b>ordered by longest wait first</b>. Websites nobody is waiting on come after, most recent first.</li>
<li>Each waiting website shows <b>how long</b>: "1 waiting · 4 days". The badge gets louder at two days, and louder again at three.</li>
<li>Open a website and <b>every conversation says its own state</b> too: <b>waiting on us · 31h</b> once it's overdue, or <b>ours to answer · due in 2h</b> when the client spoke last but the clock hasn't run out. Under three days the wait counts in hours, because "31h" lands harder than "1 day".</li>
<li><b>"ours to answer" is still a client request</b> — it just isn't late yet. It says when it becomes late, and hovering explains why: a Friday-evening comment isn't overdue until Monday, because weekends don't count.</li>
<li>Threads are ordered the same way inside a website: longest wait first.</li>
<li><b>Work through them, oldest first</b> on that top line filters the list to just those.</li>
</ul>
<p class="small muted">Weekends don't count towards the wait, so a Friday-evening comment is flagged on Monday rather than on Saturday — which is why a website can hold a comment from Friday and still not be listed as waiting.</p>
<h3>Empty and deleted comments</h3>
<p>Duda opens a conversation the moment someone clicks to comment, before any words are typed, and a comment can be deleted afterwards. Either way what's left is a card with nothing on it.</p>
<ul>
<li>A conversation with nothing left in it is <b>not shown, not counted and never alerts</b>. It used to sit in the list as "Page unknown" with no text and still count towards "6 waiting".</li>
<li>Deleted comments are dropped rather than shown as "(deleted)". If the deleted one was the last, the clock stays where the last real comment left it — deleting something no longer looks like activity.</li>
</ul>
<h3>How the alert works</h3>
<p>There is <b>one message per website</b>, never one per comment. A client who leaves twenty comments in a sitting is doing one thing, and twenty Slack messages about it is the fastest way to teach everyone to ignore Slack.</p>
<ul>
<li>The message names the business, says how many are <b>overdue</b> and how long the worst one has waited, then lists the <b>five oldest</b> with their ages and counts the rest. It counts only the overdue ones, so a website can show more client comments on the page than the alert mentions — the others simply aren't late yet.</li>
<li>After that the website <b>goes quiet</b>. It speaks again only when things are genuinely worse — <b>more</b> comments overdue than last time, or the oldest has <b>crossed another day</b> — and never more than once a day.</li>
<li>The reasoning: whoever picks up the 48-hour comment is looking at the rest anyway. Repeating 46h, 30h, 29h and 28h at them is noise.</li>
<li>If more than five websites fall behind at once — a Monday after a quiet weekend — it becomes a <b>single roll-up</b> naming them worst first, rather than a message each.</li>
<li>Once a website is fully answered it's forgotten, so if it falls behind again later it alerts fresh.</li>
</ul>
<p class="small muted">Everything still appears on the page and the bell immediately — the quiet rule only governs how often Slack is interrupted.</p>`,
  },
  {
    id: 'ownership', group: 'Collaboration', title: 'Who owns an audit (and how your work is protected)', audience: 'all',
    html: `<p><b>Changing an item's status takes it.</b> Whoever marks an audit item Done, False alarm, On hold, For clarification or Open again is assigned to it, on anyone's audit, and the activity log says so in the same line (“changed #12 from Open to Done, and it is now assigned to Dana (was Reymark)”). Choosing someone else in the same change keeps that choice. Items from the <b>auto audit</b> start assigned to <b>no one</b> (not the website's default person) until somebody changes them or assigns them; “No one” can also be picked in any item's assignee list.</p>
<p>Nobody can quietly take a website off you, reopen your finished work or rescan it without you hearing about it. Every one of these tells the person affected <b>what happened and who did it</b>, in the bell, on the desktop and on Slack if you've switched that on.</p>
<ul>
<li><b>You're credited when you finish.</b> Set a website to <b>Complete</b> and the page and the Audits row show <b>✓ Marked Complete by you</b> with the date. That stays there even if someone rescans it later.</li>
<li><b>Rescanned after you completed it?</b> You're told who rescanned it and when, so "wait, I already finished this" never happens again.</li>
<li><b>Reopened?</b> If someone moves your Complete website back to In progress, you and the assignee are told who did it and why.</li>
<li><b>Reassigned?</b> If a website is taken off you, you're told who has it now and who moved it. If they gave it to themselves you'll see "<i>… took this website over from you</i>".</li>
<li><b>Taking one over asks first.</b> Before you can take a website off someone who is working on it — or reopen a completed audit — the app warns you how much they've already closed, tells you they'll be notified, and lets you add a short reason. The reason goes in the notification and in the website's <b>Activity log</b>.</li>
<li><b>Everything is logged.</b> The website's <b>Activity log</b> keeps every reassignment, reopen and rescan with the date, the time and the person.</li>
</ul>
<p class="small muted">If something still looks wrong, open the website's <b>Activity log</b> first — it usually answers the question — then talk to the person named there.</p>`,
  },
  {
    id: 'stats', group: 'Collaboration', title: 'Team stats', audience: 'all',
    html: `<ul>
<li><b>Team stats</b> shows, per person: websites assigned to them now, how many of those are Complete, how many websites they marked Complete, audit items they closed as <b>Done</b>, and how many they tagged <b>False alarm</b>, <b>On hold</b>, <b>For clarification</b> or reopened.</li>
<li>Open it from <b>Members</b> (top right) → <b>📊 Team stats</b>.</li>
<li>Members see their own row. Admins see everyone, so patterns stand out — for example someone tagging a lot of items as False alarm, which is worth a conversation rather than an assumption.</li>
<li>Counting starts from the day this was switched on, so older work isn't in the numbers.</li>
</ul>`,
  },
  {
    id: 'ai', group: 'Checks', title: 'AI checks and "AI check pending"', audience: 'all',
    html: `<ul>
<li><b>Location pages.</b> A page whose own address names a town — <span class="mono">/car-polishing-in-aberdeen</span> — is a location page built on purpose, so naming that town in its title, headings, copy and alt text is correct and is never reported. A <b>different</b> town on that page still is, and so is any town on a page whose address names none. Words in the address that are only the business name or the service being sold don't count as a place.</li>
<li>Some things need judgement, so the <b>Site Auditor AI</b> reviews image <b>alt text</b> and <b>page text</b> for another business's name, a wrong city or placeholder text, and reads <b>every page against its address</b>: is the ceramic coating page about ceramic coating, is the Temple page about Temple, is the name spelled right, was a note left in? Brand and partner logos (XPEL, Ceramic Pro, wheel brands…) are treated as correct.</li>
<li><b>Proofreading</b>: every paragraph, heading and list item is read <b>whole, with the words of its links in place</b> (a sentence is never judged from the piece before a link), along with titles and meta descriptions, for <b>spelling mistakes</b>, <b>objective grammar errors</b> (your/you're, its/it's, a verb that does not agree with its own subject, a missing or doubled word — never style or a different way of saying it; every grammar and unfinished flag is <b>double-checked by a second, stricter read</b>, and a "fix" that rewrites the sentence is dropped). A grammar fix is the <b>smallest change that keeps the meaning, tone and business message</b>, chosen after reading the whole sentence; the fix is put into the sentence and the <b>whole corrected sentence</b> is read again before it is suggested (“We believe in treating your vehicle is treated with care” mixes two sentence structures: the fix is “in treating your vehicle”, not “that your vehicle is treated”). The explanation names the real problem (mixed sentence structure, wrong verb form, missing word…). A real word used in the wrong place (“cartouches” for coatings) is a separate <b>Wrong word</b> item. An <b>optional style improvement</b>, when there is one, is an Info item that says it is not a mistake; the rest are required fixes. Also <b>unfinished copy</b> (a sentence that stops mid-thought, "Add your text here"). Only the exact wrong words become an item, with the correction. Brand, car and trade words (PPF, ceramic, XPEL…) and style choices are left alone. Service pages are read before blog posts.</li>
<li><b>Buttons that open the wrong page</b>: each button and link is judged with the page it opens in front of the AI (its address, title and heading) and the section it sits in. "Contact us" opening the home page, or "Read more" under <i>Ceramic Coating</i> opening the window tint page, becomes an item saying where it should go. A lead button (contact, quote, book, call) doing this is <b>critical</b>. Links whose words plainly match their page, and menus, are not even asked about.</li>
<li><b>Links are judged by what they promise</b>: the link's whole words, its sentence and its section, against the page it really lands on. A packages link opening the service page that shows the packages, a STEK, LLumar or CARPRO link opening that maker's page, a vehicle link (Porsche PPF) opening its page, and a general service link on a page about a town are all fine: the page's town alone never asks for a town page. Only a link whose own words name a town ("paint protection film Voorhees") is offered that town's page, as an optional <b>Info</b> idea. A button that scrolls to a section of its own page ("VIEW PACKAGES" to the packages section) is judged by that section; a section that is not on the page is its own item, <b>For clarification</b>. A link through a redirect is judged by where it lands, never called "non-existent"; when it lands on the right page, linking straight to it is an optional tidy-up (Duda redirects work on the published website only). Words that formatting split into several links ("auto" + "window" + "tinting") are read as one phrase. A suggested page is always one the scan opened and found working, never the page the link already opens, and each link gets one recommendation. The page a link opens is judged by its heading and copy: another town in its SEO title is a matter for that page's own review, not a wrong link.</li>
<li>Answers are saved, so rescans don't re-check text or links that haven't changed.</li>
<li>The <b>business name and location</b> check only looks at blocks that mention a name, a place or contact details: a block with none of those cannot name the wrong business or town, so there is nothing in it for that check to get wrong. The scan summary says how many had something to check ("the other 503 have none"). Those blocks are <b>not</b> skipped altogether: <b>proofreading reads every block of text</b> on the website.</li>
<li>The AI has a daily allowance. The <b>AI Status</b> page (light-bulb menu) shows credits left today and when they refill. The site page shows the credits too.</li>
<li>If the allowance runs out during a scan, the unchecked parts become <b>AI check pending</b> items ("will resume after …"). They're checked <b>automatically</b> when credits are back, or click <b>Run now</b>.</li>
<li>If you check a pending item yourself and mark it <b>Done</b>, the AI skips it.</li>
</ul>`,
  },
  {
    id: 'rules', group: 'Checks', title: 'What the checks look for', audience: 'all',
    html: `<ul>
<li><b>FAQ schema</b>: more than one FAQ block on a page (Google only wants one), and an FAQ section with "enable FAQ schema" left off.</li>
<li><b>Local business schema</b>: missing on the home page.</li>
<li><b>Page addresses</b>: capital letters, underscores, spaces, a number on the end (usually a duplicated page), leftover names like "copy-of" or "untitled", and very long addresses.</li>
<li><b>Typefaces</b>: the website's own design settings are the reference — the font it sets for the body text, and for each heading level H1 to H6. Those are the website's fonts, and they're listed on the <b>Fonts</b> tab of each website. The audit items are then anything in a font that <b>isn't one of them</b>: one item per piece of text, naming the words ("Title in Magistral-Medium, which is not one of the website's fonts — the website's titles are set in Bai Jamjuree"), so <b>Show on page</b> takes you straight to it. A heading set in the body font is fine — it's still the website's font. Text inside one block — a menu, a banner, a section — is <b>one item</b> naming every piece of text in it, not one per link, and <b>Show on page</b> highlights the block. Text that repeats across pages is one item listing its pages; if one slip covers a lot of ground, the first 12 places are listed and a note says how many more. Also flagged: a font the website uses but never loads (visitors see something else), and a font loaded from somewhere other than Google Fonts or Envato. Icon fonts, and CSS that matches nothing, are ignored.</li>
<li><b>Thank-you page</b>: missing a call button or a way back to the home page.</li>
<li><b>Analytics</b>: no Google Analytics or Tag Manager tag on the home page, or an old UA- tag that no longer collects anything.</li>
<li><b>Contact form</b>: more than one form on a page, and a phone field that isn't required.</li>
<li><b>Buttons that go nowhere</b>: a button whose link is empty, "#" or javascript:, that visitors can see. Not reported: a photo gallery's spare caption buttons (Duda keeps one per picture and shows it only once it has a link), and a button hidden on the page, checked in a real browser once the page has loaded.</li>
<li><b>Favicon</b> and <b>home screen icon</b> missing. Both are settings for the <b>whole website</b>, so they're judged once: if any page on any device carries one, nothing is reported, and when there genuinely isn't one you get a single item rather than one per page. (Duda serves the mobile version as separate HTML that usually leaves the favicon link out, which is why this has to be settled across the whole website rather than page by page.)</li>
<li><b>Mixed content</b>: images, scripts or stylesheets loaded over http:// on an https:// website.</li>
<li><b>Contact info</b>: phone numbers and click-to-call links (including buttons that show one number but dial another), email links, share-by-email buttons with no recipient address (one item per website listing every place, since they repeat on every blog post), addresses, Google Map embeds pointing to another business. <b>A map embed is judged by its place ID, not by the name in the link</b>: Google draws the pin and its current name from that ID, and the name sitting in the link is only a label from the day somebody made it, never shown to visitors. So a pin in the client's own town under an old name is <b>info</b> — a renamed Google listing, nothing to fix, and you can mark the old name correct for the website so it never returns. A pin in a different town is a <b>warning</b> to open and check. A map with no place ID at all is <b>critical</b>, because there the name really is what chooses the pin.</li>
<li><b>Business name</b>: another shop's name left over from a template. <b>Spelling</b>: every mention of the name in the page text is compared letter for letter with Business Info. "Buff &amp; Beyond" or "Buff and Beyond" where Business Info says "Buff&amp;Beyond" is a <b>warning</b> showing both spellings; a one-letter slip in a longer name ("Buff&amp;Beyon") is raised as <b>looks misspelled</b>. Not counted: the name in capitals, curly vs straight apostrophes, a possessive ("Buff&amp;Beyond's"), web and email addresses, and (for a name of two or more words) capitals alone. If the client really uses a spelling, approve it as correct for that website.</li>
<li><b>Cross-checked with comments</b>: before a phone number, email, address or business name is called wrong, the client's comments on that website in Duda are searched for it. A comment that mentions it is shown on the item, and an item nobody has touched is moved to <b>For clarification</b>. The same value marked a False alarm on another website is shown too.</li>
<li><b>Social</b>: links to another business's profiles, generic links that don't point to a profile. A Google Maps <b>short link</b> (maps.app.goo.gl/…, g.page/…) is followed to where it opens, the way a browser does, and the place Google names there is compared with the business: the business's own place, or one of its reviews, is fine; another business is a warning naming it. A Google Maps link that carries only a place ID (<code>data=!4m2!…</code>) can't be read by name, so it's only a note asking you to open it, or a warning when it's a different place than Business Info — never "another business". "Share this page" buttons on blog posts are ignored.</li>
<li><b>Links</b>: broken internal pages, broken external links, insecure http:// links, links with no readable text, and links written out in full to a Duda editor or preview address (a short address like "/contact" is fine: on the published website it opens the client's own domain).</li>
<li><b>Images / Alt</b>: missing or placeholder alt text, alt text naming another business, broken images. The site's own logo is checked; brand/partner logos are accepted. <b>Our own footer badge is skipped entirely</b> — an image inside <span class="mono">id="footer-logo"</span> (or <span class="mono">agency-logo</span> / <span class="mono">credit-logo</span>) is the agency's logo, not the client's image, so it raises no alt item, isn't sent to the AI, and isn't counted as a repeated photo.</li>
<li><b>Meta / SEO</b>: missing or too long/short titles and descriptions, missing H1, social share image, canonical pointing elsewhere.</li>
<li><b>Colour contrast</b> (WCAG AA, category <b>Accessibility</b>): every page (blog posts left out, up to 40 pages) is drawn in a real browser on desktop and mobile, all text is made invisible, and the page is photographed, so the colour behind each piece of text is read off the picture: a plain colour, a photo, a gradient, a video or an overlay layer, whichever element it belongs to. Text and button text need <b>4.5:1</b> (large text, 24px or 18.66px bold: <b>3:1</b>). In forms, the <b>placeholder</b> needs 4.5:1 (it is text), each field is <b>typed into</b> so the colour of what a visitor types is measured, and each field's <b>border or fill</b> needs 3:1 against what is around it, so people can see where to click. Text over a photo that is fine on average but not over its lightest or darkest part is a note (Info). Each item shows the two colours and the ratio. A page the browser could not open keeps its earlier contrast items as they were; the scan notes say which.</li>
<li><b>Look-alike characters</b> in the SEO title and meta description: a character that looks like the keyboard pipe "|" but is not (the box-drawing "│", usually from copy and paste or AI-written text, and others), en or em dashes used as a title separator (" – ", " — "), and invisible characters (zero-width space, soft hyphen). They look the same in the editor, but screen readers read them differently, find and replace misses them, and Google is more likely to rewrite the title. Use only the standard keyboard pipe <b>|</b> as a separator. The item names the character and gives the title back with plain pipes, ready to paste. A plain hyphen " - " and dashes inside a description's sentences are left alone.</li>
<li><b>Photos that don't fit</b> (category <b>Images / Photos</b>, AI): on the colour-contrast visit, every photo a visitor sees on the page is pictured <b>as it looks on the page</b>, not as a file name in the code: images, column and section backgrounds, and <b>parallax</b> backgrounds (pictured while the page scrolls past them, the way a visitor sees them). The AI is told the page (address, main heading, service, town) and the heading and words of the section each photo sits in or behind, and judges: does the photo belong on <b>this page</b> (a passenger car's interior on the RV page is a <b>warning</b>), does it suit <b>its section</b> (a note), and is there a <b>phone or stock watermark</b> burned into it ("Shot on iPhone", "Galaxy S21 Ultra", "Shutterstock"), read off the <b>whole file</b> too, since the page can crop the corner where it sits (a <b>warning</b>, quoting it). A background behind text only has to suit the page loosely (a car, a road, the shop); textures and patterns always fit. Each photo's verdict is remembered, so a rescan asks only about photos that changed or moved. Needs the AI; pages that could not be pictured keep their earlier photo items.</li>
<li><b>Form options</b>: a form's dropdown, checkboxes or radio buttons that list the services ("Service Interested In") are compared with the website's service pages. A service that has its own page but is missing from the form is raised, naming the form's options, so a visitor can always ask for it.</li>
<li><b>Privacy Policy and Terms</b>: the policy text is read <b>after it loads</b>. Many websites embed it with Termageddon (<span class="mono">&lt;div id="policy" data-policy-key="…"&gt;</span> and a script): the page itself is empty until the script runs, so the scan reads the policy from Termageddon directly. Raised: template text left in ("USA County", "[Company Address]", "{{business name}}", "insert … here", a sample phone or address), another business named as the operator, and contact details in the policy that are not the business's own (a phone, address or email, including an automation email address).</li>
<li><b>URL redirects</b> (on <b>🛠 Technical SEO</b>): the website's redirect rules in Duda are checked every scan. Raised: a redirect pointing at a page that does not exist, a redirect to another redirect (a chain) or back to itself (a loop), a temporary (302) redirect where a permanent one is meant, a redirect from an address that is still a real page (the page can no longer be reached), and <b>old addresses that now give "page not found"</b>. A page that redirects (a rule here, the published website sending visitors on, or the page sending the browser on) is not audited as itself: visitors land on the other page, so that page is audited instead, once even when several old pages lead to it. Before reading any page, the scan checks where each page's address goes on the <b>published</b> website, because an old page can still open in the Duda preview. Each such page gets one note under <b>Retired page / preview cleanup</b> (nothing to fix for visitors; hide or delete the old page to tidy up), its earlier items close as <b>\u21aa Page now redirects</b> (not counted as fixes in reports), and the destination's items say which old pages lead there. A redirect loop on the published website is critical; one that could not be followed is a note: a page that was on the website at an earlier scan and is gone now, with no redirect. That item suggests the closest current page to redirect it to.</li>
<li><b>noindex</b>: normal pages set to "noindex" are <b>critical</b>. <b>Thank-you / confirmation pages must be noindex</b>; one that isn't is <b>critical</b>.</li>
<li><b>Schema</b>: structured data (JSON-LD), the hidden code in a page's head that tells Google about the business. It is not the SEO title. Only the entry describing the business itself is compared with Business Info (name, phone, email, ZIP). Entries for a service, product or FAQ are named after what they are and aren't compared with the business name.</li>
<li><b>Content</b>: lorem ipsum and template filler, copyright lines from another business. <b>Notes left in the copy</b> are critical: "[Matthew: confirm this is free before publishing.]", "… before publishing", "note to client", "TBD", "insert … here", and Duda's own default labels such as a button or line of text that just says "Button". A "Button" is only reported when <b>visitors see it</b>: a photo gallery keeps a spare caption button labelled "Button" for every picture in its code and shows it only once a link is set, so one with no link is never reported; every other "Button" is checked in a <b>real browser on desktop and phone once the page, its pictures and its scripts have finished</b>, and one that is not shown on either is left out (the scan notes say how many).</li>
<li><b>Town pages and geography</b>: a different town name, or a town named more often than the page's own, only makes something worth a look. The AI then says how the places relate (the same place, a town inside the county, the county around the town, unrelated, or unknown) and states the specific contradiction. A town inside the county a page targets (West Chester on a Chester County page), or the county around the page's town (Bucks County on a Warminster page), is at most an <b>optional targeting review</b> (Info). A place that is unrelated, with the contradiction stated, is a real mismatch. When the geography cannot be established, or the AI is unavailable, the item stays <b>For clarification</b>: never Critical on a name alone, never dropped. Similar names are never the same place ("West Chester" is not "Chester"), and a claim that the business is physically somewhere is checked against its confirmed locations whatever the county.</li>
<li><b>Locations in the text</b>: each paragraph that names a place is read with its page's SEO title, H1, section heading and that page's other sentences about a facility or partner. The business's main address, its other addresses in Business Info and the towns it serves are fine. A town the page itself describes as another facility, a storage site or a partner ("storage in Warminster and New Britain through a partner") becomes a warning <b>For clarification</b> asking whether it is one of theirs, never a critical "left over from another client" with a replacement town. A town that contradicts the page and the business ("visit our Dallas location" with nothing about Dallas) is still critical. Only that page counts: a town described on one page is not approved on the others.</li>
<li><b>Does each page match its address</b>: the address is read first, then the page. On <span class="mono">/locations/nolanville-tx/ceramic-coating</span> the SEO title, H1, meta description and copy must be about <b>ceramic coating</b> in <b>Nolanville</b>. A title, H1 or description about another service (paint protection film on the ceramic page) is <b>critical</b>; copy that is mostly about another service is a warning. On a town's page, a title, H1 or description that names another of the website's towns and not its own ("Copperas Cove's top provider" on the Temple page) is <b>critical</b>. A page whose address names only a town (several services) is checked for the town only. The business's own name is taken out first, so "Harker Heights Ceramic Coatings" never counts as a town or a service. The AI then reads every page against its address too (service, town, business name, notes left in) and raises what the rules can't match word for word. For towns, it tells the shop's physical location (its address) from its service area, and knows which towns lie inside the county or region a page targets: “serving Willow Grove drivers” on a Montgomery County page is fine, “Visit our Willow Grove shop” without a shop there is critical, and ambiguous wording (“Detailing experts in Willow Grove”) is a warning, <b>location wording to confirm</b>, that starts as For clarification. For the service, it checks that the SEO title, H1, description and copy agree, with the address as a clue and the website's own pages and menu as the evidence of what the business offers (a detailer may also offer towing or storage: a page that is consistent about it is fine). When it cannot tell what a page is meant to offer, the item starts as <b>For clarification</b>. Business name slips in an <b>H1</b> or <b>SEO title</b> ("Ceramic Coating" for "Ceramic Coatings") are <b>critical</b>, even when Business Info carries both spellings. On a long page the AI reads only the <b>first part</b> (whole paragraphs, or up to the end of a sentence, never part of a word) and is told where the audit cut it. Every <b>note left in</b> or <b>unfinished sentence</b> it reports is <b>checked against the page's own paragraph</b> first: when the paragraph goes on after the quoted words ("When it comes to DIY detai…" on a page that says "DIY detailing costs…"), nothing is reported. A sentence that really stops on the page is an <b>unfinished sentence</b> (a warning, in the page's own words); <b>note left in the text</b> is only for real notes and placeholders ("confirm price with client", "insert image here", "TBD"), which stay critical. When a page's text cannot be checked, nothing new is reported for it, its earlier items stay as they were, and the scan notes name the page.</li>
</ul>
<p class="small">Still check by hand: business hours, prices, service areas, form recipients and text inside images.</p>`,
  },
  {
    id: 'bi-history', group: 'Checks', title: 'Business Info history and "Outdated" items', audience: 'all',
    html: `<p>Business Info isn't a permanent fact — it's a fact <b>as of a date</b>. A client changes their email and everything the audit knew yesterday quietly goes wrong: the old address still on the website looks like a detail nobody recognises, and the new one gets flagged as incorrect. Every scan now records what Duda says and what changed since last time, which lets the audit tell those two apart.</p>
<h3>Outdated</h3>
<ul>
<li>A website still showing something Duda no longer carries reads <b>"Still using the old phone number — Business Info was changed on 12 Aug 2026"</b>, with the current value as <b>Expected</b>.</li>
<li>These sit at a severity of their own, <b>Outdated</b>, between Critical and Warning. A chip appears above the audit items when a website has any, so a client-change sweep is one click.</li>
<li>A value that was <i>never</i> theirs stays <b>Critical</b> — we have no idea where that one came from, which is a different problem.</li>
<li>The item keeps its number, its comments and whatever status someone gave it. It only changes what it says about itself.</li>
</ul>
<h3>The history tab</h3>
<p><b>Reference data</b> → <b>Business Info history</b> lists every change with its date and what it was before, plus everything that is no longer official. It's kept against the Duda site ID, so it survives an audit being removed from the list and added again months later — which is exactly when it's worth having.</p>
<h3>Approvals look after themselves</h3>
<ul>
<li>An approval says "this value is correct for this website even though Business Info disagrees". The moment Business Info agrees, the approval has nothing left to do — it <b>retires itself</b>, and stays visible under <b>Approvals that retired themselves</b> so nothing vanishes silently.</li>
<li>The reverse is flagged, not removed: an approval for a value that has just <b>stopped</b> being official gets a note asking you to check whether it's still right.</li>
</ul>
<p class="small muted">History starts from the next scan of each website. Until a website has been scanned twice, there's nothing to compare against and everything behaves as it always did.</p>`,
  },
  {
    id: 'fonts', group: 'Checks', title: 'Fonts used on the website', audience: 'all',
    html: `<p>On a scanned website, open <b>Reference data</b> and click the second tab, <b>Fonts used on the website</b>. It sits beside <b>Business Info</b> because it is the same kind of thing: the reference the audit is judged against.</p>
<ul>
<li><b>The website's fonts</b> — one card per font, saying what it dresses (Body text, Heading 1–6), where it's loaded from, and how many places use it. Read from the website's own design settings, so it's the design's answer, not a guess.</li>
<li><b>Not part of the design</b> — fonts that turned up on the pages but aren't in the settings. Usually a pasted widget or a leftover from a template. Nothing here means the website is consistent.</li>
<li>The places using them are <b>audit items</b>, each naming the exact text. <b>Show them in Audit items</b> filters the list below to Design.</li>
</ul>
<h4>Weights are not separate fonts</h4>
<p>An uploaded typeface is served by Duda one weight at a time, each with the weight in its file name — <b>BarcolaExpanded-Bold</b>, <b>BarcolaExpanded-SemiBold</b>, <b>BarcolaExpanded-Medium</b>. Those are <b>one typeface</b>, not three. The tab shows a single card for it with <b>Weights: Bold · SemiBold · Medium</b> underneath, and nothing is flagged for using a heavier weight of a font the design already uses.</p>
<p>Audit items name the <b>family</b> — "Title in Magistral, which is not one of the website's fonts". So approving a typeface under <b>Business Info → ＋ Add or exclude a value → Typeface</b> covers <b>every weight of it</b>, whichever weight you happen to type in.</p>
<p class="small muted">A website with no global font settings to read (rare) falls back to the home page: its H1 sets the font for titles, its paragraphs set the font for body text. The tab says which of the two it used.</p>`,
  },
  {
    id: 'photos', group: 'Checks', title: 'Pictures used more than once', audience: 'all',
    html: `<p>A website where the same photo turns up in the hero, on a service page and again in the footer looks thrown together. So every picture is fingerprinted and a photo used in more than one place becomes a single audit item that names <b>every place it is used</b>.</p>
<h4>What counts as the same photo</h4>
<ul>
<li>The fingerprint comes from the <b>pixels</b>, not the file name — so the same photo <b>uploaded twice under different names</b> is caught, and so is the same photo saved at a different size or quality.</li>
<li>Both <b>&lt;img&gt; images and CSS background images</b> are read. On a Duda site most heroes and section banners are backgrounds, so an image-tag-only check would miss most of the photos.</li>
<li>"Place" means the <b>element</b>, not the number of times it was seen. A header photo appears on every page and on three devices; that is one place.</li>
<li><b>The item lists every place it found the photo</b> — the part of the page, the element, and the pages that element is on — right on the audit row, each with its own <b>👁 Show on page</b>. Open the item to see them all when there are more than four.</li>
</ul>
<h4>What is deliberately left alone</h4>
<p>Design elements are supposed to repeat. A picture is set aside when it is:</p>
<ul>
<li>a <b>vector graphic</b> (.svg), or named like a design element — icon, logo, pattern, texture, divider, badge, arrow and so on;</li>
<li>a <b>tiled background</b>, which is a pattern by definition;</li>
<li><b>smaller than 150px</b> on either side;</li>
<li><b>mostly transparent</b>, which is how logos and cut-out graphics are saved;</li>
<li><b>too flat</b> — a photograph has thousands of slightly different colours and plenty of edges, a graphic has a handful of flat ones.</li>
</ul>
<p>None of those is a guess you have to take on trust: open <b>Reference data → Pictures on the website</b> and every picture set aside is listed with the reason. If something there looks wrong, mark an item <b>False alarm</b> and say so — that is exactly what the report queue is for.</p>
<h4>When the repeat is on purpose</h4>
<p>Plenty of clients have one signature shot they want everywhere. Approve it under <b>Business Info → ＋ Add or exclude a value → Picture</b>, by file name or full address, and it stops being flagged on that website. Approving one name covers the photo however many times it was uploaded.</p>
<p class="small muted">Pictures are fingerprinted once and remembered, so a rescan downloads nothing, and a stock photo already seen on another website is recognised immediately.</p>`,
  },
  {
    id: 'verify', group: 'Checks', title: 'Verify on live site', audience: 'all',
    html: `<p>Scans read the editor's <b>preview</b>. Fixes only reach the real website when it's <b>published</b> in Duda. The <b>Live site check</b> box on a website's page confirms that.</p>
<h4>What it checks</h4>
<ul>
<li>It scans the <b>published website</b> (the live domain) again, every page, on Desktop, Tablet and Mobile.</li>
<li>It then looks only at the items marked <b>Done</b>: is each one also fixed on the live site?</li>
<li><b>Open</b>, <b>On hold</b>, <b>For clarification</b> and <b>False alarm</b> items are <b>not</b> checked.</li>
</ul>
<h4>How to use it</h4>
<ol>
<li>Fix items in the Duda editor and mark them <b>Done</b>.</li>
<li><b>Publish</b> the site in Duda. The box shows the live domain and when it was last published.</li>
<li>Click <b>🌐 Verify N Done items</b>. The button is greyed out while nothing is marked Done.</li>
</ol>
<h4>Reading the result</h4>
<p>The result is a row of counts, and each Done item is in exactly one of them. <b>Show item numbers</b> opens the full lists.</p>
<ul>
<li><b>✓ fixed on live site</b>: really gone from the published website.</li>
<li><b>⚠ still on live site</b>: the item numbers are shown right away, with <b>Reopen these</b>, because this one needs action.</li>
<li><b>⏳ waiting for publish</b>: marked Done after the last publish, so the fix can't be live yet. Publish, then verify again. These are never offered for reopening.</li>
<li><b>? couldn't check</b>: the AI was busy for an AI-flagged item. Try again later.</li>
<li><b>• not checked yet</b>: marked Done since the last live check.</li>
</ul>
<p>When every item is Done or False alarm, the box says <b>🎉 All items are cleared</b>. The result is saved on the page and in the Activity log. Only one live check or scan per website runs at a time.</p>`,
  },
  {
    id: 'approved', group: 'Checks', title: 'Our additions and exceptions', audience: 'all',
    html: `<p>Business Info comes from Duda and is <b>never edited here</b> — what Duda says is what the page shows, and every scan takes it fresh. Editing a local copy would quietly become a second source of truth and force a "yours or Duda's?" decision on every rescan.</p>
<p>Instead there's a layer beside it, under <b>Reference data → Business Info</b>, owned by your team and <b>never touched by a rescan</b>. It works both ways.</p>
<h3>Correct for this website</h3>
<ul>
<li>A value the client really uses that Duda doesn't carry: a second shop line, an owner's personal email, a social account, or a <b>typeface</b> a designer chose on purpose.</li>
<li>It's never flagged again, on this website only.</li>
<li>Approving it <b>closes the open items that flagged it</b> — see below.</li>
</ul>
<h3>Not correct for this website</h3>
<ul>
<li>The opposite: a value Duda <i>does</i> carry that shouldn't appear on the client's site. The classic is <b>your own agency email</b> sitting in a client's Business Info — Duda calls it truth, and it's a bug if it reaches their website.</li>
<li>It's struck out of the reference at scan time, so the ordinary checks flag it. Duda's copy on screen still shows it, struck through, so you can see both what Duda says and what you've decided.</li>
</ul>
<h3>What happens to items that already flagged it</h3>
<ul>
<li>Before you save, it tells you <b>how many open items will close</b> and lets you see them.</li>
<li>They close as <b>False alarm</b> with the reason written on the item: "Closed automatically: (610) 349-8299 was approved as correct for this website by Euch — Second shop line, confirmed with the owner."</li>
<li>They're <b>kept and reversible</b> — reopen one if the decision turns out to be wrong — and they stay out of the admins' False alarms review list, because there's nothing to learn about the check.</li>
</ul>
<h3>Rescans</h3>
<p>Nothing to reconcile and nothing to confirm. Duda's copy refreshes, your layer stays. The only automatic change is one that was already there: an <b>approval</b> whose value later becomes official in Business Info retires itself, since it has nothing left to do. An <b>exception</b> never retires — it exists precisely because Duda still carries the value.</p>
<p class="small muted">Every entry records who added it, when, and why, and keeps a history of changes. Removing one puts the value back to being checked normally from the next scan.</p>`,
  },

  {
    id: 'content', group: 'Live DR Sites', title: 'Auto audit: super critical errors on live websites', audience: 'all',
    html: `<p>The <b>auto audit</b> reads every <b>published</b> website the way a visitor does — every page in its sitemap, <b>blog posts included</b> — and compares it with its <b>Business Info</b>. It catches the mistake that loses customers: <b>another business's</b> contact details on a client's live website, usually in a blog post or section copied from another site. It never adds websites to Audits by itself.</p>
<h4>What it looks for</h4>
<ul>
<li><b>Super critical (contact info)</b>: a 📞 phone number, ✉️ email, 📍 street address or map, 🏷 business name (copyright line, or the business data Google reads) or 🔗 social account (Facebook, Instagram, YouTube, TikTok, X, LinkedIn, Yelp, Pinterest) that is not theirs. "Share this page" buttons are ignored. A link to a <b>video or post</b> (a YouTube video, a Facebook video, an Instagram post) names no account: for a YouTube video the app asks YouTube whose channel it is on. Their own channel (Business Info's YouTube, or their business name) is fine; another channel is a warning that names it.</li>
<li><b>Check</b>: a town and ZIP on their own that are not theirs — often just an area they serve.</li>
<li><b>Check</b>: their own details that are simply missing from Business Info: an email at the website's own domain, or a second phone listed next to theirs in Google's business data. Add them to Business Info.</li>
<li><b>Check</b>: a page's Google business data that uses the page's title as the business name ("Ceramic Pro Gold Package"): their own data, filled in wrongly, not another business.</li>
<li><b>Check</b>: 🧩 <b>Local Business Schema not enabled</b> — the home page gives Google no business details. Turn it on in Duda, in the site's Business Info. (A page's "Service" data names the service, such as "Paint Protection Film", and is never taken for the business name.)</li>
</ul>
<p>Anything approved as correct on the website's audit (its <b>Business Info exceptions</b>) is respected, and anything struck out of Business Info there is treated as not theirs.</p>
<h4>DR Websites: the Auto audit column</h4>
<ul>
<li><b>✓ Auto audit done</b> with the date and time, then <b>⚠ Super critical (contact info)</b> with how many of each kind (📞 2 phones · ✉️ 1 email…), or <b>No contact info problems</b>.</li>
<li><b>↻ Republished · queued</b>: published again since; it is read again automatically and what is shown is from before.</li>
<li><b>Not yet</b> / <b>Could not read</b>. The <b>Auto audit</b> filter lists any of these, and the line at the top shows how far it has got.</li>
</ul>
<h4>The status panel (top of DR Websites)</h4>
<ul>
<li>A coloured dot and one line saying what it is doing <b>right now</b>: <b>Reading now</b> (which website, which page, for how long, and in whose open app), <b>Taking a break</b> (why, with a countdown and the time it carries on), <b>waiting to be read</b>, <b>Idle</b> (with when it next runs), or <b>Paused</b> (by whom, since when).</li>
<li>The counts: read, could not be read (and why, in groups), waiting; <b>Next up</b>; and the <b>Latest</b> results as they happen. It refreshes itself every 10 seconds while the auto audit is busy.</li>
<li>When the websites' servers refuse us or Duda asks us to slow down, it takes a break (5 minutes, then longer if it happens again) and <b>marks nothing as failed</b>; it carries on with the same website afterwards.</li>
<li>Admins: <b>Retry the N that could not be read</b> tries all of them again now, and <b>Pause</b> / <b>Resume</b>.</li>
</ul>
<h4>When a website is added to Audits</h4>
<ul>
<li>What the auto audit found arrives in the audit as <b>audit items</b>, in the category <b>Auto audit (live website)</b>, each saying when it was found, when it was last checked, and the live pages it is on.</li>
<li>They stay in step after every publish: a new one is added, one no longer on the live website <b>closes itself as Done</b>, one that comes back reopens. A rescan leaves them alone (it reads the Duda preview, not the live website).</li>
<li>Marking one <b>False alarm</b> tells the auto audit too, so it is not reported again for that website.</li>
<li>The audit row on Audits shows <b>🔎 Auto audited</b> with the date and time.</li>
</ul>
<h4>Republished since the last scan</h4>
<p>When Duda says a website on Audits was published after its last scan, Audits shows <b>↻ Republished: rescan</b> (and a <b>Republished since scan</b> filter), and the audit page says so with a <b>Rescan now</b> button, so the audit items are confirmed still there and anything new is caught.</p>
<h4>On a website's profile</h4>
<p>An <b>Auto audit</b> card on the Overview and a <b>🔎 Auto audit</b> tab with each finding, what it says, and links to the exact pages. <b>Not a problem</b> remembers a value that is right for that website (Undo is underneath); <b>↻ Check now</b> reads it again on the spot.</p>
<h4>When it runs</h4>
<ul>
<li>A website is read once, then <b>again only after it is published</b>, and once a month in case Business Info changed.</li>
<li>It runs once a day by itself, and while anybody on the team has the app open it carries on a few websites at a time in the background (only one browser reads at once).</li>
<li>Only the findings are kept (at most 25 per website), never the pages, so it does not fill the database.</li>
</ul>
<h4>Critical auto audit alerts (admins)</h4>
<p>On by default, on the bell, as a pop-up and on Slack. Each admin can switch them off under <b>Notifications → Critical auto audit alerts</b>.</p>
<ul>
<li>🚨 <b>CRITICAL ERRORS FOUND!</b> once a day: every website with new super critical errors, each with its name, what was found (<i>5 phone numbers incorrect · 1 incorrect business name found · and 5 more!</i>) and a link to its audit items (or its auto audit findings when it is not on Audits).</li>
<li>The same message at once when a website that was fine is <b>published with</b> one.</li>
</ul>
<p class="small muted">Admins can pause the auto audit from the line at the top of DR Websites.</p>`,
  },

  {
    id: 'live', group: 'Live DR Sites', title: 'Live DR Sites', audience: 'all',
    html: `<p><b>Live DR Sites</b> lists every <b>published</b> website in the Duda account, so you can pick what to audit. A second tab, <b>Not published yet</b>, lists the websites still in build — the ones clients are reviewing and commenting on, which never appeared anywhere before. It starts on the ones <b>with comments</b>, and can also show those in Audits, or every unpublished website. Any website we are receiving comments for appears here even when Duda's own draft list leaves it out (it says so on the row). Both tabs have a <b>Comments</b> column.</p>
<ul>
<li>The list refreshes automatically every 6 hours. <b>↻ Pull from Duda</b> refreshes it now. <b>Last pulled</b> shows when and by whom.</li>
<li>Search and filter by name, site ID or domain, audited / not audited and domain health. Sort by newest publish, name or domain problems.</li>
<li><b>Audit this website</b> adds it to Audits and starts the scan. Already audited sites show a link to their audit.</li>
<li><b>Editor ↗</b> opens the site in the Duda editor (following your White-label / Duda setting).</li>
<li>Business names fill in automatically the first time.</li>
</ul>
<h4>Domain health (🌐 Check domains)</h4>
<p>Opens each site's custom domain to check it really shows this website.</p>
<ul>
<li><b>Working</b>: loads normally (redirects on the same domain are fine).</li>
<li><b>Redirects</b>: sends visitors to a different domain.</li>
<li><b>Shows unrelated content</b>: loads a spam, gambling or parked page. Fix the domain before auditing (this needs the customer).</li>
<li><b>Not pointing to this website</b>: the domain loads something else; its DNS may point to another host.</li>
<li><b>404 Not found</b>, <b>Not responding</b>, <b>Connection refused</b>, <b>Could not open</b>: the domain has a technical problem.</li>
<li><b>No custom domain</b>: the site only has its Duda address.</li>
</ul>
<p>Each check also reads things that still work today but need somebody before they stop working. Hover the badge to see them:</p>
<ul>
<li><b>Domain registration</b>: when the client must renew the domain with their registrar (and which registrar). Shown as <b>⚠ Domain expires in N days</b> from 60 days out, and in red <b>Domain EXPIRED</b> once it has lapsed. Some country domains don't publish a date; those are counted as <b>Expiry unknown</b>.</li>
<li><b>Speed</b>: <b>⚠ Slow</b> when the home page takes more than 6 seconds to answer.</li>
<li><b>Security certificate</b>: shown as <b>ⓘ Certificate: N days left</b> for information only. Duda issues and renews certificates by itself, so a certificate is <b>never a problem</b>, never counted in Domain problems and never alerted.</li>
</ul>
<p>The <b>Domain expiring or expired</b> filter lists the registrations running out. Every live domain is checked <b>once a day automatically</b>, whether or not anyone has the app open, and again whenever Duda reports the website's domain changed.</p>
<h4>🌐 Domain monitoring (on Trends)</h4>
<p>A row of cards at the top of <b>Trends</b>. Click a card to list the websites behind it; click it again to close the list.</p>
<ul>
<li><b>Domain expiring</b>: registrations ending within 60 days, with how many are already expired, within 7, 30 and 60 days. <b>Always the current picture</b>; the date range does not change it.</li>
<li><b>Redirected issue</b>: the domain no longer shows this website (it sends visitors elsewhere, or loads something else). <b>Follows the date range</b>: it counts problems that started in the range, plus any still happening now.</li>
<li><b>Domain down</b>: the site doesn't load (DNS, errors, no answer). Follows the date range the same way.</li>
<li><b>Domain unpublished</b>: websites with a custom domain that were switched off in the range, and how many are still off.</li>
<li><b>Expiry unknown</b>: domains whose registry publishes no renewal date, so they can't be watched for renewal.</li>
<li><b>Certificate ending</b>: information only, since Duda renews it.</li>
</ul>
<p>Domain history is recorded from the day this started, with problems already open counted from when they were first seen.</p>
<h4>Domain alerts (admins)</h4>
<p>Admins are told, on the bell, as a pop-up and on Slack. Urgent ones start with 🚨.</p>
<ul>
<li>🚨 A domain that <b>worked</b> on its last check <b>goes down</b> or <b>stops showing the website</b>. It is checked a second time a few seconds later first, so a one-off blip is never reported.</li>
<li>🚨 A website <b>launched in the last two weeks</b> whose domain doesn't work.</li>
<li>✅ A domain that was reported broken <b>works again</b>.</li>
<li>⚠️ A <b>domain registration</b> running out: told at 60, 30, 14, 7, 3 and 1 days, in red from 7 days. 🚨 The moment it <b>expires</b>, then a reminder every 3 days until it is renewed.</li>
<li>📋 One <b>Daily domain report</b> each morning listing everything still open (expired, expiring, down, showing another site). Nothing open means no report.</li>
</ul>
<p>Security certificates are not alerted at all. Problems that were already there are not reported again. When more than three arrive at once they come as one message. Clicking an alert opens Live DR Sites on that website. Each admin can switch these off under their account → Notifications → <b>Domain problems on live websites</b>.</p>
<h4>📈 Trends</h4>
<p><b>DR Websites</b> in the menu holds four tabs: <b>Live DR Sites</b> (the list), <b>Not published yet</b>, <b>📈 Trends</b> and <b>🏆 Leaderboards</b>.</p>
<h4>🏆 Leaderboards</h4>
<p>Which websites had the most, for <b>This week</b>, <b>This month</b>, <b>This year</b>, <b>Last 30 days</b> or your own dates, with 🥇🥈🥉 for the top three. Click a website to open its profile.</p>
<ul>
<li><b>Most enquiries</b>: real form submissions (junk left out). Needs the analysis database that Lead analysis uses.</li>
<li><b>Most client comments</b>: comments clients left in the Duda editor; the team's own are not counted. (Duda's index keeps the latest ten comments of each conversation, so a very long thread counts its latest ten.)</li>
<li><b>Most client tickets</b>, <b>Most updated</b> (re-published the most times), <b>Fastest launches</b> (days from created to live) and <b>Most domain problems</b>.</li>
</ul>
<p>Numbers are kept for 30 minutes; <b>↻ Reload</b> counts again.</p>
<h4>📈 Trends</h4>
<p>The <b>Trends</b> tab shows how the account is growing.</p>
<ul>
<li><b>Range</b>: last 30 or 90 days, last 12 months, this year, all time, or your own dates. <b>Weekly / Monthly / Yearly</b> sets one point per week, month or year.</li>
<li><b>Only websites with a custom domain</b> (on by default) leaves out websites that only have a Duda address, such as tests and demos.</li>
<li><b>Launched</b>: first published, from Duda's own dates, so it goes back to the very first website.</li>
<li><b>Re-published</b> counts live websites updated at least once in the range; <b>Not updated</b> counts live websites with <b>no</b> publish since the start of the range (so it follows the range you pick). They are two sides of the same question.</li>
<li><b>Unpublished</b>, <b>Came back</b> (published again after being unpublished) and <b>Re-published</b> (a live website updated): recorded as they happen, from the day the Duda connection was made. Earlier periods show as not recorded rather than as zero. A website deleted outright is still noticed, by comparing each pull of the list with the last one.</li>
<li><b>Live websites over time</b> is an estimate: a website that left before records began counts as live until its last publish.</li>
<li><b>Days to launch</b>: the median days from a website being created in Duda to going live. <b>Audited before launch</b>: of the websites launched in the range, how many were added to Audits before they went live.</li>
<li>Hover a chart for the numbers; click a period to list the websites behind it. <b>Show as table</b> gives every number.</li>
<li><b>Domain health right now</b>: click a bar to open those websites on the list.</li>
<li><b>Domain monitoring</b> cards sit above the numbers; see <b>Domain monitoring (on Trends)</b> above.</li>
</ul>
<h4>Published, not yet, or gone</h4>
<p>Duda keeps two lists — the websites that are <b>published</b> and the ones still <b>drafts</b> — and the Audits page reads both, because most audits happen <b>before</b> a website launches.</p>
<ul>
<li>In the published list — nothing is shown. Normal.</li>
<li>In the draft list — <b>Not published yet</b>, in grey. That is the expected state for a pre-launch audit and is not a problem: every check works as usual, and only <b>Verify on live site</b> needs the website published first.</li>
<li>In neither — <b>Not found in Duda</b>, in orange. It looks deleted or moved to another account. The audit is kept for reference.</li>
</ul>
<p>The <b>Live or not</b> filter on Audits has an entry for each, with a count.</p>`,
  },
  {
    id: 'whatsnew', group: 'More', title: "What's New", audience: 'all',
    html: `<p>The <b>light-bulb</b> button (top left) <b>glows</b> when there's an update you haven't read.</p>
<ul>
<li>Click the light bulb → <b>What's New</b>.</li>
<li>Each note says what changed and, under <b>Where to find it</b>, the steps to try it. Some have a button that takes you straight there.</li>
<li>Notes you haven't seen are marked <b>New</b>. Opening the list clears the glow.</li>
</ul>`,
  },
  {
    id: 'suggest', group: 'More', title: 'Suggestions and False alarms', audience: 'all',
    html: `<p><b>Suggest a feature</b> (in the light-bulb menu, top left, and on About) sends an idea to the app owner. You can follow what happens to it under <b>My suggestions</b>.</p>
<h3>A False alarm is a bug report against a check</h3>
<p>When you mark an item <b>False alarm</b>, the reason you type is not filed away somewhere — it is a report saying <i>this check got it wrong</i>, and it is the most useful thing the app ever learns about itself. So it is treated like a task, and you stay part of it.</p>
<ul>
<li>Your reason is posted as a <b>comment on the audit item</b>, so the next person to open it reads why it was dismissed.</li>
<li>The item shows <b>you reported this as a false alarm</b> with its current status, and the audit list carries a small <b>Reported:</b> chip, so nobody re-does the argument.</li>
<li><b>My false alarms</b> (in the light-bulb menu) lists everything you have reported and where each one got to.</li>
<li>When an admin moves it you are <b>told</b> — bell, desktop, Slack and email — <b>with their note</b>, not just a status.</li>
<li>You can <b>reply</b> on your own report. If you think the verdict is wrong, say so; the admins are told.</li>
</ul>
<h3>The statuses</h3>
<table class="help-table"><tbody>
<tr><td><b>New</b></td><td>Nobody has looked at it yet.</td></tr>
<tr><td><b>Checking</b></td><td>An admin is investigating.</td></tr>
<tr><td><b>Audit Adjusted</b></td><td>The check really was wrong and has been fixed. <b>Every website scanned before that moment</b> is flagged for a rescan and its affected items are marked — see <a href="#/help/scan">Scanning and rescanning</a>.</td></tr>
<tr><td><b>True False Alarm</b></td><td>You were right that it isn't a problem here, but the check was right to look — it catches real ones elsewhere, so it stays as it is.</td></tr>
<tr><td><b>Won't change</b></td><td>Noted, and the check is deliberately being left alone. The note says why.</td></tr>
<tr><td><b>Not a false alarm</b></td><td>The other direction: the check was right and the item is real work. <b>The audit item goes back to Open</b>, the reason is written on it so nobody re-closes it for the same reason, and the person who reported it is told why.</td></tr>
</tbody></table>
<p class="small muted">Admins are asked for a note on every move except back to New, because "True False Alarm" with no explanation tells the person who reported it nothing.</p>
<h3>For admins</h3>
<ul>
<li><b>False alarms</b> in the light-bulb menu is the full queue. It opens on <b>New + Checking</b>.</li>
<li><b>Most reported checks</b> at the top groups the open reports by check, so the one worth fixing next is the one at the front.</li>
<li><b>📋 Copy open items as text</b> exports them, reasons and notes included.</li>
<li>Anyone in the thread can write on a report — you, the person who reported it, and anyone who has already written on it. Each note reaches the others and is copied onto the audit item.</li>
<li>Every move and every note is written to the website's <b>Activity log</b>, so the triage is part of the website's history rather than something that happened somewhere else.</li>
<li>Clicking a <b>False alarm</b> notification opens the queue <b>on that report</b> — it is scrolled to, outlined, and its notes are already open. If a filter would have hidden it, the filter gives way rather than showing you an empty list.</li>
</ul>
<h3>Somebody closed a real item as a False alarm</h3>
<p>It happens. Open the item, read the reason, and if you disagree, set the report to <b>Not a false alarm</b> with a note saying what you found. The audit item goes back to <b>Open</b>, your note is on it, and they are told — so it is a conversation with a record, not a silent reversal. You can also simply set the item's status back to <b>Open</b> yourself from the item; the report is then marked as changed back.</p>`,
  },
  {
    id: 'admin-tools', group: 'More', title: 'Admin tools', audience: 'admin',
    html: `<ul>
<li><b>Activity</b> (light-bulb menu): everything that happened across the app, with filters.</li>
<li><b>Suggestions → False alarms</b>: every item someone marked False alarm, with their reason. Set each to <b>New</b>, <b>Ongoing</b>, <b>Done</b> or <b>Skip</b>, add notes, and jump to the item.</li>
<li><b>Suggestions → Feature suggestions</b>: ideas from the team.</li>
</ul>`,
  },
  {
    id: 'exceptions', group: 'Audits', title: 'Audit exceptions — what is not checked, and why', audience: 'all',
    html: `<p>Some things are meant to be different. A dealer's website carries the manufacturer's landing pages (XPEL, 3M…), which show the <b>manufacturer's</b> phone, email and social accounts; a business may have a second location's address. Audit exceptions stop the audit raising those as mistakes.</p>
<h3>One website (anyone)</h3>
<p>Every audit has a <b>🚫 Audit exceptions</b> tab (also the button at the top of the audit). Two kinds:</p>
<ul><li><b>Whole website</b>: contact info that is right anywhere on this website — a phone, email, address, city, state, business name or social link.</li>
<li><b>Specific pages</b>: tick them in the list of the website's pages from the last scan (each with its title and how many audit items it has), or type a path or a pattern (<b>*</b> means "anything": <span class="mono">/xpel-*</span>, <span class="mono">*ppf*</span>) and see at once which pages it matches and what not to check on them: <b>Contact info</b>, <b>Meta</b>, <b>Heading tags</b>, <b>Content</b> (spelling, grammar, placeholder text) or <b>Links and buttons</b>.</li></ul>
<p>Pages and values are added one at a time with <b>+ Add</b> (or Enter) and show as chips; ✕ removes one. A <b>reason</b> is required. From an audit item, <b>🚫 Exempt this page…</b> or <b>🚫 Exempt this phone on the whole website…</b> fills the form in for you.</p>
<h3>Every website: exception sets (admins)</h3>
<p><b>Settings → 🚫 Audit exceptions</b>. A set has a name (<b>XPEL Landing Page</b>), pages on any website with what not to check there, and contact info that is fine anywhere on any website (footers and blog posts included), plus a reason. Sets apply to the daily auto audit of the live websites too.</p>
<h3>Preview first, then exempt</h3>
<p><b>👁 Preview affected items</b> shows exactly what changes before anything is saved: for one website, a table of the audit items (number, description, page, <b>Check ↗</b> link); for a set, every affected website with its status, who has it and how many items — open a website to see its items, each linked. Only then does <b>Exempt</b> (or <b>Save</b>) switch on; change anything and it asks for a new preview. Removing an exception first lists what will come back as <b>Open</b>.</p>
<h3>What happens to the items</h3>
<p>Items an exception covers become <b>Exempt</b>: closed, greyed out, saying which exception covers them, who added it and why. They are not deleted; remove or change the exception and they come back at once. A status somebody set by hand (Done, False alarm, On hold…) always wins. A web-designer credit or a hidden link is never exempted.</p>
<h3>Who did what</h3>
<p>Every exception keeps its history (added, changed, by whom, when, why) and the same lines are in the audit's <b>Activity log</b>, removals included. Changes to sets are in the app's activity log and in each set's history.</p>`,
  },
  {
    id: 'autoresults', group: 'Audits', title: 'Auto audits page — what the automatic checks found', audience: 'all',
    html: `<p><b>Auto audits</b> in the left menu (under Websites) lists what the automatic checks found on the live websites. It is kept apart from the <b>Audits</b> tab, which is for audits the team scans by hand.</p>
<ul><li><b>🔎 Business Info</b>: every website where the Business Info check found another business's phone, email, address, name or social account, or Google business data that does not match. Critical ones first. Filter by kind and severity, or search by website or value.</li>
<li><b>📷 Editorial photos</b>: every website showing a Shutterstock photo licensed for editorial use only, with the photo, the page it is on and a link to it on Shutterstock.</li>
<li><b>🌐 Domains</b>: live custom domains that are not working.</li>
<li><b>📭 Forms gone quiet</b> and <b>🔍 SEO websites</b>: links to where those results live (Lead analysis, and the SEO websites' own full audits).</li></ul>
<p>Each website shows when it was last read and links to its <b>Website profile</b> and, when the website also has an audit, to <b>Its audit</b>. <b>Not a problem</b> (needs permission to edit live website content) takes a finding off for that website, and it is not reported again.</p>
<p>The settings (what each auto audit checks, when, and its notifications) are in <b>Settings → 🤖 Auto audits</b>.</p>`,
  },
  {
    id: 'autoaudits', group: 'Audits', title: 'Auto audits — checks that run by themselves', audience: 'all',
    html: `<p><b>Settings → 🤖 Auto audits</b> lists every check that runs by itself on every website, one row each, with whether it is on, when it last ran, the last website it read, when it runs next, and who is told. Admins can change them; everyone with DR Websites can see them. The <b>⚙ Settings</b> button on the DR Websites auto audit panel opens it too.</p>
<ul><li><b>🔎 Business Info check (live websites)</b>: every published website read like a visitor reads it and compared with its Business Info (another business's phone, email, address, name or social account). A website is read again as soon as it is published, and after a set number of days regardless.</li>
<li><b>📷 Editorial stock photos</b>: every published website checked for Shutterstock photos licensed for editorial use only (Settings → 📷 Editorial photos), by the ID in the file name and by look (using the fingerprints made when the website was audited), including every slide of a slider, gallery pictures and hidden sections. It runs in the same reading as the Business Info check, so it costs no extra visits. Switching it on, or adding photos to the list, reads every website once more, after the websites that are due anyway. What it finds becomes audit items on the website's audit (when it has one) and has its own message.</li>
<li><b>When they run</b>: the Business Info check and the editorial photo check read websites <b>around the clock</b>: every 10 minutes while websites are waiting (Business Info check → <b>Keep reading around the clock</b>; when it is off, only while anyone on the team has the app open and at the daily run). Their rows say what is happening now: reading a website, how many are waiting, or <b>taking a break</b>. All websites are on Duda's servers, which refuse connections when asked too fast; when that happens the reading pauses (5, 10, 20, 40 minutes, at most an hour) and carries on by itself. <b>Reading speed</b> (Business Info check settings) sets how gently it reads: Gentle (default), Slow (if it keeps taking breaks) or Fast.</li>
<li><b>Published lately, and who published</b>: the Business Info and Editorial photos tabs start with every website published in the last 7 days, in three lists: <b>Published, read again after N quiet hours</b> (waiting for its publishing to settle; only while the opt-in check is on, which sets the hours), <b>In line to be read now</b>, and <b>Read again after their publish</b>. Each says who published it, taken from Duda's own publish notice. Each website card shows "Published … by …", and the Domains tab has a Last published column and the same list. Publishes from before this change may show "someone (not recorded)".</li>
<li><b>📝 Opt-in form blocking submissions</b>: every form on every published page (not the blog) is checked for a Submit button wrongly nested inside the opt-in field. Our Pathfinder widget adds hidden UTM fields just before Submit, so on a form it tracks they land inside the opt-in and the form cannot be submitted. <b>Critical</b>: Submit inside the opt-in on a form Pathfinder tracks (likely not submitting), or a form with no Submit button. <b>Warning</b>: Submit inside the opt-in on a form Pathfinder does not track yet (breaks once tracked). <b>Info</b>: Pathfinder v19+ works around it. The same form on many pages (a footer form) is one row listing the pages. A page that fails twice is "Could not check", never a pass. It rides on the Business Info reading (no extra visits, read only: no form is submitted), also on websites without Business Info. It starts <b>off</b>: open its row and use <b>Test one website</b> (every page and form of one website, nothing saved), then switch it on; every website is then read once more. Results: <b>Auto audits → 📝 Opt-in forms</b>: how many websites are checked out of all of them, the one being checked now, the next in line, the websites waiting after a publish, the websites checked (Clean / With problems / Could not check fully / All, with a search box), then the forms with a problem, Critical first, with a CSV. The tab refreshes itself every minute. Each website's auto audit panel shows its own forms. <b>After a publish</b>: once every website has been checked, a website published again (the whole website or any page) is read again after 4 hours with no further publish, so a burst of publishes is read once (Settings: the hours; the Business Info check shares the reading and waits too). Forms in popups or added by JavaScript may not be in the page HTML.</li>
<li><b>🌐 Domain monitoring</b>: every live custom domain opened once a day.</li>
<li><b>📭 Forms gone quiet</b>: websites that usually get enquiries and suddenly have had none.</li>
<li><b>📣 Online presence</b>: Google Business Profile, Facebook and other profiles compared with Business Info, about once a month per website.</li>
<li><b>🔍 SEO websites</b>: websites with the Duda label "SEO Customer" get a full audit some hours after each publish (4 by default), in the team's scan line. Its <b>priority</b> decides how it shares the time with the reading above while websites are still waiting to be read (after switching the editorial photo check on, say): <b>mix them in</b> (one SEO website after every few websites read, 5 by default), <b>wait</b> (no SEO website until every website has been read), or <b>SEO websites first</b>.</li></ul>
<h3>Auto audits and the Audits tab</h3>
<p>The Audits tab is for audits the team scans by hand. By default the Business Info and editorial photo checks add what they find as audit items <b>only to audits an auto audit made</b> (the SEO websites); a website audited by hand keeps its findings on DR Websites instead (Business Info check → <b>Add what it finds as audit items</b> changes this: every audit, or none). On the Audits tab, auto-audited audits carry a <b>🤖 Auto audited</b> tag, and the <b>Audited</b> filter shows only those, or only the ones audited by hand.</p>
<h3>Each auto audit's settings</h3>
<p>Click a row. <b>What it checks</b> is a list of groups (Contact details, Business name…); open a group and tick or untick each specific check. <b>Schedule</b>: the days it runs (the time is fixed: the daily run, shown in your time) and its own options (how often a website is read again, pages per website, the thresholds for "quiet", websites a day…). <b>Notifications</b>: on or off; when (at once, and/or one daily report); who is told (all admins, or the people you tick); and the <b>message format</b>: the headline, the line for each website and an optional last line, with words in braces filled in ({name}, {problems}, {link}, {websites}…; click one to add it). The <b>preview</b> shows the message exactly as it will be sent, for a made-up website, and <b>Send me a test</b> sends it to you. Each person still chooses in Your notifications whether it reaches their bell, pop-ups or Slack. <b>Run now</b> starts the Business Info / editorial reading or the forms-gone-quiet message straight away.</p>
<p>Your own notifications (a scan you started finishing, items assigned to you) are not auto audits: they are in <b>Your notifications</b>.</p>`,
  },
  {
    id: 'stock', group: 'Audits', title: 'Editorial stock photos — Shutterstock images a business may not use', audience: 'all',
    html: `<p>Some Shutterstock images are licensed for <b>editorial use only</b> (news and commentary). They may not be used to promote a business, so they must not be on a client's website. The audit reports one as <b>Stock photo licensed for editorial use only</b> (critical when visitors see it, a warning when it is hidden), with every place it is used and a link to it on Shutterstock.</p>
<h3>How a picture is recognised</h3>
<ul><li><b>By file name</b>: a picture that still carries its Shutterstock ID (<span class="mono">shutterstock_2530975229.jpg</span>, or a Shutterstock preview such as <span class="mono">…-260nw-2669861029.jpg</span>) is matched against the list.</li>
<li><b>By how it looks</b>: every photo on the website is fingerprinted for the duplicate-photo check anyway; a photo whose fingerprint matches an image on the list is reported too, so a renamed, resized or re-saved copy is still caught. The item says which way it was recognised; when it was by look, compare the two before replacing it. A copy that was heavily cropped or edited may not match.</li>
<li><b>New IDs</b>: an ID in a file name that is not on the list is looked up on Shutterstock once. Editorial images have a place and a date in their title (\u201cVinnytsia, Ukraine \u2013 August 04, 2025: \u2026\u201d); when Shutterstock marks it editorial it joins the list. When Shutterstock cannot be asked, the scan log says so and the picture is not reported.</li></ul>
<h3>Where it looks</h3>
<p>Every picture a page keeps: images, section and column backgrounds (parallax and fixed ones too, even when mostly covered), <b>every slide of a slider</b> (a published page shows only the first slide; the others are read from the slider's data), pictures kept in a gallery's data, and backgrounds of <b>sections hidden on every device</b> (reported as a warning, in a hidden section). Pictures found only in slider or gallery data are not counted by the duplicate-photo check.</p>
<h3>The list</h3>
<p><b>Settings → 📷 Editorial photos</b> shows every image on the list: its <b>preview</b>, <b>Shutterstock ID</b>, title and <b>link to its Shutterstock page</b>, and the <b>file name</b> it has when downloaded (<span class="mono">shutterstock_ID.jpg</span>). It starts with the 67 Editorial Use Only images in the team's Shutterstock downloads, each with its thumbnail and fingerprint already in place (taken from the Downloads page), so they are recognised by file name and by look from the first scan.</p>
<h3>Adding one</h3>
<p><b>+ New → 📷 Editorial photo</b> (top right), or <b>+ Add editorial photo</b> on the list. Type the Shutterstock ID, or paste its link, and click <b>Look it up</b>: the app finds the image's page, title, file name and preview, and says whether Shutterstock marks it <b>Editorial use only</b>. The preview comes straight from Shutterstock by the ID alone (Shutterstock refuses its pages to servers, but serves its previews), so nothing has to be downloaded or uploaded. The title is looked up too (Shutterstock's page, or an AI web search that uses only the addresses the search returns); when it can't be found the image is still added and recognised the same way. <b>Add to the list</b> also makes its fingerprint (the white Shutterstock strip under the preview is cut off first), so a renamed copy is recognised. <b>Upload a copy</b> on a row is only a fallback. People who manage exception sets can add and remove images; everyone can see the list.</p>
<p> <b>Get previews from Shutterstock</b> makes the fingerprints from Shutterstock's previews (a watermark makes no difference); when Shutterstock does not give one, <b>Upload a copy</b> on the image's row (a preview saved from Shutterstock is fine). Images without a fingerprint are recognised by file name only.</p>
<h3>Fixing it</h3>
<p>Replace the picture with one licensed for commercial use (a Standard license) or the business's own photo, then rescan or mark the item Done. To stay clear: don't download images marked <b>Editorial use only</b> on Shutterstock, and keep the original file name when uploading Shutterstock images.</p>`,
  },
  {
    id: 'jaguars', group: 'Collaboration', title: 'Tasks — the Jaguars board', audience: 'all',
    html: `<p><b>Tasks</b> is where the Jaguars fix audits, one website at a time, <b>first in, first out</b>.</p>
<h3>The board</h3>
<p><b>Queue → In progress → Needs review → Complete.</b> The queue is the live websites the auto audit found critical errors on, in the order the admins chose. Pinned websites come first.</p>
<h3>Taking a website</h3>
<p>Click <b>Take next</b>. You get the website at the top of the queue, its audit is assigned to you, and it opens. With <b>first in, first out</b> on, the other websites in the queue are locked: nobody picks the easy ones. You can hold as many websites at once as the admins allow (usually one).</p>
<p>The queue doesn't show what is wrong with a website. Scan it after taking it: the card then shows <b>Criticals left</b> and <b>All items left</b> to the whole team, with a bar for how much is fixed.</p>
<h3>Finishing</h3>
<p>Fix <b>everything</b>: audit items first (criticals first), then <b>Design polish</b> and <b>SEO Lengths</b>. Then <b>Rescan</b> and click <b>Done</b> on the card. Done is refused while anything is still open, or when items were marked fixed after the last scan — the rescan is what proves the fixes are on the website.</p>
<p>If you marked any item <b>False alarm</b>, left one <b>For clarification</b> or put one <b>On hold</b>, the website goes to <b>Needs review</b>. Someone allowed to approve looks at it and either <b>approves</b> it or <b>sends it back</b> with what still needs doing.</p>
<h3>Only mine</h3>
<p>Above the board, <b>Everyone</b> / <b>Only mine</b>. Only mine keeps the websites you hold, sent to the board, or are on (watching, given an item, mentioned), so a busy board stays readable. The queue always shows everything. Your choice is remembered in this browser.</p>
<h3>Reviewing a website</h3>
<p>A card in <b>Needs review</b> lists the items that sent it there: each <b>false alarm</b> marked since the Jaguar took the website, and every item <b>For clarification</b> or <b>On hold</b>, with its number (click it to open the item), what it says and who marked it. The Jaguar who did the work is on the card (photo and name), and <b>History</b> shows every step.</p>
<p>Approvers go through them one by one: <b>✓ OK</b> when it's right as it is (a real false alarm, a fair question), <b>↺ Reopen</b> when it isn't (the item goes back to Open). Then: everything fine → <b>Approve</b> (Complete). Something reopened or not done → <b>Send back</b>: the note starts with the reopened item numbers, and the website goes back to the same Jaguar, In progress.</p>
<h3>On hold</h3>
<p>Waiting on an answer (the client, an admin)? <b>⏸ On hold</b> on your card (or <b>⏸ Put on hold</b> on the audit) with a note saying what needs clarifying. The website moves to <b>Needs review</b> marked On hold, the admins are told, its status becomes On hold, and you can <b>Take next</b> straight away. An admin (or you) clicks <b>▶ Resume</b> when the answer comes, and it is back In progress with you; it can also be handed on or put back in the queue. Jaguars don't change a website's status or owner by hand: the board does it.</p>
<h3>Peeking and watching</h3>
<p>When the admins switch on <b>Jaguars can peek at each other's websites</b>, a teammate's card has <b>👁 Peek</b>. Peeking opens the website <b>read-only</b> (you can read everything and comment, not change anything), puts it on your Audits list tagged <b>👁 Watching</b>, and writes it in the Activity log. <b>Stop watching</b> on the audit takes it off your list, also logged.</p>
<p>The person holding the website is <b>told when someone starts peeking</b> (in the app: the bell and a pop-up, no Slack message), and every card shows who else is on the website: their photos next to 👁, with how each came in (watching read-only, given an item, mentioned) when you hover. Nobody is looked over without knowing it.</p>
<p>Somebody who is <b>assigned an audit item</b> on a website, or <b>@mentioned</b> in a comment on it, is brought into the website automatically: it is on their Audits list and they can work on it. The Activity log says who was brought in and why, and the audit's header shows <b>👀 N watching</b> (hover for who and why).</p>
<h3>Not sure?</h3>
<p>Unsure about one item: assign that item to another Jaguar or an admin from the audit, as usual. Handing on the <b>whole website</b> (<b>Hand on</b> on the card) needs a reason, and can also put it back in the queue. Every card has a <b>History</b>; the same lines are in the audit's <b>Activity</b> tab.</p>
<h3>Joining</h3>
<p>Jaguars sign up on the app's sign-in page with <b>the email they use on Slack</b>. The form checks Slack as they type the email; one that isn't there gets a warning, and the admins are alerted (<b>⚠️ Not on our Slack</b> next to the name in Members). An admin picks the <b>Jaguar</b> role in the same row and clicks <b>Approve</b>; the new Jaguar gets a Slack message with a <b>Sign in</b> button that opens <b>Tasks</b>. They sign in with the password they chose when signing up.</p>
<h3>For admins</h3>
<p>Above the board: the <b>queue order</b> (oldest or newest website first, most or fewest errors first), <b>which websites</b> go in (critical errors only, or any contact error), the <b>first in, first out</b> lock and <b>websites per person</b>. The error counts in the queue are the contact-info errors the auto audit found; the full count shows once a website is scanned. <b>Pin to top</b> puts an urgent website first.</p>
<p>The <b>Jaguar</b> role takes websites from the queue, scans and fixes them, and sees only the websites it holds or held. <b>Approve Jaguar audits and run the queue</b> is the permission for approving and for these settings; admins have it.</p>
<p><b>Sending an audit from Audits:</b> on any audit, <b>🐆 Send to Jaguars</b> puts it in the queue (marked <b>From Audits</b>) or gives it straight to a chosen Jaguar, In progress with their name, with an optional note. What was already fixed stays fixed. While a website is on the board (queued, in progress or under review) it is left out of the Audits list, which says how many are on the board; it comes back to Audits once complete.</p>
<p>A finished website comes back to the queue (<b>Back again</b>) if the auto audit later still finds critical errors on the live website.</p>`,
  },
  {
    id: 'projects', group: 'Collaboration', title: 'Projects — running a build', audience: 'all',
    html: `<p><b>Projects</b> is the build itself, from the client's files to the client's comments. An <b>audit</b> is one scan of one website; a <b>project</b> is the whole job, and it can exist before the website does.</p>
<h3>Starting one</h3>
<p><b>+ New → New project</b> (admins and project managers) takes a name, the client, the <b>Dropbox folder link</b>, who it goes to first and when it is due. Everyone ticked as involved sees it in their list and hears anything written in its channel.</p>
<h3>The client's brief becomes the reference</h3>
<p>With Dropbox connected, <b>Read the folder</b> lists what is in it and picks out the PDFs most likely to be the brief. <b>Read it</b> pulls out the business name, phone, email, address, hours and website and shows them for checking — each marked <b>answered</b> (the document had a label for it) or <b>guessed</b> (matched out of the text). Nothing is saved until somebody presses <b>Use these details</b>.</p>
<p>Once saved, <b>those details are what every audit of that website is checked against</b>, ahead of Duda's own Business Info — during a build Duda often still carries the template's values, while the brief is what the customer actually wrote. Duda's values stay acceptable, so nothing is flagged for using one of them. Correct anything by hand; <b>↺ Reset to the brief</b> puts back exactly what the document said.</p>
<p>A scanned or photographed PDF has no text in it at all. The app says so rather than guessing, and the details are typed in.</p>
<h3>The phases</h3>
<p>Data collection → Dev (design) → Dev (pre-check) → QA (design and audit) → Dev (revisions) → QA (approval) → Cleanup (admin) → Cleanup → Domain access → With the client → Jaguars.</p>
<p><b>Hand on</b> moves it: which phase, to whom, by when, and anything they should know. Going backwards is normal — revisions are a phase, not a failure. Whoever is holding a project can always hand it on; reassigning one you are not on needs <b>Start and run projects</b>.</p>
<p>Every handover is kept with who, to whom, when and why. That trail is the point: not "where is it" but "who has had it, for how long, and who is late".</p>
<h3>Deadlines</h3>
<p>A phase past its date tells the project manager and whoever is holding it — <b>once per deadline</b>, so it does not nag. The board calls it out at the top and the Projects link in the bar carries a dot.</p>
<h3>Audit items written by hand</h3>
<p>The scanner is blind to anything needing an eye — spacing, hierarchy, a logo at the wrong size, copy that reads badly. <b>+ Add item</b> on the audit items tab writes one, with a severity, a page, a device and an explanation. It gets a number like any other item, can be assigned and marked Done, and <b>survives every rescan</b>.</p>
<p><b>The explanation is rich text</b>: bold, italic, lists and links (<b>🔗 Link</b>, after selecting the words). <b>Paste a screenshot straight in</b> with Cmd/Ctrl+V — no saving it to disk and uploading. Click a pasted picture to mark it up.</p>
<h3>Marking up a screenshot</h3>
<p><b>✏️ Screenshot</b> (in the item explanation and next to <b>📎 Image</b> in every comment box) opens a mark-up window:</p>
<ul>
<li>Take a screenshot to the clipboard (Cmd+Ctrl+Shift+4 on a Mac, Win+Shift+S on Windows), then paste it in. Or drop a file, or use <b>Open…</b>.</li>
<li>Draw <b>▭ boxes</b>, <b>◯ circles</b>, <b>↗ arrows</b> and <b>T text</b>, as many as you like, in six colours and three thicknesses. Hold Shift for a perfect square or circle.</li>
<li><b>↖ Move</b> selects a shape: drag it to move it, drag a corner to resize it, press Delete to remove it. Cmd/Ctrl+Z undoes.</li>
<li><b>⧉ Copy picture</b> puts the marked-up picture on the clipboard to paste anywhere. <b>Download</b> saves it. <b>Add to item</b> / <b>Attach</b> puts it straight where you were writing.</li>
<li>A picture already attached to a comment can be clicked to mark it up; the marked-up copy replaces it.</li>
<li>Shortcuts: V move, R box, O circle, A arrow, T text, Esc to deselect or close.</li>
</ul>
<h3>Disagreeing with a call</h3>
<p>An item marked <b>Done</b> that is still wrong, or a <b>False alarm</b> that was real, can be reopened from the item itself: <b>↺ This is not done — reopen it</b>. A reason is required, because the person who closed it is told by name and reads it. "Reopened" on its own starts an argument; "the footer still shows the old number on mobile" ends it.</p>`,
  },
  {
    id: 'presence', group: 'Websites', title: 'Online presence (Google, Facebook…)', audience: 'all',
    html: `<p>On a website's profile, <b>🌐 Online presence</b> compares what its <b>Google Business Profile</b>, <b>Facebook</b> and the other profiles in its Business Info (Instagram, YouTube, Yelp) show with <b>Business Info</b>. Business Info stays the fact; the rest are notes.</p>
<ul>
<li><b>Check</b>: a different name, phone or address than Business Info, or a listing that <b>links to the wrong website</b> (another business's domain, an old domain or the Duda preview address instead of their live website).</li>
<li><b>Format</b>: the same details written differently, e.g. the phone as 253.533.6776 on Facebook and (253) 533-6776 on the website.</li>
<li><b>Couldn't confirm</b>: nothing is assumed. Google listings come from Google directly once a Google Maps key is added (until then, web search); everything else is found by AI web search, and only details that a cited page shows <b>word for word</b> are kept. Each one lists its sources.</li>
</ul>
<h3>Suggestions for the client</h3>
<p>Each check writes friendly suggestions ("Increase your searchability"): use the same phone format everywhere, update a listing that shows an old number, write the name the same way. They are <b>team only</b> by default. <b>General settings → 📣 Online presence</b> can show them to every customer in their portal, and each customer's profile can switch them on or off for that customer.</p>
<h3>Automatic checks</h3>
<p>Off until switched on in <b>General settings → 📣 Online presence</b>: then each published website is checked about once a month, a set number a day. What it costs is on <b>Usage & activity</b>.</p>`,
  },
  {
    // Owner only, like System health.
    id: 'usage', group: 'More', title: 'Usage & activity', audience: 'owner',
    html: `<p><b>System health → 📊 Usage & activity</b> shows what every action in the app costs, so you can see the average for each one before switching anything on automatically.</p>
<h3>Right now</h3>
<p>Everything paused, resting or cooling down, each with a live timer: the auto audit resting after Duda asked it to slow down (each rest in a row is longer: 5, 10, 20, 40, then 60 minutes), the daily runs that are done for today, form submissions being fetched, AI services at their daily cap, and alerts to you that are holding back repeats.</p>
<h3>Totals, by day, and limits</h3>
<ul>
<li><b>Totals</b> for today, 7 days, this month or the whole window: estimated AI cost, AI requests and tokens, web searches, Duda API calls, pages read, database requests, Google lookups, Ably, Slack and email.</li>
<li><b>Limits</b>: each service's figure against its limit and what is left, with when it resets. Ably's figures come from Ably itself.</li>
</ul>
<h3>By action</h3>
<p>Every action the app takes (a scan reading a page, an AI check, the auto audit, a Duda webhook, the heartbeat of each open tab…) with how many times it ran and what <b>one run</b> uses on average: time, database, Duda calls, pages, AI requests, tokens and cost.</p>
<h3>By website and audit</h3>
<p>This month's total for each website, with the actions behind it (click a row). A scan counts against its audit; the auto audit, webhooks and form submissions against the website.</p>
<p class="faint">AI costs are estimates from each model's list price. Counting started with update 127; earlier activity is not included.</p>`,
  },
  {
    // Owner only. Nobody else is shown this page, and the Help assistant is not given it either.
    id: 'health', group: 'More', title: 'System health', audience: 'owner',
    html: `<p><b>Your account → ⚑ System health</b> answers three questions before any of them becomes a problem: is anything about to run out, is anything that should be arriving not arriving, and how long have you got.</p>
<h3>Technical problems come to you only</h3>
<p>When something needs the app owner, you get a <b>direct Slack message</b> (and a bell notification). Nothing goes to the team channel, and it is sent even if you switched Slack messages off for yourself. It covers: an <b>AI key rejected or expired</b>, or an AI <b>out of credits</b> (with which key to replace in Vercel); the <b>Duda API refusing the app's login</b>; the database filling up or running through its monthly allowance; Duda's webhook going quiet; and enquiry imports failing. Each problem is sent at most once every few hours, not on every failure. The owner is the email in the <code>SUGGESTIONS_OWNER</code> setting, and Slack has to know that email.</p>
<h3>Storage and allowances</h3>
<p>Four meters, each a figure against its ceiling, with a word as well as a colour:</p>
<ul>
<li><b>Main database.</b> Everything the app holds except enquiries — websites, audits, comments, people, sessions. This is the one that matters: if it fills, <b>the whole app stops writing</b>, not one feature. Nothing can measure it in a single step, so it is measured when you ask: press <b>⟳ Measure storage now</b>. Each measurement is kept, which is what lets the page tell you how fast it is growing and roughly how many days are left.</li>
<li><b>Commands this month.</b> Every read and write counted exactly, not estimated, and projected to month end from where the month is now. The projection is what to watch — being 40% through the allowance on day 10 is a problem the total alone does not show.</li>
<li><b>Analysis database.</b> Where enquiries live. It measures itself exactly, every load, and estimates how many months it has at the rate enquiries are arriving.</li>
<li><b>Enquiries written this month.</b> Against the monthly write allowance. One thing is <i>not</i> on this page and cannot be: enquiries <b>read</b> are charged too, and only the provider's own dashboard knows that figure. If anything ever runs out unexpectedly, that is where to look first.</li>
</ul>
<h3>Connections and keys</h3>
<p>At the bottom: every outside service and key the app can use, grouped (basics, AI, messages, Google, extras), each <b>On</b> or <b>Not set</b> with what it is for. It is read from this app's own settings, names only. On <b>your copy</b> of the app a banner at the top also says what the copy leaves to the company app on purpose (emails, Slack, the daily runs) and which AI models it has.</p>
<h3>Is everything arriving</h3>
<p>One line per outside connection, each with a mark, a name and a plain note. A tick means set up and recent, a triangle means set up but nothing has come in for days, a dot means not set up at all.</p>
<p>The one worth reading every time is the <b>Duda webhook</b>. A webhook that was never registered, or that quietly stopped, looks <i>exactly</i> like a slow week from inside the app: comments stop appearing and nothing anywhere says why. That is the whole reason this line exists.</p>
<h3>What needs attention</h3>
<p>The band at the top is the page in one glance. It is empty — "Nothing needs attention" — most of the time, and that is the point: anything there is worth acting on. A store past 70% full, a month projected to overrun its allowance, a connection that has gone quiet, or a pile of enquiries waiting to be sorted.</p>
<h3>Catching up with Duda</h3>
<p>Three bulk jobs, each with when it last ran and whether a person asked for it: the website list, the domain checks, and the form-submission history. The same stamps sit under their buttons on Live DR Sites, which is where the question is actually asked.</p>
<p><b>Form submission history</b> says whether the backfill queue is empty. It drains itself while people use the app and is not scheduled, so it does nothing overnight and nothing at the weekend — by design. Ongoing enquiries do not depend on it: those arrive the moment they are submitted.</p>
<h3>The early warning on pace</h3>
<p>Besides the thresholds below, you are told the moment the month is <b>on course</b> to overrun the main database's command allowance — checked continuously, from day one, at no cost. A warning that the store is 90% used on the 5th of the month is a warning three weeks late; the pace is knowable on day one or two.</p>
<h3>What gets sent to you, and what does not</h3>
<p>A page nobody has open is no use when something runs out at 3am, so these reach your bell, and Slack if it is set up: the main database over 70% and again over 85%, a month on course to overrun its command allowance, the analysis database over 85%, nothing arriving from Duda for three days, and a website whose history could not be fetched after three tries. Each kind is sent at most once in several hours — a problem that persists must not become noise. <b>Already sent to you</b> on this page is the record of them.</p>
<h3>Reading the states</h3>
<p><b>Healthy</b> under 50% · <b>Keep an eye on it</b> from 50% · <b>Watch closely</b> from 70% · <b>Act now</b> from 85%. Nothing breaks at 85% — it is deliberately early, so there is time to tidy up rather than a morning of the app refusing to save.</p>
<p>This page is yours alone. It does not appear for anyone else, including other admins, and it is not part of what the Help assistant can read.</p>`,
  },
  {
    id: 'faq', group: 'More', title: 'Common questions', audience: 'all',
    html: `<h4>The Rescan button is greyed out</h4><p>A teammate has that website queued or is scanning it (hover to see who). It frees up when they finish.</p>
<h4>A scan shows "Interrupted, rescan"</h4><p>The tab running it was closed. Click Rescan.</p>
<h4>An item keeps coming back after I marked it Done</h4><p>Rescans keep your status. If a live check says "Still on live site", the fix isn't published yet or didn't work.</p>
<h4>The AI says "check pending"</h4><p>The daily AI allowance ran out. It resumes by itself when credits are back (see AI Status).</p>
<h4>"Show on page" can't find the element on Mobile</h4><p>It may only exist on another device, or inside the side panel. Check the device chips under "Where".</p>
<h4>An item moved to For clarification and nobody touched it</h4><p>A client asked about that value in a Duda comment. Items nobody has worked on are moved out of the default list when there's a question outstanding — the item says so, and shows the comment. It never overrides a status someone already set.</p>
<h4>The list says "No audit items match these filters" but the counts aren't zero</h4><p>A filter is still on from earlier — often <b>Design</b>, left behind by <b>Show them in Audit items</b> on the Fonts tab. The empty message names which filters are hiding things and has a <b>Clear filters</b> button. Filters that are doing something are outlined, and they reset when you open a different website.</p>
<h4>Why is one audit item covering five links?</h4><p>Because it's one fix. If a whole menu or section is in the wrong font, the item points at the block and lists every piece of text inside it. Separate blocks stay separate items.</p>
<h4>Can two people work on the same website?</h4><p>Yes. You'll see a pop-up and a "… is also here" bar. Agree who takes which items.</p>
<h4>A website says "new checks available" — do I have to rescan?</h4><p>No. It's an offer, not a warning. The audit keeps exactly the items it has until you rescan, and a rescan keeps your Done, False alarm and On hold items untouched — it only adds new Open ones. <b>Not now</b> hides the note on that website.</p>
<h4>Will new checks reopen an audit I already marked Complete?</h4><p>No. The Complete stamp stays, and nothing changes unless someone rescans. If you do rescan, the website stays Complete but will show the new items as Open, so you'd see something like 24/31 instead of 24/24.</p>`,
  },
];

/** `adminish` is now a permission, not a role name — any role granted it sees the admin pages. */
/**
 * The Guide, filtered to one person.
 *
 * Three audiences: everybody, admins, and the one account that runs the app. The last one is the
 * reason `owner` is a separate flag rather than "is an admin" — an admin is not the owner, and a
 * page written for the owner should not appear for anyone else, nor reach the Help assistant.
 */
export function helpFor(role, adminish, owner) {
  const ok = adminish === undefined ? role === 'admin' : !!adminish;
  return HELP_SECTIONS.filter((s) => s.audience === 'all' || (s.audience === 'admin' && ok) || (s.audience === 'owner' && !!owner));
}
export function helpText(role) {
  return helpFor(role).map((s) => `## ${s.group} › ${s.title}\n` + s.html
    .replace(/<\/(p|li|h4|tr|ol|ul)>/g, '\n').replace(/<(td|th)>/g, ' | ').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/\n{2,}/g, '\n').trim()).join('\n\n');
}
