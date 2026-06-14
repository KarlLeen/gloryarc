import React, { useState, useEffect, useRef, createContext, useContext, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════════
   GLORY — PLATFORM ARCHITECTURE
   A navigable specification of the complete product, rendered in the
   approved GloryCommand design system (graphite OS, hairline structure,
   mono instrumentation). This is the blueprint, not the homepage.
   Left rail = every page, grouped. Detail = Purpose / User / Components /
   Actions / Flows. Plus: Sitemap, Treasury model, Token model, Flows.
═══════════════════════════════════════════════════════════════════ */

const C = {
  bg:"#0F1317", bg2:"#12171C", panel:"#171C22", panel2:"#1E252D",
  line:"rgba(255,255,255,.09)", lineSoft:"rgba(255,255,255,.05)", lineHi:"rgba(255,255,255,.17)",
  text:"#EAEEF2", mute:"#9BA6B2", mute2:"#646E7A",
  accent:"#5CE58A", accentHi:"#78EDA0", accentDim:"rgba(92,229,138,.10)", accentLn:"rgba(92,229,138,.30)",
  gold:"#D8B24A", goldDim:"rgba(216,178,74,.10)", goldLn:"rgba(216,178,74,.34)",
  blue:"#5AA9E6", blueDim:"rgba(90,169,230,.10)", blueLn:"rgba(90,169,230,.30)",
};
const FD = "'Archivo', sans-serif";
const FB = "'Inter', sans-serif";
const FM = "'JetBrains Mono', monospace";

/* ─────────── primitives ─────────── */
const App = createContext(null);
const useApp = () => useContext(App);

function Mono({ children, color = C.mute2, size = 11, style = {} }) {
  return <span style={{ fontFamily: FM, fontSize: size, letterSpacing: "1.5px", textTransform: "uppercase", color, ...style }}>{children}</span>;
}
function Dot({ color = C.accent }) { return <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }} />; }

/* actor chip — color-coded user types */
const ACTORS = {
  contributor: { label: "Contributor", color: C.accent, dim: C.accentDim, ln: C.accentLn },
  organization:{ label: "Organization", color: C.gold, dim: C.goldDim, ln: C.goldLn },
  governance:  { label: "Glory Holder", color: C.blue, dim: C.blueDim, ln: C.blueLn },
  visitor:     { label: "Visitor", color: C.mute, dim: "rgba(155,166,178,.10)", ln: "rgba(155,166,178,.3)" },
};
function Actor({ k }) {
  const a = ACTORS[k]; if (!a) return null;
  return <span style={{ fontFamily: FM, fontSize: 10.5, letterSpacing: "1px", textTransform: "uppercase", color: a.color, border: `1px solid ${a.ln}`, background: a.dim, padding: "3px 9px", whiteSpace: "nowrap" }}>{a.label}</span>;
}

/* ═══════════════════════ THE ARCHITECTURE DATA ═══════════════════════
   Every page: id, label, route(in real product), cluster, status, purpose,
   users[], components[], actions[], flows[] (each flow = ordered steps). */
const CLUSTERS = [
  ["surface", "Public Surface"],
  ["missions", "Missions"],
  ["orgs", "Organizations"],
  ["identity", "Identity & Competition"],
  ["econ", "Governance & Economy"],
];

