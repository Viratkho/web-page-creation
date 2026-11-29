import type { CSSProperties } from 'react';
import { AnimationCategory, AnimationConfig } from '../types/project';

export type RelevantAnimationControl =
  | 'distance'
  | 'scale'
  | 'rotation'
  | 'opacity'
  | 'blur'
  | 'stagger'
  | 'direction'
  | 'repeat';

export interface AnimationDefinition {
  id: string;
  category: Exclude<AnimationCategory, 'none'>;
  name: string;
  description: string;
  defaultTrigger: AnimationConfig['trigger'];
  relevantControls: RelevantAnimationControl[];
}

export const ANIMATION_CATEGORIES: {
  id: Exclude<AnimationCategory, 'none'>;
  label: string;
}[] = [
  { id: 'entrance', label: 'A. Entrance Animations' },
  { id: 'exit', label: 'B. Exit Animations' },
  { id: 'text', label: 'C. Text Animations' },
  { id: 'hover', label: 'D. Hover Animations' },
  { id: 'scroll', label: 'E. Scroll Animations' },
  { id: 'image', label: 'F. Image Animations' },
  { id: 'background', label: 'G. Background Animations' },
  { id: 'button', label: 'H. Button Animations' },
  { id: 'card', label: 'I. Card & Section' },
  { id: 'navigation', label: 'J. Navigation' },
  { id: 'micro', label: 'K. Loading & Micro' },
];

