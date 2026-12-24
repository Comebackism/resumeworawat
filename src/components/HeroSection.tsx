"use client";

import Image from "next/image";
import { memo, type MouseEvent } from "react";
import { FiArrowUpRight, FiGithub, FiLinkedin, FiMail } from "react-icons/fi";
import { resumeData } from "@/lib/data";

export interface HeroSectionProps {
  part?: "left" | "right" | "both";
  onNavigate?: (spread: number) => void;
  hasOpened?: boolean;
}

export const HeroSection = memo(function HeroSection({
  part = "both",
  onNavigate,
  hasOpened = true,
}: HeroSectionProps) {
  const [firstName, ...rest] = resumeData.name.split(" ");
  const lastName = rest.join(" ");
  const liveProjects = resumeData.projects;
  const toolkit = resumeData.techStack.map((tech) => tech.name).slice(0, 10);

  const handleJump = (spread: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(spread);
  };

  const leftPage = (
    <div className="page page--left page--hero-left" id="profile">
      <div className="record-line">
        <span>Asset record</span>
        <span>No. WB-2026-01</span>
      </div>

      <div className="hero-head">
        <div className="portrait-wrap">
          <figure className="portrait">
            <Image
              src={resumeData.avatar}
              alt={`ภาพถ่ายของ ${resumeData.name}`}
              width={400}
              height={500}
              className="portrait-image"
              preload
            />
          </figure>
          <p className="portrait-caption">Fig. 01 · Portrait</p>
        </div>

        <div className="hero-id">
          <h1 className="hero-name" id="hero-name">
            <span>{firstName}</span>
            <span>{lastName}</span>
          </h1>
          <p className="hero-name-en">{resumeData.nameEn}</p>
          <p className="hero-role">{resumeData.title}</p>
        </div>
      </div>

      <a className="hero-proof-link" href="#projects" onClick={handleJump(4)}>
        <span>
          <strong>3 live systems</strong> · Tee Ob POS / Mjaytea / Worawat Computer
        </span>
        <FiArrowUpRight size={15} aria-hidden="true" />
      </a>

      <dl className="meta-list">
        <div className="meta-row">
          <dt className="meta-key">Location</dt>
          <dd className="meta-val">{resumeData.location}</dd>
        </div>
        <div className="meta-row">
          <dt className="meta-key">Education</dt>
          <dd className="meta-val">เทคโนโลยีสารสนเทศ · มหาวิทยาลัยสงขลานครินทร์</dd>
        </div>
        <div className="meta-row">
          <dt className="meta-key">Status</dt>
          <dd className="meta-val">พร้อมเริ่มงาน · Internship / Junior Developer</dd>
        </div>
      </dl>

      <p className="hero-bio">{resumeData.bio}</p>

      <div className="hero-bottom-row">
        <div className="hero-bottom-main">
          <div className="hero-actions">
            <a className="btn btn--ink" href="#projects" onClick={handleJump(4)}>
              ดูบันทึกผลงาน <FiArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a className="btn btn--outline" href="#contact" onClick={handleJump(5)}>
              ติดต่อ
            </a>
          </div>

          <div className="hero-social">
            <a href={resumeData.github} target="_blank" rel="noopener noreferrer">
              <FiGithub size={13} aria-hidden="true" /> GitHub
            </a>
            <a href={resumeData.linkedin} target="_blank" rel="noopener noreferrer">
              <FiLinkedin size={13} aria-hidden="true" /> LinkedIn
            </a>
            <a href={`mailto:${resumeData.email}`}>
              <FiMail size={13} aria-hidden="true" /> Email
            </a>
          </div>
        </div>

        <span className={`stamp hero-corner-stamp${hasOpened ? " is-stamped" : ""}`}>
          พร้อมเริ่มงาน
          <small>Open to work</small>
        </span>
      </div>

      <div className="hero-foot">
        <span>Service record · since 2025</span>
        <span>01 / 10</span>
      </div>
    </div>
  );

  const rightPage = (
    <div className="page page--right page--hero-right">
      <div className="record-line">
        <span>Service log</span>
        <span>3 live systems</span>
      </div>

      <p className="hero-log-intro">ระบบที่ deploy ใช้งานจริง — กดเพื่อเปิดเดโม</p>

      <div className="log-list">
        {liveProjects.map((project, index) => (
          <a
            key={project.id}
            className="log-row"
            href={project.demo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`เปิดเดโม ${project.title}`}
          >
            <span className="log-index">{String(index + 1).padStart(2, "0")}</span>
            <span>
              <span className="log-title">{project.title}</span>
              <span className="log-meta">
                {project.role} · {project.tech.slice(0, 3).join(" / ")}
              </span>
            </span>
            <span className="log-end">
              <span className="log-status">
                <span className="live-dot" aria-hidden="true" />
                {project.status}
              </span>
              <FiArrowUpRight className="log-arrow" size={14} aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>

      <ul className="hero-notes">
        <li>ลงมือทำจริง — เรียนรู้จากโปรเจกต์ที่ deploy ไม่ใช่แค่ทฤษฎี</li>
        <li>ใช้งานได้จริง — ความสวยต้องมาพร้อมประสบการณ์ที่ลื่นไหล</li>
        <li>พร้อมรับ feedback — ปรับปรุงและเรียนรู้อย่างต่อเนื่อง</li>
      </ul>

      <p className="stack-label hero-stack-label">Daily toolkit</p>
      <div className="stack-grid">
        {toolkit.map((name) => (
          <span className="stack-tag" key={name}>
            {name}
          </span>
        ))}
      </div>

      <div className="hero-foot">
        <span>Deployed on Vercel</span>
        <span>02 / 10</span>
      </div>
    </div>
  );

  if (part === "left") return leftPage;
  if (part === "right") return rightPage;

  return (
    <section className="spread hero" aria-labelledby="hero-name">
      {leftPage}
      {rightPage}
    </section>
  );
});