const PAGES = [
  /* ─── PUBLIC SURFACE ─── */
  {
    id: "home", cluster: "surface", label: "Homepage", route: "/", status: "LIVE",
    purpose: "Establish Glory as a live operating system for coordinating human action — and route each visitor type to their first action (browse missions, request access, post work).",
    users: ["visitor", "contributor", "organization"],
    components: ["System-status strip (uptime, ecosystems online)", "Hero statement + live NETWORK.STATUS telemetry panel", "Mission Registry (3 featured)", "The System (4-state protocol object)", "Ecosystem Wars standings preview", "The Service Record (identity module)", "Enrollment CTA", "Footer sitemap"],
    actions: ["Enter the System → Missions", "Request Access → Apply", "Open a featured mission", "Jump to any sector"],
    flows: [["Visitor lands", "Reads hero + live vitals", "Clicks Enter the System", "Missions registry"], ["Org visitor", "Reads The System", "Request Access", "Apply (Organization)"]],
  },
  {
    id: "apply", cluster: "surface", label: "Apply / Enlist", route: "/apply", status: "LIVE",
    purpose: "Single gated intake for both operatives and organizations. Invite-first enrollment that captures intent and routes to the right onboarding.",
    users: ["contributor", "organization"],
    components: ["Role switch (Contributor / Organization)", "Handle or org-name field", "Intent fields (skills / treasury size)", "Mono status line (ENROLLMENT // OPEN)", "Confirmation receipt card"],
    actions: ["Select role", "Submit application", "Receive access decision", "Continue to Passport or Org Dashboard"],
    flows: [["Choose Contributor", "Enter handle + skills", "Submit", "Receipt", "On approval → Passport created"], ["Choose Organization", "Enter org + treasury intent", "Submit", "Receipt", "On approval → Org Dashboard"]],
  },
  {
    id: "docs", cluster: "surface", label: "Docs", route: "/docs", status: "SPEC",
    purpose: "The protocol manual: how missions, Glory, reputation, treasury matching, and governance work. The trust layer for technical and institutional readers.",
    users: ["contributor", "organization", "governance", "visitor"],
    components: ["Left nav tree (sections)", "Long-form article body", "Code/contract snippets", "Callout + parameter tables", "On-this-page anchors", "Search"],
    actions: ["Search docs", "Navigate sections", "Copy contract addresses", "Link to a heading"],
    flows: [["Open Docs", "Search 'treasury matching'", "Read mechanism", "Jump to contract reference"]],
  },
  {
    id: "blog", cluster: "surface", label: "Blog / Dispatch", route: "/blog", status: "SPEC",
    purpose: "Season briefings, mission spotlights, and ecosystem reports. Keeps the system feeling alive and editorially serious (institution, not hype).",
    users: ["visitor", "contributor", "organization"],
    components: ["Post index (filter by tag: Briefing / Spotlight / Report)", "Featured post", "Post detail (long-form, author, date)", "Related posts"],
    actions: ["Filter by tag", "Open a post", "Share", "Subscribe to dispatch"],
    flows: [["Open Blog", "Filter 'Season Report'", "Read", "Click through to Ecosystem Wars"]],
  },
  {
    id: "about", cluster: "surface", label: "About", route: "/about", status: "SPEC",
    purpose: "Institutional credibility: the thesis behind the Mission Economy, the team, backers, and the long-term governance vision.",
    users: ["visitor", "organization", "governance"],
    components: ["Thesis statement", "Operating principles", "Team grid", "Backers / network", "Press / contact"],
    actions: ["Read thesis", "Contact", "Go to Docs / Governance"],
    flows: [["Open About", "Read thesis", "Review backers", "Request Access"]],
  },

  /* ─── MISSIONS ─── */
  {
    id: "missions", cluster: "missions", label: "Missions (Registry)", route: "/missions", status: "LIVE",
    purpose: "The live registry of all open missions across every ecosystem. The contributor's primary hunting ground; the marketplace where treasury-matched demand meets execution.",
    users: ["contributor", "visitor"],
    components: ["Filter rail (ecosystem, category, reward, difficulty, status)", "Sort (reward / momentum / closing soon)", "Mission cards (telemetry header, reward, slots)", "Live counter (missions open)", "Saved / watch toggle", "Pagination / infinite scroll"],
    actions: ["Filter & sort", "Search", "Save a mission", "Open mission detail", "Claim from card (quick)"],
    flows: [["Open registry", "Filter ecosystem=Base, category=Build", "Sort by reward", "Open detail", "Claim"]],
  },
  {
    id: "mission", cluster: "missions", label: "Mission Detail", route: "/missions/:id", status: "LIVE",
    purpose: "The full mission contract: scope, acceptance criteria, reward, treasury-match status, slots, and the claim → submit → review → release lifecycle.",
    users: ["contributor", "organization"],
    components: ["Mission header (org, category, status)", "Scope + acceptance criteria", "Reward panel (sponsor + treasury match shown)", "Slots / claimed meter", "Lifecycle stepper (Open→Claimed→Submitted→Approved→Released)", "Submission box (proof URL/upload)", "Sponsor identity + funding ledger", "Discussion / clarifications"],
    actions: ["Claim slot", "Submit proof", "Track review status", "Withdraw", "Contact sponsor", "(Org) Review & approve/reject"],
    flows: [["Contributor claims", "Does work", "Submits proof", "Org reviews", "Approved → Glory released to Passport"], ["Reward = sponsor deposit + treasury match", "Released via smart contract on approval"]],
  },
  {
    id: "create", cluster: "missions", label: "Create Mission", route: "/missions/new", status: "SPEC",
    purpose: "The organization's mission-authoring + funding flow. Where a sponsor defines work, deposits tokens, triggers the treasury match, and goes live.",
    users: ["organization"],
    components: ["Step 1: Define (title, scope, acceptance criteria, category)", "Step 2: Configure (reward, slots, deadline, difficulty)", "Step 3: Fund (deposit Glory, treasury-match preview, total reward)", "Step 4: Review & launch", "Funding summary card (sponsor 1× + treasury 1× = live reward)", "Draft autosave"],
    actions: ["Define mission", "Set reward & slots", "Deposit Glory (sponsor)", "See treasury match auto-applied", "Launch (smart contract escrows reward)", "Save draft"],
    flows: [["Define scope", "Set reward 10K", "Deposit 10K Glory", "Treasury matches 10K → 20K live reward", "Confirm → contract escrows → mission LIVE"]],
  },

  /* ─── ORGANIZATIONS ─── */
  {
    id: "orgs", cluster: "orgs", label: "Organizations (Directory)", route: "/organizations", status: "SPEC",
    purpose: "Directory of every organization issuing missions — ranked by activity, treasury deployed, and Ecosystem Wars standing. Where contributors discover who to build for.",
    users: ["contributor", "visitor", "governance"],
    components: ["Org cards/rows (code mark, missions live, Glory deployed, momentum)", "Filter (ecosystem, activity)", "Sort (momentum / treasury deployed)", "Standings tie-in to Ecosystem Wars"],
    actions: ["Filter & sort", "Open org profile", "Follow org"],
    flows: [["Open directory", "Sort by momentum", "Open Katana profile", "Browse their missions"]],
  },
  {
    id: "org", cluster: "orgs", label: "Organization Profile", route: "/organizations/:id", status: "SPEC",
    purpose: "Public face of a single organization: who they are, their open missions, their contribution history, and their Ecosystem Wars standing. Their reputation, mirrored from the contributor's Passport.",
    users: ["visitor", "contributor", "governance"],
    components: ["Org header (mark, name, ecosystem, links)", "Standing badge + momentum", "Open missions list", "Completed missions / Glory deployed", "Top contributors", "Treasury deployed stat"],
    actions: ["Follow", "Open a mission", "View top contributors", "Share profile"],
    flows: [["Land on profile", "See open missions", "Claim one", "Becomes a contributor to this org"]],
  },
  {
    id: "orgdash", cluster: "orgs", label: "Organization Dashboard", route: "/org/dashboard", status: "SPEC",
    purpose: "The sponsor's private control room: manage missions, review submissions, track treasury spend & match, monitor contributor pipeline and standing. The org-side mirror of mission control.",
    users: ["organization"],
    components: ["Overview (Glory deployed, treasury matched, missions live, completion rate)", "Mission manager table (status, claims, submissions)", "Review queue (approve/reject submissions)", "Treasury panel (deposited, matched, escrowed, released)", "Contributor pipeline", "Create Mission CTA", "Standing in Ecosystem Wars"],
    actions: ["Create mission", "Review/approve/reject submissions", "Top up funding", "Adjust live missions", "Export reports"],
    flows: [["Open dashboard", "Review queue: 3 pending", "Approve submission", "Smart contract releases reward", "Contributor Glory updates"]],
  },

  /* ─── IDENTITY & COMPETITION ─── */
  {
    id: "passport", cluster: "identity", label: "Passport (Service Record)", route: "/passport", status: "LIVE",
    purpose: "The contributor's portable identity and credential: rank, Glory, missions, win-rate, standing, streak, and the verified-contribution ledger. The signature object of the whole system.",
    users: ["contributor"],
    components: ["Service Record header (handle, tier insignia, ACTIVE status)", "Data block (rank, Glory, missions, win rate, standing, streak)", "Verified-contributions ledger grid", "Tier progression bar (Rookie→Legend)", "Mission history", "Reputation breakdown by ecosystem", "Share / public link"],
    actions: ["View own record", "Share public record", "Track tier progress", "Inspect a contribution", "Connect wallet"],
    flows: [["Earn Glory on mission", "Passport updates: Glory +, ledger cell fills", "Crosses threshold → tier up (Vanguard)", "Standing recalculated"]],
  },
  {
    id: "leaderboard", cluster: "identity", label: "Leaderboard", route: "/leaderboard", status: "LIVE",
    purpose: "Season ranking of individual contributors by Glory earned. The personal-status surface — who the top operatives are this season.",
    users: ["contributor", "visitor"],
    components: ["Season selector", "Ranked rows (rank, handle, missions, Glory, tier)", "Top-3 emphasis (gold for #1)", "Your-rank marker", "Filter by ecosystem", "Live deltas (▲▼)"],
    actions: ["Switch season", "Filter ecosystem", "Find my rank", "Open a contributor's public Passport"],
    flows: [["Open leaderboard", "Filter to my ecosystem", "Find my position", "Open rival's Passport"]],
  },
  {
    id: "wars", cluster: "identity", label: "Ecosystem Wars", route: "/wars", status: "LIVE",
    purpose: "Organization-vs-organization competition: live standings by momentum (missions issued, claimed, completed). The competitive spectacle that drives demand for Glory.",
    users: ["visitor", "contributor", "organization", "governance"],
    components: ["Season telemetry strip (ecosystems, missions, Glory, closed/24h)", "Ranked ladder (gold leader + momentum bars)", "Momentum methodology note", "Org drill-down", "Season history"],
    actions: ["Inspect standings", "Open an ecosystem", "Read momentum methodology", "Switch season"],
    flows: [["Open Wars", "See Katana leading (gold)", "Open Katana", "Browse their missions → claim"]],
  },

  /* ─── GOVERNANCE & ECONOMY ─── */
  {
    id: "governance", cluster: "econ", label: "Governance", route: "/governance", status: "SPEC",
    purpose: "The Glory-holder control surface for the protocol. Where holders see active proposals, voting power, and treasury parameters they govern — especially treasury match rate and allocation.",
    users: ["governance"],
    components: ["Active proposals list (status, quorum, time left)", "Your voting power (Glory staked)", "Treasury parameters at a glance (match rate, allocation)", "Past proposals archive", "Create proposal CTA", "Delegation panel"],
    actions: ["View proposals", "Stake Glory for voting power", "Delegate", "Open a proposal", "Create proposal"],
    flows: [["Hold Glory", "Stake for voting power", "Open active proposal", "Cast vote", "Proposal executes → treasury param changes"]],
  },
  {
    id: "proposal", cluster: "econ", label: "Proposal Detail", route: "/governance/:id", status: "SPEC",
    purpose: "A single governance proposal: rationale, on-chain action, vote tally, quorum, and the voting interface. Where treasury allocation decisions are actually made.",
    users: ["governance"],
    components: ["Proposal header (title, author, status, type)", "Rationale (long-form)", "On-chain action preview (e.g. set match rate 1.0→1.2)", "Vote tally (for/against/abstain + quorum bar)", "Vote panel (your power)", "Discussion thread", "Timeline (created→active→executed)"],
    actions: ["Read rationale", "Cast vote (for/against/abstain)", "Comment", "View on-chain action", "Queue/execute (if passed)"],
    flows: [["Open proposal", "Read 'raise treasury match to 1.2×'", "Review on-chain action", "Vote For", "Passes quorum → queued → executed"]],
  },
  {
    id: "treasury", cluster: "econ", label: "Treasury", route: "/treasury", status: "SPEC",
    purpose: "Transparent dashboard of the Glory treasury: total holdings, match commitments, deployed vs reserved, inflows/outflows, and the 50/50 token allocation. The proof that the economy is solvent and sustainable.",
    users: ["governance", "organization", "visitor"],
    components: ["Treasury total (holdings, runway)", "Allocation donut (50% Treasury / 50% Public Market)", "Match-commitment panel (committed vs available)", "Deployed-vs-reserved breakdown", "Flow ledger (deposits, matches, releases)", "Parameter readout (current match rate, set by governance)", "Per-ecosystem allocation"],
    actions: ["Inspect holdings", "View allocation", "Trace a flow", "See governance-set parameters", "Export"],
    flows: [["Open Treasury", "See match rate 1.0× (governance-set)", "Trace a mission's match", "Cross-link to the proposal that set the rate"]],
  },
];

