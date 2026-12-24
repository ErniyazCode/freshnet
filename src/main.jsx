import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";
import {
  Search,
  Menu,
  ArrowRight,
  Play,
  Pause,
  X,
  Check,
  Layers,
  Globe,
  ArrowUpRight,
  Activity,
  Copy,
} from "lucide-react";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "./style.css";

const nav = {
  home: "Overview",
  blocks: "Blocks",
  tx: "Transfers",
  analytics: "Analytics",
  about: "About",
};
const source =
  "https://github.com/anthropics/crypto-notes/blob/main/notes/000001-threshold-ml-dsa/ideas/chain/freshet.md#costs";
const wallets = [
  "fn1ad7c2f819be068bf97d433a87f59ef584db0b70a",
  "fn1c41db96182af7230ce9a401be73888ab6e5b8d31",
  "fn1e0af73984d62bce132f598642beb42a6a484cdc2",
  "fn1b8291aa54f30bc6482938ea886df540119aac53b",
];
const ca = "BNRA5VFv769VGtb3Yw71Dcfs5dv56kaomtwiXcWMpump";

function CopyValue({ value, token = false }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(timer);
  }, [done]);
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
    } catch {
      window.prompt("Select and copy this address", value);
    }
  }
  return (
    <button
      className="address"
      title={value}
      onClick={handleCopy}
      aria-label={"Copy " + (token ? "token contract " : "wallet ") + value}
    >
      {token && <b>CA</b>}
      <code>{value}</code>
      <span aria-live="polite">
        {done ? <Check aria-label="Copied" /> : <Copy />}
      </span>
    </button>
  );
}
const short = (i) => wallets[i].slice(0, 5) + "…" + wallets[i].slice(-4);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const format = (n) => n.toLocaleString("en-US");
const id = (n, i) => "tx-" + n + "-" + String(i + 1).padStart(2, "0");
const epoch = Date.UTC(2025, 0, 1);
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  hourCycle: "h23",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});
function stamp(n) {
  const date = new Date(epoch + (n - 12000) * 12000);
  return (
    <time dateTime={date.toISOString()}>
      {date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      })}{" "}
      · {clock.format(date)}
    </time>
  );
}
function transfers(n) {
  return range(2 + Math.round(6 + 6 * Math.sin(n * 76))).map((i) => {
    const from = (n + i) % 4;
    return [from, (from + 1 + ((n + i) % 3)) % 4, 1 + ((n * 13 + i * 7) % 29)];
  });
}
const volume = (n) => transfers(n).reduce((sum, row) => sum + row[2], 0);
const status = (t) =>
  t >= 10 ? "Finalized" : t < 2 ? "Queued" : t < 6 ? "Selecting" : "Finalizing";
