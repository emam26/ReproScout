import { useRef, useState, type KeyboardEvent } from "react";
import { CodeBlock } from "./CodeBlock";
import {
  cloneCommands,
  documentationGroups,
  installCommands,
  preflightCommands,
  prerequisiteCommands,
  reportTabs,
  repositoryUrl,
  workflow,
} from "./content";

const ledgerRows = [
  { check: "Python runtime", status: "Verified", tone: "ok", text: "Python 3.11 available in the sandbox" },
  { check: "Dependencies", status: "Verified", tone: "ok", text: "Declared packages installed" },
  { check: "System tool", status: "Missing", tone: "bad", text: "A documented prerequisite is absent" },
  { check: "Import checks", status: "Partial", tone: "warn", text: "2 of 3 modules imported" },
  { check: "GPU workflow", status: "Unverified", tone: "unk", text: "GPU steps remain unchecked" },
] as const;

export function HeroSection() {
  return (
    <div className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-content">
          <h1>Check a research repo’s <span>setup.</span></h1>
          <p className="lede">Run an environment preflight in Docker. ReproScout records what installed, which checks passed, and what still blocks setup.</p>
          <div className="cta">
            <a className="btn btn-primary" href="#install">Get started <span aria-hidden="true">→</span></a>
            <a className="btn btn-quiet" href="#outputs">Explore reports</a>
          </div>
        </div>
        <figure aria-label="Illustrative evidence ledger" className="ledger">
          <div className="ledger-bar">
            <strong>environment-report.md</strong>
            <span>Example report</span>
          </div>
          <div className="ledger-source"><code>OWNER/REPOSITORY</code><span>Pinned revision</span></div>
          <ol>
            {ledgerRows.map((row) => (
              <li key={row.check}>
                <span className="ledger-check"><strong>{row.check}</strong><span>{row.text}</span></span>
                <span className={`st ${row.tone}`}>{row.status}</span>
              </li>
            ))}
          </ol>
          <figcaption className="verdict"><strong>Partial readiness</strong><span>One missing tool blocks full setup.</span></figcaption>
        </figure>
      </div>
    </div>
  );
}

