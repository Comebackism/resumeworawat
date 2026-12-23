"use client";

import type { ReactNode } from "react";

interface BookLeafProps {
  index: number;
  isCover?: boolean;
  isFrontVisible: boolean;
  isBackVisible: boolean;
  canTurnNext: boolean;
  canTurnPrev: boolean;
  hintNudge?: boolean;
  frontLabel: string;
  backLabel: string;
  front: ReactNode;
  back: ReactNode;
  onTurnNext: () => void;
  onTurnPrev: () => void;
  leafRef: (el: HTMLDivElement | null) => void;
}

export function BookLeaf({
  index,
  isCover = false,
  isFrontVisible,
  isBackVisible,
  canTurnNext,
  canTurnPrev,
  hintNudge = false,
  frontLabel,
  backLabel,
  front,
  back,
  onTurnNext,
  onTurnPrev,
  leafRef,
}: BookLeafProps) {
  const isFrontCover = index === 0;
  const isBackCover = index === 5;

  return (
    <div
      ref={leafRef}
      className={`book-leaf${isCover ? " book-leaf--cover" : ""}`}
      data-leaf-index={index}
    >
      {/* RECTO (Front Face, visible at 0deg on right half) */}
      <div
        className={`leaf-face leaf-face--front${isFrontCover ? " leaf-face--hardcover" : ""}`}
        aria-hidden={!isFrontVisible}
        inert={!isFrontVisible ? true : undefined}
      >
        <div className="page-surface">
          <div className={`page-scroll-body${isFrontCover ? " page-scroll-body--cover" : ""}`}>
            {front}
          </div>

          {!isFrontCover ? (
            <div className="page-gutter-shadow page-gutter-shadow--left" aria-hidden="true" />
          ) : null}

          <div className="leaf-light leaf-light--front" aria-hidden="true" />

          {canTurnNext && isFrontVisible ? (
            <button
              type="button"
              className={`dog-ear dog-ear--right${isFrontCover ? " dog-ear--cover" : ""}${
                hintNudge ? " is-beckoning" : ""
              }`}
              data-dogear="next"
              onClick={onTurnNext}
              aria-label={`พลิกหน้าถัดไปจาก${frontLabel}`}
              title="พลิกหน้าถัดไป"
            >
              <span className="dog-ear-fold" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* VERSO (Back Face, visible at -180deg on left half) */}
      <div
        className={`leaf-face leaf-face--back${isBackCover ? " leaf-face--hardcover" : ""}`}
        aria-hidden={!isBackVisible}
        inert={!isBackVisible ? true : undefined}
      >
        <div className="page-surface">
          <div className={`page-scroll-body${isBackCover ? " page-scroll-body--cover" : ""}`}>
            {back}
          </div>

          {!isBackCover ? (
            <div className="page-gutter-shadow page-gutter-shadow--right" aria-hidden="true" />
          ) : null}

          <div className="leaf-light leaf-light--back" aria-hidden="true" />

          {canTurnPrev && isBackVisible ? (
            <button
              type="button"
              className={`dog-ear dog-ear--left${isBackCover ? " dog-ear--cover" : ""}`}
              data-dogear="prev"
              onClick={onTurnPrev}
              aria-label={`พลิกย้อนกลับจาก${backLabel}`}
              title="พลิกหน้าก่อนหน้า"
            >
              <span className="dog-ear-fold" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
