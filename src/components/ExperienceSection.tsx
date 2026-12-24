"use client";

import { memo, type CSSProperties } from "react";
import { FiCheck } from "react-icons/fi";
import { resumeData } from "@/lib/data";

export interface ExperienceSectionProps {
  part?: "left" | "right" | "both";
  isActive?: boolean;
}

export const ExperienceSection = memo(function ExperienceSection({
  part = "both",
  isActive = true,
}: ExperienceSectionProps) {
  const leftPage = (
    <div className="page page--left page--spread" id="experience">
      <div className="section-head page-section-head">
        <h2 className="section-title" id="experience-title">
          ประสบการณ์
        </h2>
        <p className="section-meta">
          Service history
          <br />
          2025 — now
        </p>
      </div>

      <div className="record-line">
        <span>Service entries</span>
        <span>{String(resumeData.experiences.length).padStart(2, "0")} records</span>
      </div>

      <div className={`exp-list${isActive ? " is-active-spread" : ""}`}>
        {resumeData.experiences.map((experience, index) => (
          <article
            className="exp-entry"
            key={experience.id}
            style={{ "--entry-i": index } as CSSProperties}
          >
            <div className="exp-date">{experience.period}</div>
            <div>
              <h3 className="exp-role">{experience.role}</h3>
              <span className="exp-org">{experience.company}</span>
              <p className="exp-desc">{experience.description}</p>
              <div className="tag-row">
                {experience.tags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="hero-foot">
        <span>Service history · Hat Yai</span>
        <span>03 / 10</span>
      </div>
    </div>
  );

  const rightPage = (
    <div className="page page--right page--spread">
      <div className="record-line">
        <span>Training record</span>
        <span>PSU · IT</span>
      </div>

      <div className="training-block">
        <p className="rule-label">Education</p>
        {resumeData.education.map((education) => (
          <div key={education.degree}>
            <h3 className="degree">{education.degree}</h3>
            <span className="exp-org">{education.school}</span>
            <div className="training-meta">
              <span className="tag">{education.period}</span>
              <span className="tag">GPA {education.gpa}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="training-block">
        <p className="rule-label">Certifications &amp; notes</p>
        <ul className="check-list">
          {resumeData.certifications.map((certification) => (
            <li key={certification}>
              <FiCheck size={13} aria-hidden="true" />
              <span>{certification}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="training-block">
        <p className="rule-label">Working principle</p>
        <p className="exp-desc">
          เริ่มจากปัญหาจริงของคนใช้งาน แล้วเลือกเทคโนโลยีที่ทำให้งานนั้นจบได้
          ไม่ใช่เลือกเพราะเป็นกระแส — ทุกโปรเจกต์จึงต้องมีคนกดใช้ได้จริงเสมอ
        </p>
      </div>

      <div className="hero-foot">
        <span>PSU · Information Technology</span>
        <span>04 / 10</span>
      </div>
    </div>
  );

  if (part === "left") return leftPage;
  if (part === "right") return rightPage;

  return (
    <section className="record-section" aria-labelledby="experience-title">
      <div className="spread">
        {leftPage}
        {rightPage}
      </div>
    </section>
  );
});
