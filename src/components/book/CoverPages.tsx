"use client";

import Image from "next/image";
import type { MouseEvent } from "react";
import { FiArrowRight, FiBookOpen, FiCornerDownLeft, FiRotateCcw } from "react-icons/fi";
import { resumeData } from "@/lib/data";

function isControlClick(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest("button, a"));
}

interface FrontCoverProps {
  onOpen: () => void;
}

export function FrontCover({ onOpen }: FrontCoverProps) {
  const handleSurfaceClick = (event: MouseEvent<HTMLDivElement>) => {
    if (isControlClick(event.target)) return;
    onOpen();
  };

  return (
    <div
      className="hardcover hardcover--front"
      id="cover"
      onClick={handleSurfaceClick}
    >
      <div className="hardcover-spine-hinge hardcover-spine-hinge--left" aria-hidden="true" />
      <div className="hardcover-frame" aria-hidden="true">
        <span className="hardcover-corner hardcover-corner--tr" />
        <span className="hardcover-corner hardcover-corner--br" />
      </div>

      <div className="hardcover-inner">
        <div className="cover-plate">
          <div className="cover-plate-top">
            <span>SERVICE RECORD</span>
            <span>NO. WB-2026-01</span>
          </div>

          <figure className="cover-portrait">
            <Image
              src={resumeData.avatar}
              alt={`ภาพถ่ายของ ${resumeData.name}`}
              width={400}
              height={500}
              className="cover-portrait-image"
              preload
            />
          </figure>

          <p className="cover-name-th">{resumeData.name}</p>
          <p className="cover-name-en">{resumeData.nameEn.toUpperCase()}</p>

          <div className="cover-plate-rule" aria-hidden="true" />

          <p className="cover-role">{resumeData.title}</p>
          <p className="cover-meta">3 Live Systems · Portfolio Logbook</p>
        </div>

        <div className="hardcover-footer">
          <button
            type="button"
            className="cover-open-btn"
            onClick={onOpen}
            aria-label="เปิดสมุดบันทึกไปยังหน้าโปรไฟล์"
          >
            <FiBookOpen size={15} aria-hidden="true" />
            <span>เปิดสมุดบันทึก</span>
            <FiArrowRight size={15} aria-hidden="true" />
          </button>
          <span className="cover-hint-note">คลิกหรือลากปกเพื่อเปิดอ่าน</span>
        </div>
      </div>
    </div>
  );
}

interface BackCoverProps {
  onReopen: () => void;
  onBackToContact: () => void;
}

export function BackCover({ onReopen, onBackToContact }: BackCoverProps) {
  const handleSurfaceClick = (event: MouseEvent<HTMLDivElement>) => {
    if (isControlClick(event.target)) return;
    onBackToContact();
  };

  return (
    <div
      className="hardcover hardcover--back"
      id="back-cover"
      onClick={handleSurfaceClick}
    >
      <div className="hardcover-spine-hinge hardcover-spine-hinge--right" aria-hidden="true" />
      <div className="hardcover-frame" aria-hidden="true">
        <span className="hardcover-corner hardcover-corner--tl" />
        <span className="hardcover-corner hardcover-corner--bl" />
      </div>

      <div className="hardcover-inner hardcover-inner--back">
        <div className="back-cover-seal">
          <div className="back-monogram" aria-hidden="true">
            W
          </div>
          <p className="back-deboss-code">WB-2026-01 · HAT YAI</p>
          <p className="back-deboss-sub">SERVICE LOGBOOK · {resumeData.nameEn.toUpperCase()}</p>
        </div>

        <div className="back-cover-actions">
          <button
            type="button"
            className="cover-open-btn"
            onClick={onReopen}
          >
            <FiRotateCcw size={14} aria-hidden="true" />
            <span>เปิดสมุดอีกครั้ง</span>
          </button>
          <button
            type="button"
            className="cover-ghost-btn"
            onClick={onBackToContact}
          >
            <FiCornerDownLeft size={14} aria-hidden="true" />
            <span>กลับหน้าติดต่อ</span>
          </button>
        </div>
      </div>
    </div>
  );
}
