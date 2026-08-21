import { useEffect, type ReactNode } from "react"
import { Alert } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "streams", label: "Streams" },
  { id: "reports", label: "Reports" },
  { id: "ban", label: "Ban" },
  { id: "users", label: "Users" },
  { id: "audit", label: "Audit" },
  { id: "roles", label: "Roles" },
] as const

function Code({ children }: { children: string }) {
  return <span className="mono">{children}</span>
}

function Heading({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="scroll-mt-5 text-[14px] font-semibold tracking-tight">
      {children}
    </h2>
  )
}

function Body({ children }: { children: ReactNode }) {
  return <p className="mt-2 max-w-[62ch] text-[13px] leading-relaxed text-muted-foreground">{children}</p>
}

function TocNav({ className }: { className?: string }) {
  return (
    <nav aria-label="Help sections" className={className}>
      {TOC.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className="border border-transparent px-2 py-1.5 text-[12px] text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}

export function HelpPage() {
  useEffect(() => {
    const id = window.location.hash.replace(/^#/, "")
    if (!id) return
    document.getElementById(id)?.scrollIntoView()
  }, [])

  return (
    <div className="grid grid-cols-[160px_1fr] items-start gap-6 max-[900px]:grid-cols-1">
      <TocNav className="sticky top-0 hidden flex-col gap-0.5 border-r border-border pr-3 min-[901px]:flex" />
      <TocNav className="mb-1 hidden flex-wrap border-b border-border pb-3 max-[900px]:flex" />
      <div className="min-w-0 space-y-5">
        <div>
          <h2 className="text-[14px] font-semibold tracking-tight">Biffle Live — Ops help</h2>
          <Body>
            Roles: <strong className="text-foreground">Mod</strong> = <Code>is_staff</Code>.{" "}
            <strong className="text-foreground">Senior</strong> = <Code>is_staff</Code> +{" "}
            <Code>is_superuser</Code> (Stop all + permanent ban).
          </Body>
        </div>

        <div>
          <h2 className="text-[14px] font-semibold tracking-tight">How Live gets to this console</h2>
          <Body>
            Viewers (or anyone in the room) file a report in the <strong className="text-foreground">app</strong>:
            category + optional reason. That creates a <strong className="text-foreground">report</strong>. This
            console does not “flag” a stream by itself.
          </Body>
          <Body>
            A live room’s colour (tally) comes from <strong className="text-foreground">open + reviewing</strong>{" "}
            reports on that room:
          </Body>
          <div className="mt-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tally</TableHead>
                  <TableHead>Meaning</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <strong>Flagged</strong> (red rail)
                  </TableCell>
                  <TableCell>At least one P0/P1 report (CSAM, underage, nudity, violence)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>Watch</strong> (amber)
                  </TableCell>
                  <TableCell>Open reports, but only P2/P3 (harassment, hate, scam, other)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>Clean</strong>
                  </TableCell>
                  <TableCell>No open reports</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <Body>
            There is <strong className="text-foreground">no auto-classifier</strong> yet. Watch video is live only —
            no recording clip.
          </Body>
        </div>

        <Separator />

        <section>
          <Heading id="overview">Overview</Heading>
          <Body>
            Polled about every 15s from <Code>GET safety/summary/</Code> + live rooms + recent audit.
          </Body>
          <div className="mt-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tile</TableHead>
                  <TableHead>Meaning</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <strong>Live now</strong>
                  </TableCell>
                  <TableCell>Rooms currently live</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>Flagged</strong>
                  </TableCell>
                  <TableCell>How many of those lives have a serious (P0/P1) open report</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>Open reports</strong>
                  </TableCell>
                  <TableCell>Reports still open or reviewing (including ended rooms)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>Mods online</strong>
                  </TableCell>
                  <TableCell>Staff with a heartbeat in the last ~60 seconds</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>Avg response</strong>
                  </TableCell>
                  <TableCell>
                    Average time from report <strong>created</strong> → <strong>first action</strong> (assign or
                    resolve/dismiss), for reports filed in the <strong>last 24 hours</strong>. Reports nobody has
                    touched yet are <strong>not</strong> in the average. <Code>null</Code> if none.
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>Concurrent viewers</strong>
                  </TableCell>
                  <TableCell>Sum of viewer counts on live rooms</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <Body>
            <strong className="text-foreground">Needs attention</strong> = live rooms that are flagged or watch.{" "}
            <strong className="text-foreground">Recent actions</strong> = latest audit rows.
          </Body>
        </section>

        <Separator />

        <section>
          <Heading id="streams">Streams</Heading>
          <Body>
            All currently live rooms. Filter by tally. Per card: <strong className="text-foreground">Watch</strong>,{" "}
            <strong className="text-foreground">Cut</strong>, <strong className="text-foreground">Ban</strong>.
          </Body>
          <ul className="mt-3 max-w-[62ch] list-disc space-y-2 pl-5 text-[13px] leading-relaxed text-muted-foreground">
            <li>
              <strong className="text-foreground">Watch</strong> — Join as subscriber only. Does not add to viewer
              count. Empty video is normal if there is no real publisher (dev seed).
            </li>
            <li>
              <strong className="text-foreground">Cut</strong> — Ends <strong className="text-foreground">this</strong>{" "}
              stream in Biffle and kicks Agora. Does <strong className="text-foreground">not</strong> ban. Host{" "}
              <strong className="text-foreground">can go live again</strong> unless you also ban them. If{" "}
              <Code>agora_kicked</Code> is false, use <strong className="text-foreground">Retry kick</strong>.
            </li>
            <li>
              <strong className="text-foreground">Ban</strong> — Restriction on the person (see Ban below). Confirm
              with reason.
            </li>
          </ul>
          <Alert className="mt-3 max-w-[62ch]">
            Cut does not ban. The host can go live again unless you also ban them.
          </Alert>
          <Body>
            <strong className="text-foreground">Stop all</strong> (top bar) — Senior only. Ends every live room. Type
            the current <strong className="text-foreground">Live now</strong> count to confirm.
          </Body>
        </section>

        <Separator />

        <section>
          <Heading id="reports">Reports</Heading>
          <Body>Queue of consumer reports, sorted by SLA due time (soonest first).</Body>
          <div className="mt-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Filter</TableHead>
                  <TableHead>Meaning</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <strong>Open</strong>
                  </TableCell>
                  <TableCell>Not claimed yet</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>Reviewing</strong>
                  </TableCell>
                  <TableCell>Assigned to a mod</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>Overdue</strong>
                  </TableCell>
                  <TableCell>
                    Past the SLA deadline (<Code>sla_due_at</Code>)
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>P1</strong>
                  </TableCell>
                  <TableCell>Priority 0 or 1 (serious)</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <p className="mt-4 mb-2 text-[13px] font-semibold">Categories (priority / typical SLA)</p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Typical SLA</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>CSAM (child sexual abuse material)</TableCell>
                <TableCell>P0</TableCell>
                <TableCell>Immediate (shows overdue at once)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Underage</TableCell>
                <TableCell>P1</TableCell>
                <TableCell>~2 minutes</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Nudity / violence</TableCell>
                <TableCell>P1</TableCell>
                <TableCell>~5 minutes</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Harassment / hate</TableCell>
                <TableCell>P2</TableCell>
                <TableCell>~30 minutes</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Scam / other</TableCell>
                <TableCell>P3</TableCell>
                <TableCell>~2 hours</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <Alert className="mt-3 max-w-[62ch]">CSAM is P0. It shows overdue immediately.</Alert>
          <Body>
            <strong className="text-foreground">Reporter</strong> = who filed it.{" "}
            <strong className="text-foreground">Host</strong> = room owner. Target may be{" "}
            <strong className="text-foreground">stream</strong>, <strong className="text-foreground">host</strong>, or{" "}
            <strong className="text-foreground">viewer</strong>.
          </Body>
          <Body>
            <strong className="text-foreground">Assign me</strong> — Claim the report. Status → reviewing. Starts the
            avg-response clock if this is the first touch.
          </Body>
          <Body>
            Then: Watch, Cut, Ban, <strong className="text-foreground">Cut &amp; ban</strong> (end stream + ban host),
            Dismiss (no violation), Resolve (handled).
          </Body>
        </section>

        <Separator />

        <section>
          <Heading id="ban">Ban</Heading>
          <Body>
            API still sends <Code>live_host</Code> / <Code>live_app</Code> / <Code>channel</Code>. Buttons should read:
          </Body>
          <div className="mt-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Label</TableHead>
                  <TableHead>API</TableHead>
                  <TableHead>Effect</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <strong>Can't go live</strong>
                  </TableCell>
                  <TableCell className="mono">live_host</TableCell>
                  <TableCell>
                    Cannot <strong>start</strong> a stream. Can still watch. Timed keeps host status.{" "}
                    <strong>Permanent</strong> (senior) also revokes host.
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>All of Live</strong>
                  </TableCell>
                  <TableCell className="mono">live_app</TableCell>
                  <TableCell>Cannot start, join, or get a Live token.</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <strong>This stream</strong>
                  </TableCell>
                  <TableCell className="mono">channel</TableCell>
                  <TableCell>This room only. For a viewer kick. Needs an open room.</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <Body>
            Durations: <strong className="text-foreground">24 hours</strong> and{" "}
            <strong className="text-foreground">7 days</strong> (mods).{" "}
            <strong className="text-foreground">Permanent</strong> = omit duration (senior). Reason is required.
          </Body>
          <Body>
            <strong className="text-foreground">Lift</strong> (Users) removes the ban. Permanent host ban: lift can
            restore host status.
          </Body>
        </section>

        <Separator />

        <section>
          <Heading id="users">Users</Heading>
          <Body>
            Search by username or user id. Not a host/viewer filter — a host is just a user with a creator/host flag.
            Open a row for <strong className="text-foreground">active bans</strong> and{" "}
            <strong className="text-foreground">recent reports</strong>. Lift a ban from here.
          </Body>
        </section>

        <Separator />

        <section>
          <Heading id="audit">Audit</Heading>
          <Body>
            Every <strong className="text-foreground">moderator</strong> action: watch, assign, cut, retry kick, ban,
            unban, resolve, stop all. Append-only. Not the consumer report list.
          </Body>
        </section>

        <Separator />

        <section>
          <Heading id="roles">Roles</Heading>
          <div className="mt-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead />
                  <TableHead>Mod</TableHead>
                  <TableHead>Senior</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>Watch, Cut, timed ban, assign, resolve</TableCell>
                  <TableCell>Yes</TableCell>
                  <TableCell>Yes</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Permanent ban</TableCell>
                  <TableCell>No</TableCell>
                  <TableCell>Yes</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Stop all</TableCell>
                  <TableCell>No</TableCell>
                  <TableCell>Yes</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <Alert className="mt-3 max-w-[62ch]">
            Permanent ban and Stop all are senior only (<Code>is_staff</Code> + <Code>is_superuser</Code>).
          </Alert>
          <Body>Login is phone + OTP like the app. Token lives in the tab only.</Body>
        </section>
      </div>
    </div>
  )
}
