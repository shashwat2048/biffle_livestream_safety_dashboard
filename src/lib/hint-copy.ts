/** Ops tooltip copy. Ban-dialog strings are source of truth from product. */

export const HINT = {
  live_host:
    "Blocks this person from starting a live. They can still watch other rooms. Use for a host who broke the rules.",
  live_app:
    "Blocks all of Live: cannot start, join, or get a token. Rest of the app is unchanged.",
  channel:
    "Kicks them from this room only. They can join other lives. Needs this stream. Use for a viewer, not the host.",
  channelDisabled: "Channel bans need an open live room.",
  duration24h: "Timed ban. Mods can issue this. Host flag stays on for live_host.",
  duration7d: "Timed ban (max for mods). Host flag stays on for live_host.",
  permanent:
    "No end date. Senior only (is_superuser). For live_host this also revokes host status.",
  permanentDisabled: "Senior moderator required (is_superuser).",
  banReason: "Required. Stored on the ban and in the audit log.",
  banSubmit: "Creates the restriction. Confirm host + scope + duration first.",
  banCancel: "Close without banning.",
  watch:
    "Join as subscriber only. Does not add to viewer count. Seed rooms may show no video.",
  cut: "End this stream in Biffle and kick Agora. Confirm first. If kick fails, Retry kick stays available.",
  ban: "Open ban dialog for this host.",
  cutAndBan: "End the stream and ban the host. Reason is required.",
  assign: "Take this report. Sets status to reviewing.",
  resolve: "Close the report as resolved.",
  dismiss: "Close as no violation.",
  lift: "Remove this ban so they can use Live again (restore host if it was a permanent live_host).",
  retryKick:
    "Agora kick failed after Cut. Publishers may still be in the channel. Try kick again.",
  stopAll: "Senior only. Ends every live room. You must type the current live count.",
  search: "Looks up users by username / uid (GET safety/users/?q=). Not rooms or IPs.",
  theme: "Light / dark. Not persisted (session only).",
  heartbeat: "Staff with a recent heartbeat.",
  tallyAll: "Show every live room. Tally comes from the backend — do not recompute.",
  tallyFlagged: "P1 open reports (nudity, violence, underage, CSAM).",
  tallyWatch: "P2/P3 open reports.",
  tallyClean: "No open reports.",
  slaOverdue: "Past sla_due_at. Handle now.",
  navOverview: "Live counts from summary. Flagged rooms first, then recent audit actions.",
  navStreams: "All live rooms. Filter by backend tally. Watch, Cut, and Ban from each card.",
  navReports: "Open reports sorted by SLA. Assign, resolve, or cut and ban.",
  navUsers: "Search users by uid or username. Lift active bans from the detail pane.",
  navKyc: "Age and KYC is not enabled yet. No safety/kyc API this increment.",
  navAudit: "Append-only log of Watch, Cut, Ban, lift, and report actions.",
  navHelp: "How this console works.",
} as const