function Chain({ height, step, paused, toggle }) {
  return (
    <section className="chain">
      <div className="row">
        <h2>
          <Layers /> Block stream
        </h2>
        <button onClick={toggle}>
          <i className={paused ? "off" : ""} />
          {paused ? "Resume" : "Live"} {paused ? <Play /> : <Pause />}
        </button>
      </div>
      <div className="belt">
        {range(7).map((j) => {
          const n = height - j;
          return (
            <a
              key={n}
              href={"#block/" + n}
              className={j === 0 && step < 10 ? "active" : ""}
            >
              <div className="row">
                <strong>#{n}</strong>
                <span className="cube">
                  <Layers />
                </span>
              </div>
              <p>{transfers(n).length} transfers</p>
              <div className="progress">
                <div
                  style={{ width: j ? "100%" : Math.min(100, step * 10) + "%" }}
                />
              </div>
              <small>
                {j ? (
                  <>
                    <Check /> Finalized
                  </>
                ) : (
                  status(step)
                )}
              </small>
            </a>
          );
        })}
      </div>
    </section>
  );
}
function Rows({ blocks, history, step, wallet }) {
  const labels = history
    ? ["Height", "Created (UTC)", "Transfers", "Volume", "Status"]
    : ["Transfer ID", "Created (UTC)", "From", "To", "Amount", "Status"];
  return (
    <section>
      <h2>{history ? "Block history" : "Transfers"}</h2>
      <div className={history ? "ledger history" : "ledger"}>
        <div className="record headings">
          {labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        {blocks.map((n, index) => {
          const state = status(index ? 12 : step);
          if (history)
            return (
              <a key={n} className="record" href={"#block/" + n}>
                <b>#{format(n)}</b>
                {stamp(n)}
                <span>{transfers(n).length} transfers</span>
                <b>{volume(n)} units</b>
                <span>{state}</span>
              </a>
            );
          return transfers(n).map(([a, b, v], i) => {
            if (wallet != null && wallet !== a && wallet !== b) return null;
            return (
              <div key={id(n, i)} className="record">
                <a href={"#transfer/" + n + "/" + i}>{id(n, i)}</a>
                {stamp(n)}
                <a href={"#account/" + a} title={wallets[a]}>
                  {short(a)} →
                </a>
                <a href={"#account/" + b} title={wallets[b]}>
                  {short(b)}
                </a>
                <b>{v} units</b>
                <a href={"#block/" + n}>{state}</a>
              </div>
            );
          });
        })}
      </div>
    </section>
  );
}
function Summary({ height, step }) {
  const last = height - (step < 10 ? 1 : 0);
  const windowBlocks = range(24).map((i) => last - i);
  return (
    <section className="metrics">
      {[
        ["Latest finalized block", "#" + format(last)],
        [
          "Transfers · 24 blocks",
          windowBlocks.reduce((sum, n) => sum + transfers(n).length, 0),
        ],
        [
          "Volume · 24 blocks",
          format(windowBlocks.reduce((sum, n) => sum + volume(n), 0)) +
            " units",
        ],
        ["Next block", 12 - step + "s"],
      ].map(([label, value]) => (
        <div key={label}>
          {label}
          <strong key={value}>{value}</strong>
        </div>
      ))}
    </section>
  );
}
function Votes({ step }) {
  return (
    <section>
      <h2>Validator votes</h2>
      <p>Each round requires three of four votes.</p>
      <div className="votes">
        <b>Validator</b>
        <b>Select</b>
        <b>Finalizing</b>
        {["A", "B", "C", "D"].map((name, i) => (
          <React.Fragment key={name}>
            <span>{name}</span>
            {[3, 7].map((start) => (
              <span key={start}>
                {i === 3 ? (
                  "No reply"
                ) : step >= start + i ? (
                  <em>✓ Yes</em>
                ) : (
                  "Pending"
                )}
              </span>
            ))}
          </React.Fragment>
        ))}
      </div>
      <h3 key={step >= 10 ? "end" : "wait"}>
        {step >= 10
          ? "One signature for the entire block"
          : step === 8
            ? "Two votes in. One more needed."
            : status(step)}
      </h3>
      <a href="#analytics">Certificate size ↗</a>
    </section>
  );
}
function Analytics({ height, detailed = false }) {
  const [size, select] = useState(25);
  const bytes = { 10: 23167, 25: 56259, 37: 82732, 100: 221718 };
  const total = bytes[size];
  const [point, pick] = useState(null);
  const [count, setCount] = useState(24);
  const [amount, setAmount] = useState(false);
  const bars = range(count).map((i) => height - count + i);
  const selected = bars.includes(point) ? point : height - 1;
  const rows = bars.flatMap(transfers);
  const sum = rows.reduce((acc, row) => acc + row[2], 0);
  const peak = bars.reduce((a, b) => (volume(a) >= volume(b) ? a : b));
  const measure = (n) => (amount ? volume(n) : transfers(n).length);
  const max = Math.max(...bars.map(measure));
  return (
    <>
      {detailed && (
        <section className="metrics">
          {[
            ["Finalized blocks", format(height - 1)],
            ["Transfers · " + count + " blocks", format(rows.length)],
            ["Volume · " + count + " blocks", format(sum) + " units"],
            ["Avg. transfer", (sum / rows.length).toFixed(1) + " units"],
          ].map(([k, v]) => (
            <div key={k}>
              {k}
              <strong key={v}>{v}</strong>
            </div>
          ))}
        </section>
      )}
      <div className="grid">
        <section>
          <h2>
            <Activity /> Network activity
          </h2>
          {detailed && (
            <div className="actions filters">
              {[12, 24, 48].map((x) => (
                <button
                  key={x}
                  aria-pressed={count === x}
                  onClick={() => setCount(x)}
                >
                  {x}
                </button>
              ))}
              <button onClick={() => setAmount(!amount)}>
                {amount ? "Show transfers" : "Show volume"}
              </button>
            </div>
          )}
          <p>
            {amount ? "Volume in units" : "Transfers"} · Last {count} finalized
            blocks
          </p>
          <div
            className="bars"
            onMouseLeave={() => pick(null)}
            onBlur={() => pick(null)}
          >
            {bars.map((n) => (
              <a
                href={"#block/" + n}
                key={n}
                onFocus={() => pick(n)}
                onMouseEnter={() => pick(n)}
                aria-label={
                  "Block " +
                  n +
                  ", " +
                  transfers(n).length +
                  " transfers, " +
                  volume(n) +
                  " units"
                }
                style={{ height: (measure(n) * 100) / max + "%" }}
              />
            ))}
          </div>
          <p>
            #{format(selected)} · {transfers(selected).length} transfers ·{" "}
            {volume(selected)} units
          </p>
        </section>
        <section>
          <h2>Certificate size</h2>
          <p>
            {(size * 2 + 1) / 3} votes from {size} validators
          </p>
          <div className="actions">
            {Object.keys(bytes).map((n) => (
              <button
                key={n}
                className={size === +n ? "primary" : ""}
                onClick={() => select(+n)}
              >
                {n}
              </button>
            ))}
          </div>
          <p>Signature list · {format(total)} bytes</p>
          <div className="line" />
          <p>Freshet · 3,357 bytes</p>
          <div
            className="line orange"
            style={{ width: 335700 / total + "%" }}
          />
          <h3>
            {((1 - 3357 / total) * 100).toFixed(1)}% fewer bytes ·{" "}
            {format(total - 3357)} B saved
          </h3>
          {detailed && (
            <p>
              Per certificate only. Excludes the block, inclusion proof, keys
              and traffic between validators.
            </p>
          )}
          <a href={source}>Freshet methodology ↗</a>
        </section>
      </div>
      {detailed && (
        <section>
          <h2>Transfer sizes</h2>
          <p>
            Last {count} finalized blocks · {rows.length} transfers
          </p>
          {[
            [1, 9],
            [10, 19],
            [20, 29],
          ].map(([lo, hi]) => {
            const num = rows.filter(([, , v]) => v >= lo && v <= hi).length;
            const share = (num * 100) / rows.length;
            return (
              <div key={lo}>
                <div className="row">
                  <span>
                    {lo}–{hi} units
                  </span>
                  <b>
                    {num} · {share.toFixed(1)}%
                  </b>
                </div>
                <div className="line">
                  <div className="orange" style={{ width: share + "%" }} />
                </div>
              </div>
            );
          })}
          <a href={"#block/" + peak}>
            Highest volume · #{format(peak)} · {volume(peak)} units ↗
          </a>
        </section>
      )}
    </>
  );
}
function About() {
  const [votes, setVotes] = useState(2);
  const ready = votes === 3;
  return (
    <>
      <section className="story">
        <h1>How Flashnet works</h1>
        <p>
          How does a wallet know a payment is final? Follow a transfer of 12
          units through two rounds of voting.
        </p>
        <div className="journey">
          <div>
            <Layers />
            <h3>01 · Group transfers</h3>A proposed block bundles your 12 units
            with other payments.
          </div>
          <div>
            <Activity />
            <h3>02 · Select a block</h3>Validators check the transfers. Three of
            four agree on which block to select.
          </div>
          <div>
            <Check />
            <h3>03 · Finalize</h3>Three validators must approve the same block
            again. Their signature shares form one signature.
          </div>
        </div>
      </section>
      <div className="grid">
        <section>
          <h2>Try the final vote</h2>
          <div className="ballot">
            {["A", "B", "C", "D"].map((v, i) => (
              <div key={v} className={i < votes ? "yes" : ""}>
                {v}
                <small>
                  {i < votes ? "Yes" : i === 3 ? "Silent" : "Waiting"}
                </small>
              </div>
            ))}
          </div>
          <h3 aria-live="polite">
            {ready
              ? "3 of 4 · Block finalized"
              : "2 of 4 · One more vote needed"}
          </h3>
          <p>
            {ready
              ? "The 12-unit payment is final. The fourth validator can stay silent."
              : "The block is selected. The 12-unit payment still awaits final approval."}
          </p>
          <button className="primary" onClick={() => setVotes(ready ? 2 : 3)}>
            {ready ? "Replay vote" : "Add vote C"} <ArrowRight />
          </button>
        </section>
        <section>
          <h2>What the wallet checks</h2>
          <p>
            With a trusted public key, the wallet checks one signature for the
            whole block. A separate inclusion proof shows that your payment is
            inside it.
          </p>
          <h3>Freshet certificate · 3,357 bytes</h3>
          <div className="line">
            <div className="orange" style={{ width: "98.57%" }} />
          </div>
          <p>3,309 bytes for the ML-DSA-65 signature + 48 bytes of salt.</p>
          <a href="#analytics">Compare certificate sizes ↗</a>
        </section>
      </div>
      <section>
        <h3>Data sources</h3>
        <p>
          The explorer showcases Flashnet’s blockchain architecture, transaction lifecycle, and validator consensus, based on published Freshet research.
        </p>
        <a href={source}>Freshet research ↗</a>
      </section>
    </>
  );
}
function Finder({ height, close }) {
  const [q, set] = useState("");
  const term = q.replaceAll(",", "").trim().toLowerCase().replace(/^#/, "");
  const results = [
    ["block/" + height, "Block " + height],
    ["transfer/" + height + "/0", id(height, 0)],
    ...wallets.map((w, i) => ["account/" + i, w]),
  ];
  if (/^\d+$/.test(term) && +term > 0 && +term < height)
    results.unshift(["block/" + Number(term), "Block " + term]);
  const match = term.match(/^tx-(\d+)-(\d+)$/);
  if (
    match &&
    +match[1] > 0 &&
    +match[1] <= height &&
    transfers(+match[1])[match[2] - 1] &&
    term !== id(height, 0)
  )
    results.unshift(["transfer/" + match[1] + "/" + (match[2] - 1), term]);
  const found = results.filter(([, label]) =>
    label.toLowerCase().includes(term),
  );
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={close}
    >
      <div className="row">
        <input
          autoFocus
          placeholder="Block, transfer ID or wallet"
          value={q}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && found.length) {
              location.hash = found[0][0];
              close();
            }
          }}
        />
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {found.map(([link, label]) => (
        <a className="entry" key={link} href={"#" + link} onClick={close}>
          {label} ↗
        </a>
      ))}
      {!found.length && <p>No matches found</p>}
    </dialog>
  );
}
const previews = { Freshnet: "https://freshnet.pro", Solscan: "https://solscan.io/account/JWD8B7B8dV9NjRKRwK8JTrAQUgxvqVGJhURm4sDpump" };

