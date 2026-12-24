"use client";

import Image from "next/image";
import { memo, type MouseEvent } from "react";
import { FiArrowRight, FiBookOpen } from "react-icons/fi";
import { resumeData } from "@/lib/data";

function isControlClick(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest("button, a"));
}

interface FrontCoverProps {
  onOpen: () => void;
  isMobile?: boolean;
}

export const FrontCover = memo(function FrontCover({
  onOpen,
  isMobile = false,
}: FrontCoverProps) {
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
          <span className="cover-hint-note">
            {isMobile ? "แตะปุ่มหรือปัดซ้ายเพื่อเปิดอ่าน" : "คลิกหรือลากปกเพื่อเปิดอ่าน"}
          </span>
        </div>
      </div>
    </div>
  );
});
