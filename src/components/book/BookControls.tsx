"use client";

import { memo } from "react";
import { FiChevronLeft, FiChevronRight, FiVolume2, FiVolumeX } from "react-icons/fi";
import { BOOK_SPREADS, MAX_SPREAD, MIN_SPREAD } from "@/lib/bookConfig";

interface BookControlsProps {
  spread: number;
  soundEnabled: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectSpread: (spread: number) => void;
  onToggleSound: () => void;
}

export const BookControls = memo(function BookControls({
  spread,
  soundEnabled,
  onPrev,
  onNext,
  onSelectSpread,
  onToggleSound,
}: BookControlsProps) {
  const current = BOOK_SPREADS[spread] ?? BOOK_SPREADS[0];
  const canPrev = spread > MIN_SPREAD;
  const canNext = spread < MAX_SPREAD;

  return (
    <div className="book-controls" role="region" aria-label="ตัวควบคุมการพลิกหน้าสมุด">
      <button
        type="button"
        className="ctrl-btn"
        onClick={onPrev}
        disabled={!canPrev}
        aria-label="พลิกไปหน้าก่อนหน้า"
      >
        <FiChevronLeft size={16} aria-hidden="true" />
        <span>ก่อนหน้า</span>
        <kbd className="ctrl-kbd" aria-hidden="true">
          ←
        </kbd>
      </button>

      <div className="ctrl-center">
        <div className="ctrl-status">
          <span className="ctrl-code">{current.code}</span>
          <span className="ctrl-sep" aria-hidden="true">
            ·
          </span>
          <span className="ctrl-label">{current.label}</span>
        </div>

        <div className="ctrl-dots" role="group" aria-label="เลือกหน้าสมุด">
          {BOOK_SPREADS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`ctrl-dot${spread === item.spread ? " is-active" : ""}${
                !item.isContent ? " is-cover" : ""
              }`}
              onClick={() => onSelectSpread(item.spread)}
              aria-label={`ไปที่${item.label}`}
              aria-current={spread === item.spread ? "page" : undefined}
            >
              <span className="ctrl-dot-tip" aria-hidden="true">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="ctrl-right">
        <button
          type="button"
          className="ctrl-btn"
          onClick={onNext}
          disabled={!canNext}
          aria-label="พลิกไปหน้าถัดไป"
        >
          <kbd className="ctrl-kbd" aria-hidden="true">
            →
          </kbd>
          <span>ถัดไป</span>
          <FiChevronRight size={16} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`ctrl-sound-btn${soundEnabled ? " is-on" : ""}`}
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? "ปิดเสียงพลิกกระดาษ" : "เปิดเสียงพลิกกระดาษ"}
          title={soundEnabled ? "ปิดเสียงพลิกกระดาษ" : "เปิดเสียงพลิกกระดาษ"}
        >
          {soundEnabled ? (
            <FiVolume2 size={15} aria-hidden="true" />
          ) : (
            <FiVolumeX size={15} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
});