export const ANIMATION_CATALOG: AnimationDefinition[] = [
  // A. Entrance
  { id: 'fade-in', category: 'entrance', name: 'Fade In', description: 'Smooth opacity entrance', defaultTrigger: 'onLoad', relevantControls: ['opacity'] },
  { id: 'fade-in-up', category: 'entrance', name: 'Fade In Up', description: 'Rises gently while fading in', defaultTrigger: 'onLoad', relevantControls: ['distance', 'opacity'] },
  { id: 'fade-in-down', category: 'entrance', name: 'Fade In Down', description: 'Drops gently while fading in', defaultTrigger: 'onLoad', relevantControls: ['distance', 'opacity'] },
  { id: 'fade-in-left', category: 'entrance', name: 'Fade In Left', description: 'Enters from left with fade', defaultTrigger: 'onLoad', relevantControls: ['distance', 'opacity'] },
  { id: 'fade-in-right', category: 'entrance', name: 'Fade In Right', description: 'Enters from right with fade', defaultTrigger: 'onLoad', relevantControls: ['distance', 'opacity'] },
  { id: 'slide-in', category: 'entrance', name: 'Slide In', description: 'Translates cleanly into place', defaultTrigger: 'onLoad', relevantControls: ['distance', 'direction'] },
  { id: 'zoom-in', category: 'entrance', name: 'Zoom In', description: 'Expands from subtle scale', defaultTrigger: 'onLoad', relevantControls: ['scale', 'opacity'] },
  { id: 'scale-in', category: 'entrance', name: 'Scale In', description: 'Crisp scale reveal', defaultTrigger: 'onLoad', relevantControls: ['scale', 'opacity'] },
  { id: 'rotate-in', category: 'entrance', name: 'Rotate In', description: 'Rotates into final angle', defaultTrigger: 'onLoad', relevantControls: ['rotation', 'opacity'] },
  { id: 'flip-in', category: 'entrance', name: 'Flip In', description: 'Perspective Y-axis flip reveal', defaultTrigger: 'onLoad', relevantControls: ['rotation', 'opacity'] },
  { id: 'blur-in', category: 'entrance', name: 'Blur In', description: 'Focuses from soft blur', defaultTrigger: 'onLoad', relevantControls: ['blur', 'opacity'] },
  { id: 'bounce-in', category: 'entrance', name: 'Bounce In', description: 'Energetic bounce settle', defaultTrigger: 'onLoad', relevantControls: ['scale', 'distance'] },
  { id: 'elastic-in', category: 'entrance', name: 'Elastic In', description: 'Elastic overshoot entrance', defaultTrigger: 'onLoad', relevantControls: ['scale'] },
  { id: 'spring-in', category: 'entrance', name: 'Spring In', description: 'Snappy spring settle', defaultTrigger: 'onLoad', relevantControls: ['distance', 'scale'] },

  // B. Exit
  { id: 'fade-out', category: 'exit', name: 'Fade Out', description: 'Fades opacity cleanly', defaultTrigger: 'onClick', relevantControls: ['opacity'] },
  { id: 'slide-out', category: 'exit', name: 'Slide Out', description: 'Slides out of frame', defaultTrigger: 'onClick', relevantControls: ['distance', 'opacity'] },
  { id: 'zoom-out', category: 'exit', name: 'Zoom Out', description: 'Recedes in scale', defaultTrigger: 'onClick', relevantControls: ['scale', 'opacity'] },
  { id: 'shrink-out', category: 'exit', name: 'Shrink Out', description: 'Collapses cleanly', defaultTrigger: 'onClick', relevantControls: ['scale', 'opacity'] },
  { id: 'rotate-out', category: 'exit', name: 'Rotate Out', description: 'Rotates away while fading', defaultTrigger: 'onClick', relevantControls: ['rotation', 'opacity'] },
  { id: 'flip-out', category: 'exit', name: 'Flip Out', description: 'Perspective flip exit', defaultTrigger: 'onClick', relevantControls: ['rotation', 'opacity'] },
  { id: 'blur-out', category: 'exit', name: 'Blur Out', description: 'Dissolves into blur', defaultTrigger: 'onClick', relevantControls: ['blur', 'opacity'] },
  { id: 'bounce-out', category: 'exit', name: 'Bounce Out', description: 'Elastic exit recoil', defaultTrigger: 'onClick', relevantControls: ['scale', 'opacity'] },

  // C. Text
  { id: 'typing-effect', category: 'text', name: 'Typing Effect', description: 'Progressive character typing', defaultTrigger: 'onLoad', relevantControls: ['stagger'] },
  { id: 'typewriter-effect', category: 'text', name: 'Typewriter Effect', description: 'Typewriter cursor reveal', defaultTrigger: 'onLoad', relevantControls: ['stagger', 'repeat'] },
  { id: 'character-reveal', category: 'text', name: 'Character Reveal', description: 'Per-character opacity cascade', defaultTrigger: 'onLoad', relevantControls: ['stagger', 'distance'] },
  { id: 'word-reveal', category: 'text', name: 'Word-by-Word Reveal', description: 'Sequential word entrance', defaultTrigger: 'onLoad', relevantControls: ['stagger', 'distance'] },
  { id: 'text-fade', category: 'text', name: 'Text Fade', description: 'Soft typographic fade', defaultTrigger: 'onLoad', relevantControls: ['opacity'] },
  { id: 'text-slide', category: 'text', name: 'Text Slide', description: 'Horizontal text slide', defaultTrigger: 'onLoad', relevantControls: ['distance'] },
  { id: 'text-split-reveal', category: 'text', name: 'Text Split Reveal', description: 'Clipped baseline mask reveal', defaultTrigger: 'onLoad', relevantControls: ['distance'] },
  { id: 'gradient-text', category: 'text', name: 'Gradient Text', description: 'Animated multi-tone text sweep', defaultTrigger: 'loop', relevantControls: ['repeat'] },
  { id: 'highlight-reveal', category: 'text', name: 'Highlight Reveal', description: 'Sliding accent underline highlight', defaultTrigger: 'onLoad', relevantControls: ['distance'] },
  { id: 'staggered-text', category: 'text', name: 'Staggered Text', description: 'Staggered line cadence', defaultTrigger: 'onLoad', relevantControls: ['stagger', 'distance'] },
  { id: 'animated-counter', category: 'text', name: 'Animated Counter', description: 'Counts numbers from zero', defaultTrigger: 'onScroll', relevantControls: ['stagger'] },
  { id: 'text-wave', category: 'text', name: 'Text Wave', description: 'Gentle undulating baseline', defaultTrigger: 'loop', relevantControls: ['distance', 'repeat'] },
  { id: 'text-bounce', category: 'text', name: 'Text Bounce', description: 'Playful typographic bounce', defaultTrigger: 'onLoad', relevantControls: ['distance', 'repeat'] },

  // D. Hover
  { id: 'hover-scale', category: 'hover', name: 'Scale on Hover', description: 'Smooth scale emphasis', defaultTrigger: 'onHover', relevantControls: ['scale'] },
  { id: 'hover-lift', category: 'hover', name: 'Lift on Hover', description: 'Upward elevation shift', defaultTrigger: 'onHover', relevantControls: ['distance'] },
  { id: 'hover-glow', category: 'hover', name: 'Glow', description: 'Subtle accent halo on hover', defaultTrigger: 'onHover', relevantControls: ['opacity'] },
  { id: 'hover-shadow', category: 'hover', name: 'Shadow Transition', description: 'Deepens elevation shadow', defaultTrigger: 'onHover', relevantControls: ['opacity'] },
  { id: 'hover-tilt', category: 'hover', name: 'Tilt', description: 'Subtle perspective tilt', defaultTrigger: 'onHover', relevantControls: ['rotation'] },
  { id: 'hover-rotate', category: 'hover', name: 'Rotate', description: 'Rotates smoothly on hover', defaultTrigger: 'onHover', relevantControls: ['rotation'] },
  { id: 'hover-border-reveal', category: 'hover', name: 'Border Reveal', description: 'Crisp border contrast shift', defaultTrigger: 'onHover', relevantControls: ['opacity'] },
  { id: 'hover-underline', category: 'hover', name: 'Underline Animation', description: 'Expanding bottom rule', defaultTrigger: 'onHover', relevantControls: ['distance'] },
  { id: 'hover-color', category: 'hover', name: 'Color Transition', description: 'Smooth surface tone shift', defaultTrigger: 'onHover', relevantControls: ['opacity'] },
  { id: 'hover-image-zoom', category: 'hover', name: 'Image Zoom', description: 'Inner frame scale on hover', defaultTrigger: 'onHover', relevantControls: ['scale'] },
  { id: 'hover-button-shine', category: 'hover', name: 'Button Shine', description: 'Specular sweep across button', defaultTrigger: 'onHover', relevantControls: ['distance'] },
  { id: 'hover-icon-move', category: 'hover', name: 'Icon Movement', description: 'Nudges leading/trailing icon', defaultTrigger: 'onHover', relevantControls: ['distance'] },
  { id: 'hover-card-elevation', category: 'hover', name: 'Card Elevation', description: 'Lifts card with crisp shadow', defaultTrigger: 'onHover', relevantControls: ['distance', 'scale'] },

  // E. Scroll
  { id: 'scroll-reveal', category: 'scroll', name: 'Scroll Reveal', description: 'Reveals when entering viewport', defaultTrigger: 'onScroll', relevantControls: ['distance', 'opacity'] },
  { id: 'scroll-fade', category: 'scroll', name: 'Scroll Fade', description: 'Fades in on scroll intersection', defaultTrigger: 'onScroll', relevantControls: ['opacity'] },
  { id: 'scroll-slide', category: 'scroll', name: 'Scroll Slide', description: 'Slides laterally on scroll', defaultTrigger: 'onScroll', relevantControls: ['distance', 'direction'] },
  { id: 'scroll-parallax', category: 'scroll', name: 'Parallax', description: 'Depth-shifted vertical scroll', defaultTrigger: 'onScroll', relevantControls: ['distance'] },
  { id: 'scroll-sticky-reveal', category: 'scroll', name: 'Sticky Section Reveal', description: 'Pinned section reveal cadence', defaultTrigger: 'onScroll', relevantControls: ['distance'] },
  { id: 'scroll-image-reveal', category: 'scroll', name: 'Image Reveal', description: 'Clipped shutter scroll reveal', defaultTrigger: 'onScroll', relevantControls: ['scale'] },
  { id: 'scroll-text-reveal', category: 'scroll', name: 'Text Reveal', description: 'Baseline reveal on scroll', defaultTrigger: 'onScroll', relevantControls: ['distance'] },
  { id: 'scroll-stagger-cards', category: 'scroll', name: 'Staggered Card Reveal', description: 'Sequential card cascade on scroll', defaultTrigger: 'onScroll', relevantControls: ['stagger', 'distance'] },
  { id: 'scroll-progress', category: 'scroll', name: 'Scroll Progress', description: 'Top reading progress indicator', defaultTrigger: 'onScroll', relevantControls: ['opacity'] },
  { id: 'scroll-horizontal', category: 'scroll', name: 'Horizontal Scroll Effect', description: 'Horizontal track translation', defaultTrigger: 'onScroll', relevantControls: ['distance'] },
  { id: 'scroll-section-reveal', category: 'scroll', name: 'Section Reveal', description: 'Full-band smooth scroll reveal', defaultTrigger: 'onScroll', relevantControls: ['distance', 'opacity'] },

  // F. Image
  { id: 'img-fade', category: 'image', name: 'Image Fade', description: 'Gentle photographic fade-in', defaultTrigger: 'onLoad', relevantControls: ['opacity'] },
  { id: 'img-zoom', category: 'image', name: 'Image Zoom', description: 'Subtle settle zoom', defaultTrigger: 'onLoad', relevantControls: ['scale'] },
  { id: 'img-slide', category: 'image', name: 'Image Slide', description: 'Slides cleanly into frame', defaultTrigger: 'onLoad', relevantControls: ['distance'] },
  { id: 'img-mask-reveal', category: 'image', name: 'Image Mask Reveal', description: 'Wipes open from edge mask', defaultTrigger: 'onScroll', relevantControls: ['direction'] },
  { id: 'img-blur-reveal', category: 'image', name: 'Image Blur Reveal', description: 'Sharpens from blurred state', defaultTrigger: 'onLoad', relevantControls: ['blur'] },
  { id: 'img-pan', category: 'image', name: 'Image Pan', description: 'Slow Ken Burns drift', defaultTrigger: 'loop', relevantControls: ['scale', 'repeat'] },
  { id: 'img-parallax', category: 'image', name: 'Image Parallax', description: 'Scroll-linked image depth', defaultTrigger: 'onScroll', relevantControls: ['distance'] },
  { id: 'img-hover-zoom', category: 'image', name: 'Image Hover Zoom', description: 'Smooth zoom on pointer hover', defaultTrigger: 'onHover', relevantControls: ['scale'] },
  { id: 'img-rotation', category: 'image', name: 'Image Rotation', description: 'Subtle angle settle', defaultTrigger: 'onHover', relevantControls: ['rotation'] },

  // G. Background
  { id: 'bg-animated-gradient', category: 'background', name: 'Animated Gradient', description: 'Slow background gradient drift', defaultTrigger: 'loop', relevantControls: ['repeat'] },
  { id: 'bg-moving-gradient', category: 'background', name: 'Moving Gradient', description: 'Continuous directional flow', defaultTrigger: 'loop', relevantControls: ['repeat'] },
  { id: 'bg-floating-shapes', category: 'background', name: 'Floating Shapes', description: 'Subtle ambient geometric float', defaultTrigger: 'loop', relevantControls: ['distance', 'repeat'] },
  { id: 'bg-moving-blobs', category: 'background', name: 'Moving Blobs', description: 'Organic ambient contour shift', defaultTrigger: 'loop', relevantControls: ['distance', 'repeat'] },
  { id: 'bg-animated-lines', category: 'background', name: 'Animated Lines', description: 'Flowing architectural rule lines', defaultTrigger: 'loop', relevantControls: ['distance', 'repeat'] },
  { id: 'bg-animated-grid', category: 'background', name: 'Animated Grid', description: 'Subtle shifting coordinate grid', defaultTrigger: 'loop', relevantControls: ['distance', 'repeat'] },
  { id: 'bg-wave', category: 'background', name: 'Wave Background', description: 'Rhythmic wave translation', defaultTrigger: 'loop', relevantControls: ['distance', 'repeat'] },
  { id: 'bg-moving-pattern', category: 'background', name: 'Moving Pattern', description: 'Continuous pattern tile drift', defaultTrigger: 'loop', relevantControls: ['distance', 'repeat'] },
  { id: 'bg-subtle-zoom', category: 'background', name: 'Subtle Background Zoom', description: 'Slow breathing background scale', defaultTrigger: 'loop', relevantControls: ['scale', 'repeat'] },
  { id: 'bg-color-transition', category: 'background', name: 'Animated Color Transition', description: 'Smooth ambient hue shift', defaultTrigger: 'loop', relevantControls: ['repeat'] },

  // H. Button
  { id: 'btn-pulse', category: 'button', name: 'Pulse', description: 'Subtle attention pulse', defaultTrigger: 'loop', relevantControls: ['scale', 'repeat'] },
  { id: 'btn-bounce', category: 'button', name: 'Bounce', description: 'Playful tactile bounce', defaultTrigger: 'onHover', relevantControls: ['distance'] },
  { id: 'btn-ripple', category: 'button', name: 'Ripple', description: 'Expanding click/hover ripple', defaultTrigger: 'onHover', relevantControls: ['scale'] },
  { id: 'btn-shine', category: 'button', name: 'Shine', description: 'Diagonal sheen sweep', defaultTrigger: 'onHover', relevantControls: ['distance'] },
  { id: 'btn-border', category: 'button', name: 'Border Animation', description: 'Dynamic outline highlight', defaultTrigger: 'onHover', relevantControls: ['opacity'] },
  { id: 'btn-arrow', category: 'button', name: 'Arrow Movement', description: 'Forward arrow micro-shift', defaultTrigger: 'onHover', relevantControls: ['distance'] },
  { id: 'btn-icon-bounce', category: 'button', name: 'Icon Bounce', description: 'Lively icon hop on hover', defaultTrigger: 'onHover', relevantControls: ['distance'] },
  { id: 'btn-gradient-hover', category: 'button', name: 'Gradient Hover', description: 'Rich gradient shift on hover', defaultTrigger: 'onHover', relevantControls: ['opacity'] },

  // I. Card & Section
  { id: 'card-lift', category: 'card', name: 'Card Lift', description: 'Clean elevation on pointer hover', defaultTrigger: 'onHover', relevantControls: ['distance'] },
  { id: 'card-reveal', category: 'card', name: 'Card Reveal', description: 'Crisp surface reveal', defaultTrigger: 'onScroll', relevantControls: ['distance', 'opacity'] },
  { id: 'card-flip', category: 'card', name: 'Card Flip', description: 'Perspective card rotation', defaultTrigger: 'onHover', relevantControls: ['rotation'] },
  { id: 'staggered-cards', category: 'card', name: 'Staggered Cards', description: 'Cascading card entrance', defaultTrigger: 'onScroll', relevantControls: ['stagger', 'distance'] },
  { id: 'section-fade', category: 'card', name: 'Section Fade', description: 'Whole-section smooth fade', defaultTrigger: 'onScroll', relevantControls: ['opacity'] },
  { id: 'section-slide', category: 'card', name: 'Section Slide', description: 'Whole-section slide entrance', defaultTrigger: 'onScroll', relevantControls: ['distance'] },
  { id: 'section-zoom', category: 'card', name: 'Section Zoom', description: 'Subtle section scale settle', defaultTrigger: 'onScroll', relevantControls: ['scale'] },
  { id: 'content-reveal', category: 'card', name: 'Content Reveal', description: 'Staggered copy and media reveal', defaultTrigger: 'onScroll', relevantControls: ['distance', 'stagger'] },
  { id: 'split-reveal', category: 'card', name: 'Image & Text Split Reveal', description: 'Opposing column reveal', defaultTrigger: 'onScroll', relevantControls: ['distance'] },

  // J. Navigation
  { id: 'nav-dropdown-reveal', category: 'navigation', name: 'Dropdown Reveal', description: 'Smooth submenu reveal', defaultTrigger: 'onHover', relevantControls: ['distance', 'opacity'] },
  { id: 'nav-menu-slide', category: 'navigation', name: 'Menu Slide', description: 'Drawer slide transition', defaultTrigger: 'onClick', relevantControls: ['distance'] },
  { id: 'nav-underline', category: 'navigation', name: 'Navigation Underline', description: 'Expanding active link indicator', defaultTrigger: 'onHover', relevantControls: ['distance'] },
  { id: 'nav-sidebar-transition', category: 'navigation', name: 'Sidebar Transition', description: 'Smooth sidebar rail motion', defaultTrigger: 'onLoad', relevantControls: ['distance'] },
  { id: 'nav-page-fade', category: 'navigation', name: 'Page Fade', description: 'Cross-fade between pages', defaultTrigger: 'onLoad', relevantControls: ['opacity'] },
  { id: 'nav-page-slide', category: 'navigation', name: 'Page Slide', description: 'Directional page entrance', defaultTrigger: 'onLoad', relevantControls: ['distance'] },
  { id: 'nav-overlay-transition', category: 'navigation', name: 'Overlay Transition', description: 'Backdrop & panel reveal', defaultTrigger: 'onClick', relevantControls: ['opacity'] },

  // K. Loading & Micro-interactions
  { id: 'micro-spinner', category: 'micro', name: 'Spinner', description: 'Smooth continuous rotation', defaultTrigger: 'loop', relevantControls: ['repeat'] },
  { id: 'micro-dots-loader', category: 'micro', name: 'Dots Loader', description: 'Rhythmic pulse sequence', defaultTrigger: 'loop', relevantControls: ['stagger', 'repeat'] },
  { id: 'micro-progress-bar', category: 'micro', name: 'Progress Bar', description: 'Horizontal fill progression', defaultTrigger: 'onLoad', relevantControls: ['repeat'] },
  { id: 'micro-skeleton', category: 'micro', name: 'Skeleton Loading', description: 'Subtle shimmer sweep', defaultTrigger: 'loop', relevantControls: ['repeat'] },
  { id: 'micro-success', category: 'micro', name: 'Success Animation', description: 'Crisp confirmation pop', defaultTrigger: 'onLoad', relevantControls: ['scale'] },
  { id: 'micro-tooltip', category: 'micro', name: 'Tooltip Reveal', description: 'Short directional tooltip pop', defaultTrigger: 'onHover', relevantControls: ['distance', 'opacity'] },
  { id: 'micro-accordion', category: 'micro', name: 'Accordion Transition', description: 'Smooth height/opacity reveal', defaultTrigger: 'onClick', relevantControls: ['distance'] },
  { id: 'micro-modal', category: 'micro', name: 'Modal Reveal', description: 'Centered scale + fade entrance', defaultTrigger: 'onLoad', relevantControls: ['scale', 'opacity'] },
  { id: 'micro-toggle', category: 'micro', name: 'Toggle Animation', description: 'Springy switch micro-motion', defaultTrigger: 'onClick', relevantControls: ['distance'] },
];

