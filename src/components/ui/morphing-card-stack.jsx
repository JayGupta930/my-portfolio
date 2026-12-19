"use client"

import ProjectImage from "../Projects/ProjectImage"

import { useState, useCallback, useMemo, memo, useEffect } from "react"
import { motion as Motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { Grid3X3, Layers, LayoutList, ExternalLink, Github } from "lucide-react"

const layoutIcons = {
  stack: Layers,
  grid: Grid3X3,
  list: LayoutList,
}

const SWIPE_THRESHOLD = 50

function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

// Hook to get responsive card dimensions
function useCardDimensions(layout) {
  const [dims, setDims] = useState({ imageHeight: 170, cardHeight: 410 })

  useEffect(() => {
    function update() {
      const w = window.innerWidth
      if (layout === "stack") {
        if (w < 360) {
          setDims({ imageHeight: 120, cardHeight: 445, textZoneHeight: 232, buttonZoneHeight: 90 })
        } else if (w < 480) {
          setDims({ imageHeight: 140, cardHeight: 458, textZoneHeight: 224, buttonZoneHeight: 90 })
        } else {
          setDims({ imageHeight: 170, cardHeight: 496, textZoneHeight: 232, buttonZoneHeight: 90 })
        }
      }
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [layout])

  return dims
}

// Memoized Card Component
const ProjectCard = memo(function ProjectCard({
  card,
  layout,
  styles,
  isTopCard,
  onDragStart,
  onDragEnd,
  onClick,
  dims,
}) {
  const reduceMotion = useReducedMotion()
  const isListLayout = layout === "list"
  const isGridLayout = layout === "grid"
  const isStackLayout = layout === "stack"

  const FigmaOnly = card.technologies?.length === 1 && card.technologies[0] === "Figma"

  return (
    <Motion.div
      layoutId={isStackLayout ? String(card.id) : undefined}
      initial={isStackLayout ? { opacity: 0, scale: 0.8 } : { opacity: 0 }}
      animate={{
        opacity: 1,
        scale: styles.scale ?? 1,
        x: 0,
        rotate: styles.rotate ?? 0,
      }}
      style={isStackLayout ? {
        position: 'absolute',
        top: styles.top ?? 0,
        left: styles.left ?? 0,
        zIndex: styles.zIndex ?? 1,
        width: '100%',
        height: `${dims.cardHeight}px`,
      } : undefined}
      exit={isStackLayout ? { opacity: 0, scale: 0.8, x: -200 } : { opacity: 0 }}
      transition={reduceMotion ? { duration: 0 } : isStackLayout ? { type: "spring", stiffness: 300, damping: 25 } : { duration: 0.2 }}
      drag={isTopCard ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      whileDrag={{ scale: 1.02, cursor: "grabbing" }}
      onClick={onClick}
      inert={isStackLayout && !isTopCard}
      data-project={card.id}
      data-layout={layout}
      className={cn(
        `project-card project-card--${card.id}`,
        "panel interactive-panel cursor-pointer overflow-hidden",
        isStackLayout && "flex flex-col",
        isStackLayout && isTopCard && "cursor-grab active:cursor-grabbing",
        // Grid: fill the grid cell naturally
        isGridLayout && "w-full flex flex-col",
        // List: horizontal layout on sm+, vertical on xs
        isListLayout && "w-full flex flex-col md:flex-row",
      )}
    >
      {/* IMAGE */}
      {card.image && (
        <div
          className={cn(
            "relative overflow-hidden bg-gray-800/50 flex-none",
            isListLayout && "w-full md:w-48 md:self-start aspect-video",
            isGridLayout && "aspect-video",
          )}
          style={isStackLayout ? { height: `${dims.imageHeight}px` } : undefined}
        >
          <ProjectImage
            src={card.image}
            alt={`${card.title} website preview`}
            loading="lazy"
            className={cn(
              "w-full h-full object-contain bg-[var(--raised)]",
              isStackLayout && "p-1.5 sm:p-2",
              isListLayout && "p-2 md:object-cover",
            )}
          />
        </div>
      )}

      {/* TEXT */}
      <div
        className={cn(
          "flex flex-col overflow-hidden",
          isStackLayout && "flex-none px-3 sm:px-4 pt-3 pb-0",
          isGridLayout && "p-5 flex-1",
          isListLayout && "p-3 sm:p-4 flex-1 min-w-0",
        )}
        style={isStackLayout ? { height: `${dims.textZoneHeight}px` } : undefined}
      >
        {card.featured && <span className="eyebrow mb-1">Featured work</span>}
        <p className="text-xs text-purple-300 mb-2">{card.category}</p>
        <h3 className={cn(
          "font-semibold text-white flex-none",
          isStackLayout && "text-sm sm:text-base md:text-lg mb-1",
          isGridLayout && "text-sm sm:text-base mb-1 sm:mb-2",
          isListLayout && "text-sm sm:text-base mb-1",
        )}>
          <button type="button" onClick={(event) => { event.stopPropagation(); onClick(); }} className="text-left focus-visible:outline-2 focus-visible:outline-purple-400">{card.title}</button>
        </h3>
        <p className={cn(
          "text-sm text-gray-400 leading-relaxed flex-none",
          isStackLayout && "line-clamp-2 text-xs sm:text-sm",

          isListLayout && "line-clamp-2",
        )}>
          {card.description}
        </p>

        {!isStackLayout && card.highlight && <p className="project-highlight text-xs leading-relaxed mt-3">{card.highlight}</p>}
        {/* Tags */}
        {card.technologies?.length > 0 && (
          <div className={cn(
            "flex flex-wrap gap-1.5 mt-3 flex-none",
            isStackLayout && "max-h-[40px]",
          )}>
            {card.technologies.slice(0, isStackLayout ? 3 : card.technologies.length).map((tag, i) => (
              <span
                key={i}
                className="tag"
              >
                {tag}
              </span>
            ))}
            {isStackLayout && card.technologies.length > 3 && (
              <span className="text-gray-500 text-[10px] sm:text-xs px-1 self-center">
                +{card.technologies.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* BUTTON */}
      {(card.github || card.liveUrl) && (
        <div
          className={cn(
            "flex-none flex flex-col justify-end",
            isStackLayout && "px-3 sm:px-4 pb-3 sm:pb-4",
            isGridLayout && "px-5 pb-5",
            isListLayout && "px-3 sm:px-4 pb-3 sm:pb-4 md:px-4 md:pb-4 md:pt-4 md:border-l md:border-gray-700/50 sm:flex-row md:items-center md:justify-end md:gap-3",
          )}
          style={isStackLayout ? { height: `${dims.buttonZoneHeight}px` } : undefined}
        >
          {/* Swipe hint */}
          {isTopCard && isStackLayout && (
            <div className="text-center mb-1">
              <span className="text-[11px] text-gray-400">← Swipe to navigate →</span>
            </div>
          )}

          {/* Buttons */}
          <div className={cn(
            "flex gap-1.5 sm:gap-2 border-t border-gray-700/50",
            isStackLayout && "pt-1.5 sm:pt-2",
            isGridLayout && "mt-2 sm:mt-3 pt-1.5 sm:pt-2",
            isListLayout && "mt-2 pt-1.5 md:mt-0 md:pt-0 md:border-t-0 sm:flex-row md:gap-2 md:min-w-[170px] md:justify-end",
          )}>
            {FigmaOnly ? (
              <a
                href={card.github || card.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="btn btn--small flex-1"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3 sm:h-4 sm:w-4 flex-none">
                  <path d="M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.02s-1.354-3.02-3.019-3.02h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.015-4.49-4.491S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.02s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.02s1.354 3.02 3.019 3.02h3.117v-6.04H8.148zm7.704 0c2.476 0 4.49 2.015 4.49 4.49s-2.014 4.49-4.49 4.49-4.49-2.015-4.49-4.49 2.014-4.49 4.49-4.49zm0 1.471c-1.665 0-3.019 1.355-3.019 3.02s1.354 3.02 3.019 3.02 3.019-1.355 3.019-3.02-1.354-3.02-3.019-3.02zM8.148 24c-2.476 0-4.49-2.015-4.49-4.49s2.014-4.49 4.49-4.49 4.49 2.015 4.49 4.49-2.014 4.49-4.49 4.49zm0-7.509c-1.665 0-3.019 1.355-3.019 3.02s1.354 3.02 3.019 3.02 3.019-1.355 3.019-3.02-1.354-3.02-3.019-3.02z"/>
                </svg>
                <span className="truncate">View in Figma</span>
              </a>
            ) : (
              <>
                {card.github && (
                  <a
                    href={card.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className={cn(
                      "btn btn--small btn--outline flex-1",
                      isListLayout ? "px-3 min-w-[96px]" : "min-w-0",
                    )}
                  >
                    <Github className="h-3 w-3 sm:h-4 sm:w-4 flex-none" />
                    <span className={cn(!isListLayout && "truncate")}>Code</span>
                  </a>
                )}
                {card.liveUrl && (
                  <a
                    href={card.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className={cn(
                      "btn btn--small flex-1",
                      isListLayout ? "px-3 min-w-[96px]" : "min-w-0",
                    )}
                  >
                    <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4 flex-none" />
                    <span className={cn(!isListLayout && "truncate")}>Live Demo</span>
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </Motion.div>
  )
})

export default function Component({
  cards = [],
  className,
  defaultLayout = "stack",
  onCardClick,
}) {
  const [layout, setLayout] = useState(defaultLayout)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const dims = useCardDimensions(layout)

  // Reset activeIndex if cards change
  useEffect(() => {
    setActiveIndex(0)
  }, [cards.length])

  const handleDragStart = useCallback(() => setIsDragging(true), [])

  const handleDragEnd = useCallback((event, info) => {
    const { offset, velocity } = info
    const swipe = Math.abs(offset.x) * velocity.x
    if (offset.x < -SWIPE_THRESHOLD || swipe < -1000) {
      setActiveIndex((prev) => (prev + 1) % cards.length)
    } else if (offset.x > SWIPE_THRESHOLD || swipe > 1000) {
      setActiveIndex((prev) => (prev - 1 + cards.length) % cards.length)
    }
    setIsDragging(false)
  }, [cards.length])

  const handleCardClick = useCallback((card) => {
    if (isDragging) return
    onCardClick?.(card)
  }, [isDragging, onCardClick])

  const handleLayoutChange = useCallback((mode) => {
    setLayout(mode)
  }, [])

  const handlePaginationClick = useCallback((index) => setActiveIndex(index), [])

  const stackOrder = useMemo(() => {
    if (layout !== "stack") return null
    const maxVisible = 4
    const reordered = []
    for (let i = 0; i < Math.min(cards.length, maxVisible); i++) {
      const index = (activeIndex + i) % cards.length
      reordered.push({ ...cards[index], stackPosition: i })
    }
    return reordered.reverse()
  }, [layout, cards, activeIndex])

  const displayCards = useMemo(() => {
    if (layout === "stack") return stackOrder
    return cards.map((c, i) => ({ ...c, stackPosition: i }))
  }, [layout, stackOrder, cards])

  const getLayoutStyles = useCallback((stackPosition) => {
    if (layout === "stack") {
      return {
        top: stackPosition * 5,
        left: stackPosition * 5,
        zIndex: 10 - stackPosition,
        rotate: 0,
        scale: 1 - stackPosition * 0.02,
      }
    }
    return { top: 0, left: 0, zIndex: 1, rotate: 0 }
  }, [layout])

  // Stack container height accounts for the offset of background cards
  const stackContainerHeight = dims.cardHeight + 20

  const containerClass = {
    stack: `relative mx-auto w-full`,
    grid: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 w-full",
    list: "flex flex-col gap-3 sm:gap-4 w-full",
  }

  if (!cards || cards.length === 0) return null

  return (
    <div className={cn("space-y-4 sm:space-y-6 w-full", className)}>
      {/* Layout Toggle */}
      <div className="project-layouts panel" role="group" aria-label="Project layout">
        {Object.keys(layoutIcons).map((mode) => {
          const Icon = layoutIcons[mode]
          return (
            <button
              key={mode}
              onClick={() => handleLayoutChange(mode)}
              aria-pressed={layout === mode}
              aria-label={`Switch to ${mode} layout`}
            >
              <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          )
        })}
      </div>

      {/* Cards Container */}
      <div
        className={containerClass[layout]}
        style={layout === "stack" ? { height: `${stackContainerHeight}px`, maxWidth: "min(380px, 92vw)" } : undefined}
      >
        {layout === "stack" ? (
          <AnimatePresence mode="popLayout">
            {displayCards.map((card) => {
              const styles = getLayoutStyles(card.stackPosition)
              const isTopCard = card.stackPosition === 0
              return (
                <ProjectCard
                  key={card.id}
                  card={card}
                  layout={layout}
                  styles={styles}
                  isTopCard={isTopCard}
                  isDragging={isDragging}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleCardClick(card)}
                  dims={dims}
                />
              )
            })}
          </AnimatePresence>
        ) : (
          displayCards.map((card) => {
            const styles = getLayoutStyles(card.stackPosition)
            return (
              <ProjectCard
                key={card.id}
                card={card}
                layout={layout}
                styles={styles}
                isTopCard={false}
                isDragging={false}
                onDragStart={undefined}
                onDragEnd={undefined}
                onClick={() => handleCardClick(card)}
                dims={dims}
              />
            )
          })
        )}
      </div>

      {/* Stack pagination */}
      {layout === "stack" && cards.length > 1 && (
        <div className="flex justify-center flex-wrap">
          {cards.map((_, index) => (
            <button
              key={index}
              onClick={() => handlePaginationClick(index)}
              className="project-dot"
              aria-pressed={index === activeIndex}
              aria-label={`Go to card ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}