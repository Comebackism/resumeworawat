"use client";

import { memo, useEffect, useRef, useState } from "react";
import {
  FiArrowUpRight,
  FiCheck,
  FiCopy,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiRotateCcw,
  FiScissors,
} from "react-icons/fi";
import { resumeData } from "@/lib/data";
import { copyTextToClipboard } from "@/lib/clipboard";
import type { ToastPayload } from "@/components/book/LogbookToast";

export interface ContactSectionProps {
  part?: "left" | "right" | "both";
  onNavigate?: (spread: number) => void;
  onNotify?: (payload: ToastPayload) => void;
}

export const ContactSection = memo(function ContactSection({
  part = "both",
  onNavigate,
  onNotify,
}: ContactSectionProps) {
  const [emailCopied, setEmailCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    const copied = await copyTextToClipboard(resumeData.email);
    if (!copied) {
      onNotify?.({
        message: "ไม่สามารถคัดลอกอีเมลอัตโนมัติได้ กรุณาคัดลอกจากลิงก์",
        tone: "info",
      });
      return;
    }
    setEmailCopied(true);
    onNotify?.({
      message: "คัดลอกอีเมลแล้ว",
      tone: "check",
    });
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setEmailCopied(false);
      copyTimerRef.current = null;
    }, 1800);
  };
  const leftPage = (
    <div className="page page--left page--spread page--contact-left" id="contact">
      <div className="record-line">
        <span>Contact stub</span>
        <span>05 / 05</span>
      </div>

      <div className="tear-line">
        <FiScissors className="tear-scissors" size={12} aria-hidden="true" /> ตัดตรงนี้
      </div>

      <div className="contact-body">
        <h2 className="contact-title" id="contact-title">
          สนใจร่วมงาน
          <br />
          กับผม?
        </h2>
        <p className="contact-copy">
          กำลังมองหานักพัฒนาที่พร้อมลงมือทำและเรียนรู้อยู่ใช่ไหมครับ
          ส่งข้อความมาคุยกันได้เลย — พร้อมเริ่มงานและพร้อมทำให้งานนั้นจบจริง
        </p>
        <div className="contact-actions">
          <a className="btn btn--ink" href={`mailto:${resumeData.email}`}>
            ส่งอีเมลหาผม <FiMail size={15} aria-hidden="true" />
          </a>
          <a
            className="btn btn--outline"
            href={resumeData.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn <FiArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>

        <div className="hero-social contact-social">
          <a href={resumeData.github} target="_blank" rel="noopener noreferrer">
            <FiGithub size={13} aria-hidden="true" /> github.com/Comebackism
          </a>
          <a href={resumeData.linkedin} target="_blank" rel="noopener noreferrer">
            <FiLinkedin size={13} aria-hidden="true" /> worawat-boonrueng
          </a>
        </div>
      </div>

      <div className="hero-foot">
        <span>Tear-off stub · Direct</span>
        <span>09 / 10</span>
      </div>
    </div>
  );

  const rightPage = (
    <div className="page page--right page--spread page--contact-right">
      <div className="record-line">
        <span>Service request</span>
        <span>Slip WB-05</span>
      </div>

      <div className="request-slip">
        <p className="request-slip-title">Service request</p>
        <div className="request-row">
          <span className="request-key">Email</span>
          <span className="request-val request-val--email">
            <a className="text-link" href={`mailto:${resumeData.email}`}>
              {resumeData.email}
            </a>
            <button
              type="button"
              className={`cred-copy-btn request-copy-btn${emailCopied ? " is-copied" : ""}`}
              onClick={() => void handleCopyEmail()}
              aria-label={`คัดลอกอีเมล ${resumeData.email}`}
            >
              {emailCopied ? (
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
          </span>
        </div>
        <div className="request-row">
          <span className="request-key">Location</span>
          <span className="request-val">{resumeData.location}</span>
        </div>
        <div className="request-row">
          <span className="request-key">Status</span>
          <span className="request-val">พร้อมเริ่มงาน · Internship / Junior</span>
        </div>
        <div className="request-row">
          <span className="request-key">Links</span>
          <span className="request-val">
            <a
              className="text-link"
              href={resumeData.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            {" · "}
            <a
              className="text-link"
              href={resumeData.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          </span>
        </div>
      </div>

      <div className="book-end-card">
        <div className="book-end-line">
          <span>End of record · ขอบคุณที่อ่านจนจบ</span>
          <span>05 / 05</span>
        </div>

        {onNavigate ? (
          <div className="book-end-actions">
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => onNavigate(1)}
            >
              <FiRotateCcw size={14} aria-hidden="true" /> กลับหน้าแรก
            </button>
          </div>
        ) : null}
      </div>

      <div className="hero-foot">
        <span>End of record</span>
        <span>10 / 10</span>
      </div>
    </div>
  );

  if (part === "left") return leftPage;
  if (part === "right") return rightPage;

  return (
    <section className="record-section" aria-labelledby="contact-title">
      <div className="spread">
        {leftPage}
        {rightPage}
      </div>
    </section>
  );
});