export const DEFAULT_ANIMATION: AnimationConfig = {
  category: 'none',
  animationId: '',
  duration: 600,
  delay: 0,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  direction: 'normal',
  repeat: '1',
  speed: 1,
  trigger: 'onLoad',
  distance: 24,
  scale: 0.94,
  rotation: 6,
  opacity: 0,
  blur: 8,
  stagger: 80,
};

export function getAnimationDefinition(animationId: string): AnimationDefinition | undefined {
  return ANIMATION_CATALOG.find((a) => a.id === animationId);
}

/**
 * Shared CSS keyframe stylesheet injected into both the live builder preview and exported websites.
 */
export const GENERATED_ANIMATION_CSS = `
@keyframes wpcFadeIn { from { opacity: var(--wpc-opacity, 0); } to { opacity: 1; } }
@keyframes wpcFadeInUp { from { opacity: var(--wpc-opacity, 0); transform: translateY(var(--wpc-dist, 24px)); } to { opacity: 1; transform: translateY(0); } }
@keyframes wpcFadeInDown { from { opacity: var(--wpc-opacity, 0); transform: translateY(calc(var(--wpc-dist, 24px) * -1)); } to { opacity: 1; transform: translateY(0); } }
@keyframes wpcFadeInLeft { from { opacity: var(--wpc-opacity, 0); transform: translateX(calc(var(--wpc-dist, 24px) * -1)); } to { opacity: 1; transform: translateX(0); } }
@keyframes wpcFadeInRight { from { opacity: var(--wpc-opacity, 0); transform: translateX(var(--wpc-dist, 24px)); } to { opacity: 1; transform: translateX(0); } }
@keyframes wpcSlideIn { from { transform: translateX(calc(var(--wpc-dist, 32px) * -1)); } to { transform: translateX(0); } }
@keyframes wpcZoomIn { from { opacity: var(--wpc-opacity, 0); transform: scale(var(--wpc-scale, 0.92)); } to { opacity: 1; transform: scale(1); } }
@keyframes wpcRotateIn { from { opacity: var(--wpc-opacity, 0); transform: rotate(calc(var(--wpc-rot, 8deg) * -1)) scale(0.96); } to { opacity: 1; transform: rotate(0deg) scale(1); } }
@keyframes wpcFlipIn { from { opacity: var(--wpc-opacity, 0); transform: perspective(700px) rotateX(24deg); } to { opacity: 1; transform: perspective(700px) rotateX(0deg); } }
@keyframes wpcBlurIn { from { opacity: var(--wpc-opacity, 0); filter: blur(var(--wpc-blur, 8px)); } to { opacity: 1; filter: blur(0); } }
@keyframes wpcBounceIn { 0% { opacity: 0; transform: scale(0.86); } 60% { opacity: 1; transform: scale(1.04); } 80% { transform: scale(0.98); } 100% { opacity: 1; transform: scale(1); } }
@keyframes wpcElasticIn { 0% { opacity: 0; transform: scale(0.8); } 55% { opacity: 1; transform: scale(1.06); } 75% { transform: scale(0.96); } 100% { opacity: 1; transform: scale(1); } }
@keyframes wpcFadeOut { from { opacity: 1; } to { opacity: var(--wpc-opacity, 0.15); } }
@keyframes wpcSlideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(var(--wpc-dist, 28px)); opacity: var(--wpc-opacity, 0.2); } }
@keyframes wpcZoomOut { from { transform: scale(1); opacity: 1; } to { transform: scale(var(--wpc-scale, 0.85)); opacity: var(--wpc-opacity, 0.2); } }
@keyframes wpcRotateOut { from { transform: rotate(0); opacity: 1; } to { transform: rotate(var(--wpc-rot, 10deg)); opacity: var(--wpc-opacity, 0.2); } }
@keyframes wpcBlurOut { from { filter: blur(0); opacity: 1; } to { filter: blur(var(--wpc-blur, 6px)); opacity: var(--wpc-opacity, 0.2); } }
@keyframes wpcTextWave { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@keyframes wpcGradientShift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
@keyframes wpcPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.04); } }
@keyframes wpcSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes wpcFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
@keyframes wpcBgPan { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
@keyframes wpcBgZoom { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.03); } }
@keyframes wpcMaskReveal { from { clip-path: inset(0 100% 0 0); opacity: 0.4; } to { clip-path: inset(0 0 0 0); opacity: 1; } }
@keyframes wpcShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

.wpc-anim-paused, .wpc-anim-paused * {
  animation-play-state: paused !important;
}
.wpc-hover-target {
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 240ms ease, border-color 240ms ease, filter 240ms ease, background-color 240ms ease;
}
.wpc-hover-target[data-wpc-hover="hover-scale"]:hover { transform: scale(var(--wpc-hover-scale, 1.03)); }
.wpc-hover-target[data-wpc-hover="hover-lift"]:hover,
.wpc-hover-target[data-wpc-hover="card-lift"]:hover,
.wpc-hover-target[data-wpc-hover="hover-card-elevation"]:hover { transform: translateY(calc(var(--wpc-dist, 6px) * -1)); box-shadow: 0 14px 28px -10px rgba(0,0,0,0.22); }
.wpc-hover-target[data-wpc-hover="hover-glow"]:hover { box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.45), 0 12px 24px -8px rgba(124, 58, 237, 0.3); }
.wpc-hover-target[data-wpc-hover="hover-shadow"]:hover { box-shadow: 0 18px 32px -12px rgba(0, 0, 0, 0.28); }
.wpc-hover-target[data-wpc-hover="hover-tilt"]:hover { transform: perspective(600px) rotateX(3deg) rotateY(-3deg); }
.wpc-hover-target[data-wpc-hover="hover-rotate"]:hover,
.wpc-hover-target[data-wpc-hover="img-rotation"]:hover { transform: rotate(var(--wpc-rot, 3deg)); }
.wpc-hover-target[data-wpc-hover="hover-image-zoom"]:hover img,
.wpc-hover-target[data-wpc-hover="img-hover-zoom"]:hover img { transform: scale(1.06); }
.wpc-hover-target[data-wpc-hover="btn-bounce"]:hover { transform: translateY(-3px); }
.wpc-hover-target[data-wpc-hover="card-flip"]:hover { transform: perspective(800px) rotateY(8deg); }
.wpc-hover-target[data-wpc-hover="hover-underline"]:hover { text-decoration: underline; text-underline-offset: 4px; }
.wpc-gradient-text {
  background: linear-gradient(90deg, #7C3AED, #2563EB, #EC4899, #7C3AED);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent !important;
  animation: wpcGradientShift 4s linear infinite;
}
`;

