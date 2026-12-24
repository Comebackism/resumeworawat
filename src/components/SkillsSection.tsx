"use client";

import { memo, type CSSProperties } from "react";
import { resumeData } from "@/lib/data";

const categoryOrder = ["Frontend", "Backend", "Language", "AI", "Design"];

const groups = categoryOrder
  .map((category) => ({
    category,
    items: resumeData.skills.filter((skill) => skill.category === category),
  }))
  .filter((group) => group.items.length > 0);

function withRowOffsets(list: typeof groups) {
  let cursor = 0;
  return list.map((group) => {
    const rowOffset = cursor;
    cursor += group.items.length;
    return { ...group, rowOffset };
  });
}

const leftGroups = withRowOffsets(groups.slice(0, 2));
const rightGroups = withRowOffsets(groups.slice(2));

function SkillScale({
  level,
  rowIndex,
  isCalibrated,
}: {
  level: number;
  rowIndex: number;
  isCalibrated: boolean;
}) {
  const filled = Math.max(1, Math.round(level / 10));

  return (
    <span className="skill-scale">
      <span
        className={`meter${isCalibrated ? " is-calibrated" : ""}`}
        role="img"
        aria-label={`ระดับ ${filled} จาก 10`}
      >
        {Array.from({ length: 10 }, (_, index) => (
          <span
            className={`meter-cell${index < filled ? " is-on" : ""}`}
            style={
              {
                "--cell-i": index,
                "--row-i": rowIndex,
              } as CSSProperties
            }
            key={index}
          />
        ))}
      </span>
      <span className="skill-level">{filled}/10</span>
    </span>
  );
}

function SkillGroup({
  category,
  items,
  rowOffset,
  isCalibrated,
}: {
  category: string;
  items: typeof resumeData.skills;
  rowOffset: number;
  isCalibrated: boolean;
}) {
  return (
    <div>
      <h3 className="skill-group-title">{category}</h3>
      {items.map((skill, index) => (
        <div className="skill-row" key={skill.name} tabIndex={0}>
          <span className="skill-name">{skill.name}</span>
          <SkillScale
            level={skill.level}
            rowIndex={rowOffset + index}
            isCalibrated={isCalibrated}
          />
        </div>
      ))}
    </div>
  );
}

export interface SkillsSectionProps {
  part?: "left" | "right" | "both";
  isActive?: boolean;
}

export const SkillsSection = memo(function SkillsSection({
  part = "both",
  isActive = true,
}: SkillsSectionProps) {
  const leftPage = (
    <div className="page page--left page--spread" id="skills">
      <div className="section-head page-section-head">
        <h2 className="section-title" id="skills-title">
          ทักษะและเครื่องมือ
        </h2>
        <p className="section-meta">
          Calibration sheet
          <br />
          {resumeData.skills.length} items
        </p>
      </div>

      <div className="record-line">
        <span>Calibration / core</span>
        <span>Front &amp; back</span>
      </div>

      <div className="skill-groups">
        {leftGroups.map((group) => (
          <SkillGroup
            key={group.category}
            category={group.category}
            items={group.items}
            rowOffset={group.rowOffset}
            isCalibrated={isActive}
          />
        ))}
      </div>

      <div className="meter-legend">
        <span className="meter is-calibrated">
          <span className="meter-cell is-on" />
          <span className="meter-cell" />
          <span className="meter-cell" />
        </span>
        <span>ประเมินจากงานที่ทำจริง · 10 = ใช้งานคล่อง</span>
      </div>

      <div className="hero-foot">
        <span>Calibration core · 01</span>
        <span>05 / 10</span>
      </div>
    </div>
  );

  const rightPage = (
    <div className="page page--right page--spread">
      <div className="record-line">
        <span>Calibration / tools</span>
        <span>Daily stack</span>
      </div>

      <div className="skill-groups">
        {rightGroups.map((group) => (
          <SkillGroup
            key={group.category}
            category={group.category}
            items={group.items}
            rowOffset={group.rowOffset}
            isCalibrated={isActive}
          />
        ))}
      </div>

      <p className="stack-label">Tech stack ที่ใช้เป็นประจำ</p>
      <div className="stack-grid">
        {resumeData.techStack.map((tech) => (
          <span className="stack-tag" key={tech.name}>
            {tech.name}
          </span>
        ))}
      </div>

      <div className="hero-foot">
        <span>Daily toolkit · {resumeData.techStack.length} items</span>
        <span>06 / 10</span>
      </div>
    </div>
  );

  if (part === "left") return leftPage;
  if (part === "right") return rightPage;

  return (
    <section className="record-section" aria-labelledby="skills-title">
      <div className="spread">
        {leftPage}
        {rightPage}
      </div>
    </section>
  );
});
