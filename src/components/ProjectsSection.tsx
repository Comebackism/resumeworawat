"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { FiCheck, FiCode, FiCopy, FiExternalLink } from "react-icons/fi";
import { resumeData } from "@/lib/data";

const projects = resumeData.projects;

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy fallback
    }
  }

  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export interface ProjectsSectionProps {
  part?: "left" | "right" | "both";
  activeIndex?: number;
  onSelectIndex?: (index: number) => void;
}

export function ProjectsSection({
  part = "both",
  activeIndex,
  onSelectIndex,
}: ProjectsSectionProps) {
  const [localActive, setLocalActive] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const copyTimerRef = useRef<number | null>(null);

  const active = activeIndex ?? localActive;
  const setActive = onSelectIndex ?? setLocalActive;
  const project = projects[active] ?? projects[0];

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (key: string, value: string) => {
    const copied = await copyTextToClipboard(value);
    if (!copied) return;
    setCopiedKey(key);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      copyTimerRef.current = null;
    }, 1800);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const last = projects.length - 1;
    let next = index;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        next = index === last ? 0 : index + 1;
        break;
      case "ArrowUp":
      case "ArrowLeft":
        next = index === 0 ? last : index - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }

    event.preventDefault();
    event.stopPropagation();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const leftPage = (
    <div className="page page--left page--spread page--projects-left" id="projects">
      <div className="section-head page-section-head">
        <h2 className="section-title" id="projects-title">
          ผลงานที่ใช้งานจริง
        </h2>
        <p className="section-meta">
          Work orders
          <br />
          {projects.length} records
        </p>
      </div>

      <div className="record-line">
        <span>Work register</span>
        <span>Select a record</span>
      </div>

      <div
        className="work-register"
        role="tablist"
        aria-label="รายการผลงาน"
        aria-orientation={part === "both" ? "horizontal" : "vertical"}
      >
        {projects.map((item, index) => (
          <button
            key={item.id}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`work-tab-${item.id}`}
            aria-selected={active === index}
            aria-controls={`work-panel-${item.id}`}
            tabIndex={active === index ? 0 : -1}
            className="work-tab"
            onClick={() => setActive(index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <span className="work-num">{String(index + 1).padStart(2, "0")}</span>
            <span>
              <span className="work-title">{item.title}</span>
              <span className="work-sub">{item.role}</span>
            </span>
            <span className="work-state">{item.status}</span>
          </button>
        ))}
      </div>

      <p className="work-register-note">
        ทุก record มี repo และ demo ให้กดตรวจ · เลือก record เพื่ออ่านรายละเอียด
      </p>

      <div className="hero-foot">
        <span>Work register · {String(projects.length).padStart(2, "0")} live</span>
        <span>07 / 10</span>
      </div>
    </div>
  );

  const rightPage = (
    <div className="page page--right page--spread page--projects-right">
      <div className="record-line">
        <span>Work order</span>
        <span>WO-{String(active + 1).padStart(2, "0")}</span>
      </div>

      <div
        key={project.id}
        className="work-sheet"
        role="tabpanel"
        id={`work-panel-${project.id}`}
        aria-labelledby={`work-tab-${project.id}`}
        tabIndex={0}
      >
        <div className="work-sheet-head">
          <div>
            <span className="work-order">{project.role}</span>
            <h3 className="work-detail-title">{project.title}</h3>
          </div>
          <span className="work-state">{project.status}</span>
        </div>

        <p className="work-desc">{project.description}</p>

        <p className="work-proof">
          <strong>สิ่งนี้พิสูจน์ว่า</strong>
          <br />
          {project.proof}
        </p>

        <div className="tag-row work-tags">
          {project.tech.map((tech) => (
            <span className="tag" key={tech}>
              {tech}
            </span>
          ))}
        </div>

        {project.credentials ? (
          <div className="credential-box">
            <p className="credential-title">Test login · กดใช้ได้เลย</p>
            {project.credentials.map((account) => {
              const isCopied = copiedKey === account.username;
              const copyPayload = `${account.username} / ${account.password}`;
              return (
                <div className="cred-row" key={account.username}>
                  <span className="cred-role">{account.role}</span>
                  <span className="cred-pair">
                    <code className="cred-code">{account.username}</code>
                    <span>/</span>
                    <code className="cred-code">{account.password}</code>
                  </span>
                  <button
                    type="button"
                    className={`cred-copy-btn${isCopied ? " is-copied" : ""}`}
                    onClick={() => void handleCopy(account.username, copyPayload)}
                    aria-label={`คัดลอกบัญชีทดสอบ ${account.role} (${copyPayload})`}
                  >
                    {isCopied ? (
                      <>
                        <FiCheck size={11} aria-hidden="true" />
                        <span>คัดลอกแล้ว</span>
                      </>
                    ) : (
                      <>
                        <FiCopy size={11} aria-hidden="true" />
                        <span>คัดลอก</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
            <p className="cred-note">หลังเข้าสู่ระบบเลือกเครื่อง POS เพื่อเริ่มใช้งาน</p>
          </div>
        ) : null}

        <div className="work-actions">
          {project.demo ? (
            <a
              className="btn btn--cyan"
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FiExternalLink size={15} aria-hidden="true" /> เปิด Demo
            </a>
          ) : null}
          <a
            className="btn btn--outline"
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FiCode size={15} aria-hidden="true" /> GitHub
          </a>
        </div>
      </div>

      <div className="hero-foot">
        <span>Work order · WO-{String(active + 1).padStart(2, "0")}</span>
        <span>08 / 10</span>
      </div>
    </div>
  );

  if (part === "left") return leftPage;
  if (part === "right") return rightPage;

  return (
    <section className="record-section" aria-labelledby="projects-title">
      <div className="spread">
        {leftPage}
        {rightPage}
      </div>
    </section>
  );
}