export function getAnimationRuntimeProps(
  anim?: AnimationConfig,
  options?: { paused?: boolean; replayKey?: number }
): {
  style: CSSProperties;
  className: string;
  dataAttrs: Record<string, string>;
} {
  if (!anim || anim.category === 'none' || !anim.animationId) {
    return { style: {}, className: '', dataAttrs: {} };
  }

  const effectiveDuration = Math.max(120, Math.round(anim.duration / Math.max(0.25, anim.speed || 1)));
  const cssVars: Record<string, string> = {
    '--wpc-dist': `${anim.distance}px`,
    '--wpc-scale': `${anim.scale}`,
    '--wpc-hover-scale': `${anim.scale < 1 ? 1 + (1 - anim.scale) : anim.scale}`,
    '--wpc-rot': `${anim.rotation}deg`,
    '--wpc-opacity': `${anim.opacity}`,
    '--wpc-blur': `${anim.blur}px`,
  };

  if (anim.category === 'hover' || anim.trigger === 'onHover') {
    return {
      style: cssVars as CSSProperties,
      className: 'wpc-hover-target',
      dataAttrs: {
        'data-wpc-hover': anim.animationId,
        'data-wpc-anim': anim.animationId,
      },
    };
  }

  if (anim.animationId === 'gradient-text') {
    return {
      style: cssVars as CSSProperties,
      className: `wpc-gradient-text ${options?.paused ? 'wpc-anim-paused' : ''}`,
      dataAttrs: { 'data-wpc-anim': anim.animationId },
    };
  }

  const keyframeMap: Record<string, string> = {
    'fade-in': 'wpcFadeIn',
    'text-fade': 'wpcFadeIn',
    'img-fade': 'wpcFadeIn',
    'section-fade': 'wpcFadeIn',
    'nav-page-fade': 'wpcFadeIn',
    'nav-overlay-transition': 'wpcFadeIn',
    'scroll-fade': 'wpcFadeIn',
    'fade-in-up': 'wpcFadeInUp',
    'scroll-reveal': 'wpcFadeInUp',
    'scroll-text-reveal': 'wpcFadeInUp',
    'scroll-section-reveal': 'wpcFadeInUp',
    'card-reveal': 'wpcFadeInUp',
    'staggered-cards': 'wpcFadeInUp',
    'scroll-stagger-cards': 'wpcFadeInUp',
    'content-reveal': 'wpcFadeInUp',
    'character-reveal': 'wpcFadeInUp',
    'word-reveal': 'wpcFadeInUp',
    'staggered-text': 'wpcFadeInUp',
    'typing-effect': 'wpcMaskReveal',
    'typewriter-effect': 'wpcMaskReveal',
    'text-split-reveal': 'wpcMaskReveal',
    'highlight-reveal': 'wpcMaskReveal',
    'nav-dropdown-reveal': 'wpcFadeInDown',
    'fade-in-down': 'wpcFadeInDown',
    'fade-in-left': 'wpcFadeInLeft',
    'scroll-slide': 'wpcFadeInLeft',
    'nav-menu-slide': 'wpcFadeInLeft',
    'nav-page-slide': 'wpcFadeInRight',
    'fade-in-right': 'wpcFadeInRight',
    'slide-in': 'wpcSlideIn',
    'text-slide': 'wpcSlideIn',
    'img-slide': 'wpcSlideIn',
    'section-slide': 'wpcSlideIn',
    'split-reveal': 'wpcFadeInUp',
    'zoom-in': 'wpcZoomIn',
    'scale-in': 'wpcZoomIn',
    'img-zoom': 'wpcZoomIn',
    'section-zoom': 'wpcZoomIn',
    'micro-modal': 'wpcZoomIn',
    'micro-success': 'wpcBounceIn',
    'rotate-in': 'wpcRotateIn',
    'flip-in': 'wpcFlipIn',
    'blur-in': 'wpcBlurIn',
    'img-blur-reveal': 'wpcBlurIn',
    'bounce-in': 'wpcBounceIn',
    'text-bounce': 'wpcBounceIn',
    'elastic-in': 'wpcElasticIn',
    'spring-in': 'wpcElasticIn',
    'fade-out': 'wpcFadeOut',
    'slide-out': 'wpcSlideOut',
    'zoom-out': 'wpcZoomOut',
    'shrink-out': 'wpcZoomOut',
    'rotate-out': 'wpcRotateOut',
    'flip-out': 'wpcRotateOut',
    'blur-out': 'wpcBlurOut',
    'bounce-out': 'wpcZoomOut',
    'text-wave': 'wpcTextWave',
    'btn-pulse': 'wpcPulse',
    'micro-spinner': 'wpcSpin',
    'micro-dots-loader': 'wpcPulse',
    'micro-skeleton': 'wpcShimmer',
    'bg-floating-shapes': 'wpcFloat',
    'bg-moving-blobs': 'wpcFloat',
    'bg-subtle-zoom': 'wpcBgZoom',
    'bg-animated-gradient': 'wpcBgPan',
    'bg-moving-gradient': 'wpcBgPan',
    'bg-moving-pattern': 'wpcBgPan',
    'img-mask-reveal': 'wpcMaskReveal',
    'scroll-image-reveal': 'wpcMaskReveal',
    'img-pan': 'wpcBgZoom',
  };

  const keyframeName = keyframeMap[anim.animationId] ?? 'wpcFadeInUp';
  const iteration = anim.trigger === 'loop' ? 'infinite' : anim.repeat;

  const style: CSSProperties = {
    ...(cssVars as CSSProperties),
    animationName: keyframeName,
    animationDuration: `${effectiveDuration}ms`,
    animationDelay: `${anim.delay}ms`,
    animationTimingFunction: anim.easing,
    animationDirection: anim.direction,
    animationIterationCount: iteration,
    animationFillMode: iteration === 'infinite' ? 'none' : 'both',
    animationPlayState: options?.paused ? 'paused' : 'running',
  };

  return {
    style,
    className: options?.paused ? 'wpc-anim-paused' : '',
    dataAttrs: {
      'data-wpc-anim': anim.animationId,
      'data-wpc-trigger': anim.trigger,
      'data-wpc-duration': String(effectiveDuration),
      'data-wpc-delay': String(anim.delay),
      'data-wpc-keyframe': keyframeName,
    },
  };
}