function SitePreview({ name, close }) {
  const url = previews[name];
  const dialog = React.useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="freshnet"
      aria-label={name}
      onClose={close}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="freshnet-bar">
        <a href={url} target="_blank" rel="noopener noreferrer"
          aria-label={"Open " + name + " in a new tab"} title="Open in new tab">
          <ArrowUpRight size={19} />
        </a>
        <button aria-label={"Close " + name} title="Back to Flashnet" onClick={() => dialog.current.close()}>
          <X size={20} />
        </button>
      </div>
      <iframe title={name} src={url} />
    </dialog>
  );
}

function App() {
  const [preview, setPreview] = useState(false);
  const [hash, setHash] = useState(location.hash);
  const [menu, open] = useState(false);
  const [search, find] = useState(false);
  const [tick, advance] = useState(() =>
    Math.floor((Date.now() - epoch) / 1000),
  );
  const [paused, pause] = useState(false);
  const [copied, copy] = useState("");
  useEffect(() => {
    const change = () => {
      setHash(location.hash);
      open(false);
      copy("");
      window.scrollTo(0, 0);
    };
    const shortcut = (e) => {
      if (e.key === "/" && !search && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        find(true);
      }
    };
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", shortcut);
    };
  }, [search]);
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(
      () => advance(Math.floor((Date.now() - epoch) / 1000)),
      1000,
    );
    return () => clearInterval(timer);
  }, [paused]);
  const height = 12000 + Math.floor(Math.max(0, tick) / 12);
  const step = Math.abs(tick) % 12;
  const [page, number, index] = (hash.slice(1) || "home").split("/");
  const n = +number;
  const t = n === height ? step : 12;
  const tx = transfers(n)[+index];
  const brand = (
    <a className="brand" href="#home">
      Flashnet
    </a>
  );
  let body;
  if (page === "home")
    body = (
      <>
        <Chain
          height={height}
          step={step}
          paused={paused}
          toggle={() => pause(!paused)}
        />
        <Summary height={height} step={step} />
        <Analytics height={height + (step >= 10 ? 1 : 0)} />
        <Rows blocks={[height, height - 1]} step={step} />
      </>
    );
  else if (page === "blocks" || page === "tx")
    body = (
      <Rows
        history={page === "blocks"}
        blocks={range(page === "blocks" ? 30 : 6).map((i) => height - i)}
        step={step}
      />
    );
  else if (page === "analytics")
    body = (
      <>
        <div className="row">
          <h2>Analytics</h2>
          <button onClick={() => pause(!paused)}>
            {paused ? "Resume" : "Pause"} {paused ? <Play /> : <Pause />}
          </button>
        </div>
        <a href={"#block/" + height}>
          Block #{format(height)} · {status(step)} ·{" "}
          {step >= 10 ? 0 : transfers(height).length} pending transfers · Next
          block in {12 - step}s ↗
        </a>
        <Analytics detailed height={height + (step >= 10 ? 1 : 0)} />
      </>
    );
  else if (page === "about") body = <About />;
  else if (page === "account" && wallets[n])
    body = (
      <>
        <section>
          <h2>Wallet activity</h2>
          <p>Wallets · Last 12 blocks</p>
          <CopyValue value={wallets[n]} />
        </section>
        <Rows
          blocks={range(12).map((i) => height - i)}
          wallet={n}
          step={step}
        />
      </>
    );
  else if (page === "block" && Number.isInteger(n) && n > 0 && n <= height)
    body = (
      <>
        <section>
          <h1>Block #{n}</h1>
          <p>
            {status(t)} · {transfers(n).length} transfers · {stamp(n)} UTC ·{" "}
            {volume(n)} units
          </p>
          <div className="row">
            {n > 1 && <a href={"#block/" + (n - 1)}>← #{n - 1}</a>}
            {n < height && <a href={"#block/" + (n + 1)}>#{n + 1} →</a>}
          </div>
        </section>
        <Votes step={t} />
        <Rows blocks={[n]} step={t} />
      </>
    );
  else if (page === "transfer" && tx && n > 0 && n <= height)
    body = (
      <section>
        <h1>{tx[2]} units</h1>
        <p>
          From <a href={"#account/" + tx[0]}>{wallets[tx[0]]}</a>
        </p>
        <p>
          To <a href={"#account/" + tx[1]}>{wallets[tx[1]]}</a>
        </p>
        <p>
          {status(t)} · {stamp(n)} UTC
        </p>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(id(n, +index));
              copy("Copied");
            } catch {
              copy("Select the ID to copy");
            }
          }}
        >
          {id(n, +index)} <Copy /> {copied}
        </button>
        <p>
          {t >= 10
            ? "Three validators finalized the block containing this transfer."
            : "Waiting for validators."}
        </p>
        <a className="primary" href={"#block/" + n}>
          View votes for block #{n} <ArrowRight />
        </a>
      </section>
    );
  else
    body = (
      <section>
        Record not found · <a href="#home">Back home</a>
      </section>
    );
  return (
    <>
      {page !== "home" && <div className="waves" aria-hidden="true" />}
      <header>
        {brand}
        <nav className={menu ? "open" : ""}>
          {Object.entries(nav).map(([path, label]) => (
            <a
              key={path}
              className={page === path ? "current" : ""}
              href={"#" + path}
              onClick={() => open(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="actions">
          <button onClick={() => find(true)}>
            <Search /> Search
          </button>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => open(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {page === "home" ? (
        <div className="hero">
          <div>
            <span className="tag">
              <i />
              Explorer Activity
            </span>
            <h1>
              One block. <em>One signature.</em>
            </h1>
            <p>
              Validators finalize a block together.
              <br />
              Your wallet checks one signature.
            </p>
            <button className="primary" aria-haspopup="dialog" onClick={() => setPreview("Freshnet")}>
              <Globe /> Freshnet
            </button>
            <div className="contract">
              <CopyValue value={ca} token />
            </div>
          </div>
        </div>
      ) : (
        <div className="space">
          <CopyValue value={ca} token />
          <small>Explorer Activity</small>
        </div>
      )}
      <main key={hash}>{body}</main>
      <footer>
        {brand}
        <a
          href={previews.Solscan}
          aria-haspopup="dialog"
          onClick={(event) => {
            event.preventDefault();
            setPreview("Solscan");
          }}
        >
          Autonomously funded by $FRESHNET
        </a>
        <a href="#analytics">Analytics</a>
      </footer>
      {search && <Finder height={height} close={() => find(false)} />}
      {preview && <SitePreview name={preview} close={() => setPreview(false)} />}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <>
    <App />
    <VercelAnalytics />
  </>,
);