export function WorkflowSection() {
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = workflow[selected];

  const selectStage = (index: number, focus = false) => {
    setSelected(index);
    if (focus) tabRefs.current[index]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    let nextIndex: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (selected + 1) % workflow.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (selected - 1 + workflow.length) % workflow.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = workflow.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectStage(nextIndex, true);
  };

  return (
    <section aria-labelledby="how-h" className="s" id="how">
      <div className="wrap">
        <div className="head">
          <h2 id="how-h">How preflight works</h2>
          <p className="sec-intro">Every assessment starts by recording the repository and the exact revision it used.</p>
        </div>
        <div aria-label="Workflow stages" className="track" role="tablist">
          {workflow.map((stage, index) => (
            <button
              aria-controls={`p-${stage.id}`}
              aria-selected={selected === index}
              className="node"
              id={`t-${stage.id}`}
              key={stage.id}
              onClick={() => selectStage(index)}
              onKeyDown={handleKeyDown}
              ref={(element) => { tabRefs.current[index] = element; }}
              role="tab"
              tabIndex={selected === index ? 0 : -1}
              type="button"
            >
              <span className="dot">{stage.number}</span>
              <span className="nm">{stage.title}</span>
            </button>
          ))}
        </div>
        {workflow.map((stage, index) => (
          <div aria-labelledby={`t-${stage.id}`} className="panel" hidden={selected !== index} id={`p-${stage.id}`} key={stage.id} role="tabpanel">
            <p className="lead">{stage.lead}</p>
            <ul>{stage.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        ))}
        <p className="note">The verifier assigns status from command results, expected files, and environment checks.</p>
      </div>
    </section>
  );
}

export function InstallationSection() {
  const [method, setMethod] = useState<"uv" | "pip">("uv");
  const methodTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const methodTabs = [
    { id: "uv", label: "uv", command: installCommands.uv },
    { id: "venv", label: "venv + pip", command: installCommands.pip },
  ] as const;

  const selectMethod = (nextMethod: "uv" | "pip", focus = false) => {
    setMethod(nextMethod);
    if (focus) methodTabRefs.current[nextMethod === "uv" ? 0 : 1]?.focus();
  };

  const handleMethodKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const currentIndex = method === "uv" ? 0 : 1;
    let nextIndex: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (currentIndex + 1) % methodTabs.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (currentIndex - 1 + methodTabs.length) % methodTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = methodTabs.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectMethod(nextIndex === 0 ? "uv" : "pip", true);
  };

  return (
    <section aria-labelledby="in-h" className="s" id="install">
      <div className="wrap">
        <div className="head">
          <h2 id="in-h">Install and run a preflight</h2>
          <p className="sec-intro">Install the CLI from source, then run it against a public repository.</p>
        </div>
        <div className="install-grid">
          <aside aria-labelledby="install-prerequisites" className="aside">
            <h3 id="install-prerequisites">Before you install</h3>
            <dl>
              <div><dt>Python 3.11+</dt><dd>Required for the CLI.</dd></div>
              <div><dt>Git</dt><dd>Used to clone the source checkout.</dd></div>
              <div><dt>Docker</dt><dd>Install separately for sandboxed preflight. ReproScout reuses a healthy runtime.</dd></div>
            </dl>
            <p>Native Windows and macOS setup still needs platform verification.</p>
          </aside>
          <ol className="steps">
            <li>
              <div>
                <h3>Clone the repository</h3>
                <CodeBlock command={cloneCommands} copyLabel="Copy clone commands" />
              </div>
            </li>
            <li>
              <div>
                <h3>Install the CLI</h3>
                <p>Choose uv or a standard virtual environment.</p>
                <div aria-label="Install method" className="tabs-mini" role="tablist">
                  {methodTabs.map((tab, index) => (
                    <button
                      aria-controls={`p-${tab.id}`}
                      aria-selected={method === (tab.id === "uv" ? "uv" : "pip")}
                      id={`t-${tab.id}`}
                      key={tab.id}
                      onClick={() => selectMethod(tab.id === "uv" ? "uv" : "pip")}
                      onKeyDown={handleMethodKeyDown}
                      ref={(element) => { methodTabRefs.current[index] = element; }}
                      role="tab"
                      tabIndex={method === (tab.id === "uv" ? "uv" : "pip") ? 0 : -1}
                      type="button"
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                {methodTabs.map((tab) => (
                  <CodeBlock
                    ariaLabelledBy={`t-${tab.id}`}
                    command={tab.command}
                    copyLabel={`Copy ${tab.label} installation commands`}
                    hidden={method !== (tab.id === "uv" ? "uv" : "pip")}
                    id={`p-${tab.id}`}
                    key={tab.id}
                    role="tabpanel"
                  />
                ))}
              </div>
            </li>
            <li>
              <div>
                <h3>Check your prerequisites</h3>
                <p><code>doctor</code> checks your machine. The dry run shows what setup would do.</p>
                <CodeBlock command={prerequisiteCommands} copyLabel="Copy prerequisite commands" />
                <details className="setup-details">
                  <summary>Install missing tools if needed</summary>
                  <p>Setup asks for your approval before installing anything.</p>
                  <CodeBlock command="reproscout setup" copyLabel="Copy setup command" />
                </details>
              </div>
            </li>
            <li>
              <div>
                <h3>Run a preflight</h3>
                <p>Replace the placeholder with a public repository.</p>
                <CodeBlock command={preflightCommands} copyLabel="Copy preflight command" />
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

export function ReportsSection() {
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectReport = (index: number, focus = false) => {
    setSelected(index);
    if (focus) tabRefs.current[index]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    let nextIndex: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (selected + 1) % reportTabs.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (selected - 1 + reportTabs.length) % reportTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = reportTabs.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectReport(nextIndex, true);
  };

  return (
    <section aria-labelledby="out-h" className="s" id="outputs">
      <div className="wrap">
        <div className="head">
          <h2 id="out-h">Read the preflight results</h2>
          <p className="sec-intro">A completed preflight writes a report, structured evidence, and an agent handoff to its run directory.</p>
        </div>
        <div className="out-grid">
          <div aria-label="Report files" aria-orientation="vertical" className="filelist" role="tablist">
            {reportTabs.map((report, index) => (
              <button
                aria-controls={`p-${report.id}`}
                aria-selected={selected === index}
                className="file"
                id={`t-${report.id}`}
                key={report.id}
                onClick={() => selectReport(index)}
                onKeyDown={handleKeyDown}
                ref={(element) => { tabRefs.current[index] = element; }}
                role="tab"
                tabIndex={selected === index ? 0 : -1}
                type="button"
              >
                <code>{report.name}</code><span>{report.audience}</span>
              </button>
            ))}
          </div>
          <div className="preview">
            {reportTabs.map((report, index) => (
              <div aria-labelledby={`t-${report.id}`} className="panel" hidden={selected !== index} id={`p-${report.id}`} key={report.id} role="tabpanel">
                <div className="body">
                  <h3>{report.name}</h3>
                  <p>{report.whatItIs}</p>
                  <dl><dt>Contents</dt><dd>{report.whatItSeparates}</dd></dl>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ScopeSection() {
  return (
    <section aria-labelledby="sc-h" className="s" id="scope">
      <div className="wrap">
        <div className="head">
          <h2 id="sc-h">Understand preflight scope</h2>
        </div>
        <div className="scope">
          <div className="yes">
            <h3>What preflight checks</h3>
            <dl>
              <div className="row"><dt>Environment preflight</dt><dd>Detects requirements, dependencies, system tools, and missing prerequisites.</dd></div>
              <div className="row"><dt>Isolated execution</dt><dd>Controlled Docker runs for permitted setup and lightweight checks.</dd></div>
              <div className="row"><dt>Optional reasoning</dt><dd>Configured LLM providers can interpret instructions and errors.</dd></div>
            </dl>
          </div>
          <div className="no">
            <h3>What needs separate evidence</h3>
            <dl>
              <div className="row"><dt>Research results</dt><dd>Experiments, training, and paper claims require an explicit audit and their own verification.</dd></div>
              <div className="row"><dt>Isolation guarantees</dt><dd>The Docker sandbox is one layer of protection. Review its policy and configuration before running sensitive workloads.</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DocumentationSection() {
  return (
    <section aria-labelledby="dc-h" className="s" id="docs">
      <div className="wrap">
        <div className="head">
          <h2 id="dc-h">Documentation</h2>
        </div>
        <div className="docs">
          {documentationGroups.map((group) => (
            <div className="docs-group" key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map((link) => (
                  <li key={link.path}>
                    <a href={`${repositoryUrl}/blob/main/${link.path}`} rel="noreferrer" target="_blank">
                      <span><strong>{link.label}</strong><span>{link.detail}</span></span>
                      <span aria-hidden="true" className="external-arrow" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
