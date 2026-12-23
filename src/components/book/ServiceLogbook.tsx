"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { BOOK_SPREADS, MAX_SPREAD, getBookShift } from "@/lib/bookConfig";
import { useBookEngine } from "@/hooks/useBookEngine";
import { BookLeaf } from "@/components/book/BookLeaf";
import { BookControls } from "@/components/book/BookControls";
import { BackCover, FrontCover } from "@/components/book/CoverPages";
import { HeroSection } from "@/components/HeroSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { SkillsSection } from "@/components/SkillsSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ContactSection } from "@/components/ContactSection";
import { MobileBar, TabRail } from "@/components/SiteNav";

interface ServiceLogbookProps {
  footer: ReactNode;
}

export function ServiceLogbook({ footer }: ServiceLogbookProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);

  const {
    spread,
    isMobile,
    isFlipping,
    hasOpened,
    hintNudge,
    soundEnabled,
    toggleSound,
    goToSpread,
    turnNext,
    turnPrev,
    leafRefCallbacks,
    mobilePageRefCallbacks,
    assemblyRef,
    mobileStageRef,
    onDesktopPointerDown,
    onDesktopPointerMove,
    onDesktopPointerUp,
    onDesktopPointerCancel,
    onMobilePointerDown,
    onMobilePointerMove,
    onMobilePointerUp,
    onMobilePointerCancel,
    onStageClickCapture,
  } = useBookEngine(drawerOpen);

  const currentMeta = BOOK_SPREADS[spread] ?? BOOK_SPREADS[0];
  const bookShift = getBookShift(spread);
  const leftPages = Math.min(5, spread);
  const rightPages = Math.min(5, MAX_SPREAD - spread);
  const isClosedFront = spread === 0;
  const isClosedBack = spread === MAX_SPREAD;

  return (
    <>
      <MobileBar
        currentSpread={spread}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onSelectSpread={(next) => goToSpread(next)}
      />

      <main className="site-shell" id="main-content" tabIndex={-1}>
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {currentMeta.announcement}
        </div>

        <div className="workbench-stage">
          {!isMobile ? (
            <div className="book-viewport">
              <div
                className={`book-carrier${isClosedFront ? " is-closed-front" : ""}${
                  isClosedBack ? " is-closed-back" : ""
                }${isFlipping ? " is-flipping" : ""}`}
                style={
                  {
                    "--book-shift": bookShift,
                    "--left-pages": leftPages,
                    "--right-pages": rightPages,
                  } as CSSProperties
                }
              >
                <div
                  ref={assemblyRef}
                  className="book-assembly"
                  onPointerDown={onDesktopPointerDown}
                  onPointerMove={onDesktopPointerMove}
                  onPointerUp={onDesktopPointerUp}
                  onPointerCancel={onDesktopPointerCancel}
                  onClickCapture={onStageClickCapture}
                >
                  {/* Structural Hardcover Backboards & Dynamic Paper Stacks */}
                  <div
                    className={`book-board book-board--left${spread >= 1 ? " is-visible" : ""}`}
                    aria-hidden="true"
                  >
                    <div className="paper-stack paper-stack--left" />
                    <div className="paper-edge-bottom paper-edge-bottom--left" />
                  </div>
                  <div
                    className={`book-board book-board--right${spread <= 5 ? " is-visible" : ""}`}
                    aria-hidden="true"
                  >
                    <div className="paper-stack paper-stack--right" />
                    <div className="paper-edge-bottom paper-edge-bottom--right" />
                  </div>

                  {/* 3D Curved Cloth Spines when Book is Closed */}
                  <div
                    className={`book-closed-spine book-closed-spine--front${
                      isClosedFront ? " is-visible" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <div
                    className={`book-closed-spine book-closed-spine--back${
                      isClosedBack ? " is-visible" : ""
                    }`}
                    aria-hidden="true"
                  />

                  {/* Center Spine & Swallowtail Silk Ribbon Bookmark */}
                  <div
                    className={`book-spine-bridge${spread >= 1 && spread <= 5 ? " is-visible" : ""}`}
                    aria-hidden="true"
                  />
                  <div
                    className={`book-ribbon is-visible${isClosedFront ? " is-closed-front" : ""}${
                      isClosedBack ? " is-closed-back" : ""
                    }`}
                    aria-hidden="true"
                  />

                  {/* Real-time Cast Shadows on Resting Spread Pages */}
                  <div
                    className="book-cast-shadow book-cast-shadow--left"
                    aria-hidden="true"
                  />
                  <div
                    className="book-cast-shadow book-cast-shadow--right"
                    aria-hidden="true"
                  />

                  {/* Leaf 0: Front Cover (Recto) / Page 01 Profile Left (Verso) */}
                  <BookLeaf
                    index={0}
                    isCover
                    isFrontVisible={spread === 0}
                    isBackVisible={spread === 1}
                    canTurnNext={spread === 0}
                    canTurnPrev={spread === 1}
                    frontLabel="ปกหน้า"
                    backLabel="โปรไฟล์"
                    front={<FrontCover onOpen={() => goToSpread(1)} />}
                    back={
                      <HeroSection
                        part="left"
                        onNavigate={(target) => goToSpread(target)}
                        hasOpened={hasOpened}
                      />
                    }
                    onTurnNext={turnNext}
                    onTurnPrev={turnPrev}
                    leafRef={leafRefCallbacks[0]}
                  />

                  {/* Leaf 1: Page 02 Profile Right (Recto) / Page 03 Experience Left (Verso) */}
                  <BookLeaf
                    index={1}
                    isFrontVisible={spread === 1}
                    isBackVisible={spread === 2}
                    canTurnNext={spread === 1}
                    canTurnPrev={spread === 2}
                    hintNudge={hintNudge && spread === 1}
                    frontLabel="โปรไฟล์"
                    backLabel="ประสบการณ์"
                    front={
                      <HeroSection
                        part="right"
                        onNavigate={(target) => goToSpread(target)}
                        hasOpened={hasOpened}
                      />
                    }
                    back={<ExperienceSection part="left" isActive={spread === 2} />}
                    onTurnNext={turnNext}
                    onTurnPrev={turnPrev}
                    leafRef={leafRefCallbacks[1]}
                  />

                  {/* Leaf 2: Page 04 Experience Right (Recto) / Page 05 Skills Left (Verso) */}
                  <BookLeaf
                    index={2}
                    isFrontVisible={spread === 2}
                    isBackVisible={spread === 3}
                    canTurnNext={spread === 2}
                    canTurnPrev={spread === 3}
                    frontLabel="ประสบการณ์"
                    backLabel="ทักษะ"
                    front={<ExperienceSection part="right" isActive={spread === 2} />}
                    back={<SkillsSection part="left" isActive={spread === 3} />}
                    onTurnNext={turnNext}
                    onTurnPrev={turnPrev}
                    leafRef={leafRefCallbacks[2]}
                  />

                  {/* Leaf 3: Page 06 Skills Right (Recto) / Page 07 Projects Left (Verso) */}
                  <BookLeaf
                    index={3}
                    isFrontVisible={spread === 3}
                    isBackVisible={spread === 4}
                    canTurnNext={spread === 3}
                    canTurnPrev={spread === 4}
                    frontLabel="ทักษะ"
                    backLabel="ผลงาน"
                    front={<SkillsSection part="right" isActive={spread === 3} />}
                    back={
                      <ProjectsSection
                        part="left"
                        activeIndex={activeProjectIndex}
                        onSelectIndex={setActiveProjectIndex}
                      />
                    }
                    onTurnNext={turnNext}
                    onTurnPrev={turnPrev}
                    leafRef={leafRefCallbacks[3]}
                  />

                  {/* Leaf 4: Page 08 Projects Right (Recto) / Page 09 Contact Left (Verso) */}
                  <BookLeaf
                    index={4}
                    isFrontVisible={spread === 4}
                    isBackVisible={spread === 5}
                    canTurnNext={spread === 4}
                    canTurnPrev={spread === 5}
                    frontLabel="ผลงาน"
                    backLabel="ติดต่อ"
                    front={
                      <ProjectsSection
                        part="right"
                        activeIndex={activeProjectIndex}
                        onSelectIndex={setActiveProjectIndex}
                      />
                    }
                    back={
                      <ContactSection
                        part="left"
                        onNavigate={(target) => goToSpread(target)}
                      />
                    }
                    onTurnNext={turnNext}
                    onTurnPrev={turnPrev}
                    leafRef={leafRefCallbacks[4]}
                  />

                  {/* Leaf 5: Page 10 Contact Right (Recto) / Back Cover (Verso) */}
                  <BookLeaf
                    index={5}
                    isCover
                    isFrontVisible={spread === 5}
                    isBackVisible={spread === 6}
                    canTurnNext={spread === 5}
                    canTurnPrev={spread === 6}
                    frontLabel="ติดต่อ"
                    backLabel="ปกหลัง"
                    front={
                      <ContactSection
                        part="right"
                        onNavigate={(target) => goToSpread(target)}
                      />
                    }
                    back={
                      <BackCover
                        onReopen={() => goToSpread(1)}
                        onBackToContact={() => goToSpread(5)}
                      />
                    }
                    onTurnNext={turnNext}
                    onTurnPrev={turnPrev}
                    leafRef={leafRefCallbacks[5]}
                  />
                </div>

                {/* Manila Index Tabs anchored to the right fore-edge of the open book */}
                <TabRail
                  currentSpread={spread}
                  hasOpened={hasOpened}
                  onSelectSpread={(next) => goToSpread(next)}
                />
              </div>
            </div>
          ) : (
            /* Mobile Single-Page 3D Flipbook (7 Spreads 0..6, 1-to-1 with Desktop) */
            <div className="mobile-book-viewport">
              <div
                ref={mobileStageRef}
                className={`mobile-book-stage${isClosedFront ? " is-closed-front" : ""}${
                  isClosedBack ? " is-closed-back" : ""
                }${isFlipping ? " is-flipping" : ""}`}
                style={
                  {
                    "--left-pages": leftPages,
                    "--right-pages": rightPages,
                  } as CSSProperties
                }
                onPointerDown={onMobilePointerDown}
                onPointerMove={onMobilePointerMove}
                onPointerUp={onMobilePointerUp}
                onPointerCancel={onMobilePointerCancel}
                onClickCapture={onStageClickCapture}
              >
                <div className="mobile-spine-edge" aria-hidden="true" />
                <div className="mobile-paper-stack" aria-hidden="true" />
                <div className="mobile-paper-bottom" aria-hidden="true" />
                <div
                  className={`mobile-book-ribbon${!isClosedBack ? " is-visible" : ""}`}
                  aria-hidden="true"
                />
                <div className="mobile-book-cast" aria-hidden="true" />

                {[
                  {
                    index: 0,
                    isCover: true,
                    node: <FrontCover onOpen={() => goToSpread(1)} />,
                  },
                  {
                    index: 1,
                    isCover: false,
                    node: (
                      <HeroSection
                        part="both"
                        onNavigate={(target) => goToSpread(target)}
                        hasOpened={hasOpened}
                      />
                    ),
                  },
                  {
                    index: 2,
                    isCover: false,
                    node: <ExperienceSection part="both" isActive={spread === 2} />,
                  },
                  {
                    index: 3,
                    isCover: false,
                    node: <SkillsSection part="both" isActive={spread === 3} />,
                  },
                  {
                    index: 4,
                    isCover: false,
                    node: (
                      <ProjectsSection
                        part="both"
                        activeIndex={activeProjectIndex}
                        onSelectIndex={setActiveProjectIndex}
                      />
                    ),
                  },
                  {
                    index: 5,
                    isCover: false,
                    node: (
                      <ContactSection
                        part="both"
                        onNavigate={(target) => goToSpread(target)}
                      />
                    ),
                  },
                  {
                    index: 6,
                    isCover: true,
                    node: (
                      <BackCover
                        onReopen={() => goToSpread(1)}
                        onBackToContact={() => goToSpread(5)}
                      />
                    ),
                  },
                ].map((item) => {
                  const isVisible = spread === item.index;
                  return (
                    <div
                      key={item.index}
                      ref={mobilePageRefCallbacks[item.index]}
                      className={`mobile-leaf${item.isCover ? " mobile-leaf--cover" : ""}`}
                      aria-hidden={!isVisible}
                      inert={!isVisible ? true : undefined}
                    >
                      <div className="mobile-page-surface">
                        <div
                          className={`mobile-page-scroll${
                            item.isCover ? " mobile-page-scroll--cover" : ""
                          }`}
                        >
                          {item.node}
                        </div>
                        <div className="leaf-light leaf-light--front" aria-hidden="true" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <BookControls
            spread={spread}
            soundEnabled={soundEnabled}
            onPrev={turnPrev}
            onNext={turnNext}
            onSelectSpread={(next) => goToSpread(next)}
            onToggleSound={toggleSound}
          />
        </div>

        {footer}
      </main>
    </>
  );
}