/* token model + treasury model data (for dedicated explainer views) */
const TOKEN_SPLIT = [["Treasury", 50, C.accent, "Funds mission matching; controlled by governance; the engine of sustainable demand."], ["Public Market", 50, C.blue, "Liquid supply; organizations and users acquire Glory to participate and govern."]];
const DEMAND_LOOP = [
  ["Organizations", "need Glory to fund missions", C.gold],
  ["Treasury", "matches funding 1:1, amplifying every mission", C.accent],
  ["Contributors", "earn Glory by completing missions", C.accent],
  ["Users", "buy Glory to gain governance power", C.blue],
  ["Governance", "controls treasury match rate & allocation", C.blue],
];
const TREASURY_STEPS = [
  ["01", "Sponsor deposits", "An organization deposits Glory into a mission when creating it."],
  ["02", "Treasury matches", "The protocol treasury automatically matches the deposit (rate set by governance, e.g. 1:1)."],
  ["03", "Mission goes live", "Combined reward is escrowed in a smart contract; the mission enters the registry."],
  ["04", "Work is verified", "A contributor claims, executes, and submits proof; the organization reviews."],
  ["05", "Reward released", "On approval, the smart contract releases the full reward; Glory + reputation post to the Passport."],
];

/* ─────────── shared UI ─────────── */
function Background() {
  return (
    <div aria-hidden style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", background: C.bg }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(180deg, #131820 0%, ${C.bg} 42%, #0C1014 100%)` }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${C.line} 1px, transparent 1px)`, backgroundSize: "26px 26px", maskImage: "linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%)", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%)", opacity: .5 }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(ellipse 55% 40% at 78% -4%, ${C.accentDim}, transparent 58%)` }} />
    </div>
  );
}
function Panel({ children, style = {}, label, status }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, background: C.panel, ...style }}>
      {label && <div style={{ padding: "13px 18px", borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Mono color={C.mute2}>{label}</Mono>{status && <Mono color={C.accent} size={10.5}>{status}</Mono>}</div>}
      <div style={{ padding: 22 }}>{children}</div>
    </div>
  );
}
function H({ children, size = 32, style = {} }) {
  return <h2 style={{ fontFamily: FD, fontWeight: 800, fontSize: size, lineHeight: 1.02, letterSpacing: "-.02em", textTransform: "uppercase", margin: 0, color: C.text, ...style }}>{children}</h2>;
}

/* ─────────── left rail ─────────── */
const SPECIAL = [["overview","Overview","◇"],["sitemap","Sitemap","▦"],["treasury-model","Treasury Model","⬡"],["token-model","Token Model","◐"],["flows","Core Flows","⇄"]];
function Rail() {
  const { view, go } = useApp();
  const item = (active, onClick, label, glyph, sub) => (
    <button onClick={onClick} style={{ width: "100%", textAlign: "left", display: "flex", alignItems: "center", gap: 11, padding: "9px 14px", background: active ? C.panel2 : "transparent", border: "none", borderLeft: `2px solid ${active ? C.accent : "transparent"}`, color: active ? C.text : C.mute, cursor: "pointer", fontFamily: FB, fontSize: 13.5, transition: "background .15s" }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,.025)"; }} onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}>
      {glyph && <span style={{ color: active ? C.accent : C.mute2, fontSize: 12, width: 14, textAlign: "center" }}>{glyph}</span>}
      <span style={{ flex: 1 }}>{label}</span>{sub && <Mono size={9.5} color={C.mute2}>{sub}</Mono>}
    </button>
  );
  return (
    <aside className="g-rail" style={{ width: 268, flexShrink: 0, borderRight: `1px solid ${C.line}`, background: "rgba(18,23,28,.5)", backdropFilter: "blur(8px)", height: "100vh", position: "sticky", top: 0, overflowY: "auto" }}>
      <div style={{ padding: "22px 18px", borderBottom: `1px solid ${C.line}` }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><rect x="5" y="18" width="14" height="2.3" fill={C.accent}/><rect x="7" y="13.6" width="10" height="2.3" fill={C.accent} opacity=".7"/><rect x="9" y="9.2" width="6" height="2.3" fill={C.accent} opacity=".45"/><path d="M12 3.5l3 4H9z" fill={C.accent}/></svg>
          <span style={{ fontFamily: FD, fontWeight: 800, fontSize: 16, letterSpacing: "1px", color: C.text }}>GLORY</span>
        </span>
        <Mono size={10} style={{ display: "block", marginTop: 10 }}>Platform Architecture</Mono>
      </div>
      <div style={{ padding: "12px 0" }}>
        {SPECIAL.map(([id, label, g]) => item(view === id, () => go(id), label, g))}
      </div>
      {CLUSTERS.map(([cid, cl]) => (
        <div key={cid} style={{ paddingBottom: 8 }}>
          <div style={{ padding: "12px 18px 6px" }}><Mono size={9.5} color={C.mute2}>{cl}</Mono></div>
          {PAGES.filter((p) => p.cluster === cid).map((p) => item(view === p.id, () => go(p.id), p.label, "·", p.status))}
        </div>
      ))}
      <div style={{ padding: "16px 18px", borderTop: `1px solid ${C.line}` }}>
        <Mono size={9.5} color={C.mute2} style={{ display: "block", lineHeight: 1.8 }}>18 PAGES · 4 ACTORS<br/>LIVE = designed · SPEC = architected</Mono>
      </div>
    </aside>
  );
}

/* ─────────── PAGE DETAIL ─────────── */
function FlowStrip({ steps }) {
  return (
    <div className="g-flow" style={{ display: "flex", alignItems: "stretch", flexWrap: "wrap", gap: 0, border: `1px solid ${C.line}`, background: C.bg2 }}>
      {steps.map((s, i) => (
        <React.Fragment key={i}>
          <div style={{ flex: 1, minWidth: 120, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
            <Mono size={9.5} color={C.accent}>{String(i + 1).padStart(2, "0")}</Mono>
            <span style={{ fontFamily: FB, fontSize: 13, color: C.text, lineHeight: 1.4 }}>{s}</span>
          </div>
          {i < steps.length - 1 && <div style={{ display: "flex", alignItems: "center", color: C.mute2, padding: "0 2px" }}>→</div>}
        </React.Fragment>
      ))}
    </div>
  );
}
function PageDetail({ p }) {
  const block = (label, items, render) => (
    <div style={{ marginBottom: 30 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 12, borderBottom: `1px solid ${C.line}`, marginBottom: 16 }}><Mono color={C.accent}>{label}</Mono></div>
      {render ? render() : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
          {items.map((it, i) => <div key={i} style={{ background: C.panel, padding: "13px 15px", display: "flex", gap: 9, alignItems: "baseline" }}><span style={{ color: C.mute2, fontFamily: FM, fontSize: 10 }}>{String(i + 1).padStart(2, "0")}</span><span style={{ fontFamily: FB, fontSize: 13.5, color: C.text, lineHeight: 1.45 }}>{it}</span></div>)}
        </div>
      )}
    </div>
  );
  return (
    <div style={{ maxWidth: 980 }}>
      {/* header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
        <Mono color={C.mute2}>{p.route}</Mono>
        <span style={{ fontFamily: FM, fontSize: 10, letterSpacing: "1px", color: p.status === "LIVE" ? C.accent : C.gold, border: `1px solid ${p.status === "LIVE" ? C.accentLn : C.goldLn}`, background: p.status === "LIVE" ? C.accentDim : C.goldDim, padding: "3px 9px" }}>{p.status === "LIVE" ? "● DESIGNED" : "◇ ARCHITECTED"}</span>
      </div>
      <H size={48} style={{ marginBottom: 22 }}>{p.label}</H>
      {/* purpose + users */}
      <div className="g-pmeta" style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20, marginBottom: 36 }}>
        <Panel label="Purpose"><p style={{ fontFamily: FB, fontSize: 15.5, lineHeight: 1.65, color: C.text, margin: 0 }}>{p.purpose}</p></Panel>
        <Panel label="Primary Users"><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{p.users.map((u) => <Actor key={u} k={u} />)}</div>
          <Mono size={10} color={C.mute2} style={{ display: "block", marginTop: 16, lineHeight: 1.7 }}>Color-coded across the whole architecture.</Mono></Panel>
      </div>
      {block("Components", p.components)}
      {block("Actions", p.actions)}
      {/* flows */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 12, borderBottom: `1px solid ${C.line}`, marginBottom: 16 }}><Mono color={C.accent}>Key Flows</Mono></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>{p.flows.map((f, i) => <FlowStrip key={i} steps={f} />)}</div>
      </div>
    </div>
  );
}

/* ─────────── SPECIAL VIEWS ─────────── */
function Overview() {
  return (
    <div style={{ maxWidth: 1000 }}>
      <Mono color={C.accent} style={{ display: "block", marginBottom: 18 }}>SYSTEM // ARCHITECTURE</Mono>
      <H size={52} style={{ marginBottom: 22, maxWidth: 820 }}>The complete Glory platform</H>
      <p style={{ fontFamily: FB, fontSize: 17, lineHeight: 1.65, color: C.mute, maxWidth: 620, marginBottom: 40 }}>
        Eighteen pages, four actors, one economy. Organizations fund missions; the treasury matches that funding; contributors execute and earn Glory and reputation; Glory holders govern the treasury that powers it all. Every page below is specified with purpose, users, components, actions, and flows.
      </p>
      {/* actors */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 12, borderBottom: `1px solid ${C.line}`, marginBottom: 18 }}><Mono color={C.accent}>The Four Actors</Mono></div>
      <div className="g-grid4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 44 }}>
        {[["contributor","Earns Glory by completing missions. Carries a Passport."],["organization","Funds missions; reviews work; competes in Ecosystem Wars."],["governance","Holds & stakes Glory; controls treasury parameters."],["visitor","Evaluates the system before enrolling."]].map(([k, d]) => {
          const a = ACTORS[k];
          return <div key={k} style={{ border: `1px solid ${C.line}`, borderTop: `2px solid ${a.color}`, background: C.panel, padding: 18 }}>
            <Actor k={k} /><p style={{ fontFamily: FB, fontSize: 13, lineHeight: 1.55, color: C.mute, margin: "14px 0 0" }}>{d}</p></div>;
        })}
      </div>
      {/* clusters summary */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 12, borderBottom: `1px solid ${C.line}`, marginBottom: 18 }}><Mono color={C.accent}>Page Clusters</Mono></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
        {CLUSTERS.map(([cid, cl]) => (
          <div key={cid} style={{ background: C.panel, padding: "16px 18px", display: "grid", gridTemplateColumns: "200px 1fr", gap: 16, alignItems: "baseline" }} className="g-clusterrow">
            <Mono color={C.text}>{cl}</Mono>
            <span style={{ fontFamily: FB, fontSize: 13.5, color: C.mute }}>{PAGES.filter((p) => p.cluster === cid).map((p) => p.label).join(" · ")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Sitemap() {
  const { go } = useApp();
  return (
    <div style={{ maxWidth: 1100 }}>
      <Mono color={C.accent} style={{ display: "block", marginBottom: 18 }}>MAP // ALL SURFACES</Mono>
      <H size={48} style={{ marginBottom: 36 }}>Sitemap</H>
      <div className="g-sitemap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 16 }}>
        {CLUSTERS.map(([cid, cl]) => (
          <div key={cid} style={{ border: `1px solid ${C.line}`, background: C.panel }}>
            <div style={{ padding: "13px 16px", borderBottom: `1px solid ${C.line}` }}><Mono color={C.mute2}>{cl}</Mono></div>
            <div style={{ padding: 8 }}>
              {PAGES.filter((p) => p.cluster === cid).map((p) => (
                <button key={p.id} onClick={() => go(p.id)} style={{ width: "100%", textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "11px 12px", background: "transparent", border: "none", cursor: "pointer", borderRadius: 2, transition: "background .15s" }}
                  onMouseEnter={(e) => e.currentTarget.style.background = C.panel2} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                  <span style={{ fontFamily: FB, fontSize: 14, color: C.text }}>{p.label}</span>
                  <Mono size={9} color={p.status === "LIVE" ? C.accent : C.mute2}>{p.route}</Mono>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TreasuryModel() {
  return (
    <div style={{ maxWidth: 1000 }}>
      <Mono color={C.accent} style={{ display: "block", marginBottom: 18 }}>ECONOMY // TREASURY MATCHING</Mono>
      <H size={48} style={{ marginBottom: 22, maxWidth: 760 }}>How a mission gets funded</H>
      <p style={{ fontFamily: FB, fontSize: 16, lineHeight: 1.65, color: C.mute, maxWidth: 600, marginBottom: 44 }}>
        Every mission is funded twice: once by the sponsor, once by the protocol treasury. Matching amplifies organizational demand into double the rewards — and the match rate is a governance-controlled parameter.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 1, background: C.line, border: `1px solid ${C.line}`, marginBottom: 40 }}>
        {TREASURY_STEPS.map(([n, t, d]) => (
          <div key={n} style={{ background: C.panel, padding: "20px 22px", display: "grid", gridTemplateColumns: "60px 220px 1fr", gap: 20, alignItems: "baseline" }} className="g-tstep">
            <span style={{ fontFamily: FD, fontWeight: 800, fontSize: 30, color: C.accent, lineHeight: 1 }}>{n}</span>
            <H size={20}>{t}</H>
            <p style={{ fontFamily: FB, fontSize: 14, lineHeight: 1.6, color: C.mute, margin: 0 }}>{d}</p>
          </div>
        ))}
      </div>
      {/* worked example */}
      <Panel label="Worked Example // Match Rate 1.0×">
        <div className="g-example" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
          {[["Sponsor deposits","10,000", C.gold],["Treasury matches","10,000", C.accent],["Live reward (escrowed)","20,000", C.text]].map(([l, v, col]) => (
            <div key={l} style={{ background: C.panel, padding: "20px 18px" }}><div style={{ fontFamily: FD, fontWeight: 800, fontSize: 30, color: col }}>{v}</div><Mono style={{ display: "block", marginTop: 8 }}>{l}</Mono></div>
          ))}
        </div>
        <Mono size={10.5} color={C.mute2} style={{ display: "block", marginTop: 16, lineHeight: 1.7, textTransform: "none", letterSpacing: ".3px" }}>Smart contract escrows the full 20,000 Glory. On approved submission, the reward is released to the contributor's Passport. Match rate is set by governance (see Proposal → "set match rate").</Mono>
      </Panel>
    </div>
  );
}

function TokenModel() {
  return (
    <div style={{ maxWidth: 1000 }}>
      <Mono color={C.accent} style={{ display: "block", marginBottom: 18 }}>ECONOMY // GLORY TOKEN</Mono>
      <H size={48} style={{ marginBottom: 22, maxWidth: 760 }}>Sustainable demand for Glory</H>
      <p style={{ fontFamily: FB, fontSize: 16, lineHeight: 1.65, color: C.mute, maxWidth: 600, marginBottom: 44 }}>
        Glory is the unit of funding, the unit of reward, and the unit of governance. Demand is structural: organizations need it to fund, contributors earn it, users acquire it to govern the treasury that matches every mission.
      </p>
      {/* split */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 12, borderBottom: `1px solid ${C.line}`, marginBottom: 18 }}><Mono color={C.accent}>Allocation</Mono></div>
      <div className="g-split" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        {TOKEN_SPLIT.map(([l, pct, col, d]) => (
          <div key={l} style={{ border: `1px solid ${C.line}`, borderTop: `2px solid ${col}`, background: C.panel, padding: 22 }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}><H size={24}>{l}</H><span style={{ fontFamily: FD, fontWeight: 800, fontSize: 40, color: col }}>{pct}%</span></div>
            <p style={{ fontFamily: FB, fontSize: 13.5, lineHeight: 1.6, color: C.mute, margin: "12px 0 0" }}>{d}</p>
          </div>
        ))}
      </div>
      {/* split bar */}
      <div style={{ display: "flex", height: 10, border: `1px solid ${C.line}`, marginBottom: 44 }}>
        <div style={{ width: "50%", background: C.accentDim, borderRight: `1px solid ${C.line}` }} /><div style={{ width: "50%", background: C.blueDim }} />
      </div>
      {/* demand loop */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 12, borderBottom: `1px solid ${C.line}`, marginBottom: 18 }}><Mono color={C.accent}>The Demand Loop</Mono></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
        {DEMAND_LOOP.map(([who, what, col], i) => (
          <div key={who} style={{ background: C.panel, padding: "16px 20px", display: "grid", gridTemplateColumns: "40px 180px 1fr", gap: 16, alignItems: "center" }} className="g-loop">
            <Mono size={11} color={C.mute2}>{String(i + 1).padStart(2, "0")}</Mono>
            <span style={{ fontFamily: FD, fontWeight: 700, fontSize: 17, textTransform: "uppercase", letterSpacing: "-.01em", color: col }}>{who}</span>
            <span style={{ fontFamily: FB, fontSize: 14, color: C.mute }}>{what}</span>
          </div>
        ))}
        <div style={{ background: C.bg2, padding: "13px 20px", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: C.accent }}>↻</span><Mono size={10.5} color={C.mute} style={{ textTransform: "none", letterSpacing: ".3px" }}>Governance controls the match rate → more matching → more missions → more Glory earned & needed → loop reinforces.</Mono>
        </div>
      </div>
    </div>
  );
}

function CoreFlows() {
  const FLOWS = [
    ["Contributor — earn Glory", "contributor", ["Browse Missions registry", "Open Mission Detail", "Claim a slot", "Complete work + submit proof", "Org reviews & approves", "Smart contract releases reward", "Passport: Glory + reputation update", "Tier / standing recalculated"]],
    ["Organization — fund & run a mission", "organization", ["Open Create Mission", "Define scope + acceptance criteria", "Deposit Glory (sponsor side)", "Treasury auto-matches (1:1)", "Launch → contract escrows reward", "Review submissions in Org Dashboard", "Approve → reward released", "Standing rises in Ecosystem Wars"]],
    ["Glory holder — govern the treasury", "governance", ["Acquire Glory (public market)", "Stake for voting power in Governance", "Open a Proposal (e.g. raise match rate)", "Cast vote", "Proposal passes quorum", "On-chain action queued + executed", "Treasury match rate updates", "All future missions matched at new rate"]],
    ["Visitor — enroll", "visitor", ["Land on Homepage", "Read The System + Ecosystem Wars", "Open Apply", "Choose role", "Submit application", "Access granted", "→ Passport (contributor) or Org Dashboard (org)"]],
  ];
  return (
    <div style={{ maxWidth: 1100 }}>
      <Mono color={C.accent} style={{ display: "block", marginBottom: 18 }}>SYSTEM // CROSS-PAGE FLOWS</Mono>
      <H size={48} style={{ marginBottom: 36 }}>Core flows</H>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        {FLOWS.map(([title, actor, steps]) => (
          <div key={title}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}><Actor k={actor} /><H size={20}>{title}</H></div>
            <FlowStrip steps={steps} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────── APP ─────────── */
function Content() {
  const { view } = useApp();
  if (view === "overview") return <Overview />;
  if (view === "sitemap") return <Sitemap />;
  if (view === "treasury-model") return <TreasuryModel />;
  if (view === "token-model") return <TokenModel />;
  if (view === "flows") return <CoreFlows />;
  const p = PAGES.find((x) => x.id === view);
  return p ? <PageDetail p={p} /> : <Overview />;
}

export default function GloryArchitecture() {
  const [view, setView] = useState("overview");
  const go = useCallback((v) => { setView(v); const m = document.getElementById("g-main"); if (m) m.scrollTop = 0; window.scrollTo(0, 0); }, []);
  return (
    <App.Provider value={{ view, go }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700;800;900&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap');
        *{box-sizing:border-box}
        html,body{margin:0;background:${C.bg};color:${C.text};font-family:${FB};-webkit-font-smoothing:antialiased}
        ::selection{background:${C.accent};color:${C.bg}}
        button:focus-visible{outline:2px solid ${C.accent};outline-offset:2px}
        @media(max-width:880px){
          .g-rail{display:none!important}
          .g-grid4,.g-pmeta,.g-split,.g-example{grid-template-columns:1fr!important}
          .g-tstep,.g-loop,.g-clusterrow{grid-template-columns:1fr!important;gap:6px!important}
          .g-flow{flex-direction:column}
        }
      `}</style>
      <Background />
      <div style={{ position: "relative", zIndex: 1, display: "flex", minHeight: "100vh" }}>
        <Rail />
        <main id="g-main" style={{ flex: 1, padding: "clamp(32px,5vw,72px) clamp(24px,5vw,80px)", minWidth: 0 }}>
          <Content />
          <div style={{ marginTop: 80, paddingTop: 24, borderTop: `1px solid ${C.line}`, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <Mono>GLORY · The Mission Economy</Mono><Mono>Platform Architecture · v1</Mono>
          </div>
        </main>
      </div>
    </App.Provider>
  );
}
