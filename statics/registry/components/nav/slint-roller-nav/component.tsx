'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { DEFAULT_SLINT_CONFIG, INITIAL_CART_ITEMS, MENU_ITEMS } from './parts/data';
import {
  HolderInner,
  HolderOuter,
  MenuItemAnchor,
  MenuNav,
  MenuUl,
  RollerTrackContainer,
  RollerTrackStrip,
} from './parts/drawer-styles';
import {
  ActionItemButton,
  ActionsCol,
  BurgerIconWrap,
  CartMetaText,
  FixedPageNavbar,
  HeaderBox,
  HoverTextInner,
  HoverTextRow,
  HoverTextViewport,
  LogoCell,
} from './parts/header-styles';
import {
  BurgerCornerArrowSvg,
  CartManifestView,
  CloseCrossSvg,
  MenuCornerArrowSvg,
  SafdsLogoSvg,
} from './parts/icons';
import type { ActiveDrawer, CartItemData, SlintNavConfig, SlintRollerNavProps } from './parts/types';

export default function SlintRollerNav({
  config: configOverrides,
  activeDrawer: controlledActiveDrawer,
  onActiveDrawerChange,
  pinnedByClick: controlledPinnedByClick,
  onPinnedByClickChange,
}: SlintRollerNavProps = {}) {
  const [internalActiveDrawer, setInternalActiveDrawer] = useState<ActiveDrawer>('none');
  const [internalPinnedByClick, setInternalPinnedByClick] = useState<boolean>(false);
  const [activeItem, setActiveItem] = useState<string>('culture');
  const [cartItems, setCartItems] = useState<CartItemData[]>(INITIAL_CART_ITEMS);

  const config: SlintNavConfig = {
    ...DEFAULT_SLINT_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_SLINT_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const activeDrawer =
    controlledActiveDrawer !== undefined ? controlledActiveDrawer : internalActiveDrawer;
  const setActiveDrawer = (next: ActiveDrawer) => {
    if (controlledActiveDrawer === undefined) {
      setInternalActiveDrawer(next);
    }
    onActiveDrawerChange?.(next);
  };

  const pinnedByClick =
    controlledPinnedByClick !== undefined ? controlledPinnedByClick : internalPinnedByClick;
  const setPinnedByClick = (next: boolean) => {
    if (controlledPinnedByClick === undefined) {
      setInternalPinnedByClick(next);
    }
    onPinnedByClickChange?.(next);
  };

  const holderOuterRef = useRef<HTMLDivElement | null>(null);
  const holderInnerRef = useRef<HTMLDivElement | null>(null);
  const contentMeasureRef = useRef<HTMLDivElement | null>(null);
  const trackStripRef = useRef<HTMLDivElement | null>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const theme = config.theme;
  const isMenuOpen = activeDrawer === 'menu';
  const isCartOpen = activeDrawer === 'cart';
  const isAnyOpen = activeDrawer !== 'none';
  const totalCartQty = cartItems.reduce((sum, i) => sum + i.qty, 0);

  // GSAP Continuous Horizontal Barber-Pole Slanted Roller
  useEffect(() => {
    const strip = trackStripRef.current;
    if (!strip) return;
    gsap.killTweensOf(strip);
    const loopDistance = config.stripePitch * 18;
    const targetX = config.rollerDirection === 'rtl' ? -loopDistance : loopDistance;
    const tween = gsap.fromTo(
      strip,
      { x: 0 },
      { x: targetX, duration: config.rollerDuration, ease: 'none', repeat: -1 }
    );
    if (!config.alwaysSpinRoller && !isAnyOpen) tween.pause();
    return () => {
      tween.kill();
    };
  }, [config.stripePitch, config.rollerDirection, config.rollerDuration, config.alwaysSpinRoller, isAnyOpen]);

  // GSAP Drawer Expand / Collapse Animation
  useEffect(() => {
    const outer = holderOuterRef.current;
    const inner = holderInnerRef.current;
    const content = contentMeasureRef.current;
    if (!outer || !inner || !content) return;
    gsap.killTweensOf([outer, inner]);

    if (activeDrawer !== 'none') {
      const contentHeight = content.scrollHeight;
      gsap
        .timeline({ defaults: { duration: config.expandDuration, ease: 'expo.inOut' } })
        .to(outer, { height: contentHeight + config.trackHeight }, 0)
        .to(inner, { height: contentHeight }, 0);

      if (activeDrawer === 'menu') {
        gsap.fromTo(
          content.querySelectorAll('.slint-menu-row'),
          { opacity: 0, x: -8 },
          {
            opacity: 1,
            x: 0,
            duration: Math.max(0.25, config.expandDuration * 0.65),
            stagger: 0.035,
            ease: 'power2.out',
            delay: config.expandDuration * 0.2,
          }
        );
      }
    } else {
      gsap
        .timeline({ defaults: { duration: config.expandDuration * 0.85, ease: 'expo.inOut' } })
        .to(inner, { height: 0 }, 0)
        .to(outer, { height: 0 }, 0);
    }
  }, [activeDrawer, config.trackHeight, config.expandDuration, config.itemPaddingY, cartItems]);

  const handleHeaderMouseEnter = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    if ((config.triggerMode === 'both' || config.triggerMode === 'hover') && activeDrawer === 'none') {
      setActiveDrawer('menu');
    }
  };

  const handleHeaderMouseLeave = () => {
    if (config.triggerMode === 'click' || pinnedByClick) return;
    hoverTimeoutRef.current = setTimeout(() => setActiveDrawer('none'), 140);
  };

  const handleBurgerClick = () => {
    if (config.triggerMode === 'hover') return;
    if (activeDrawer === 'menu' && pinnedByClick) {
      setPinnedByClick(false);
      setActiveDrawer('none');
    } else {
      setPinnedByClick(true);
      setActiveDrawer('menu');
    }
  };

  const handleCartClick = () => {
    setPinnedByClick(activeDrawer !== 'cart');
    setActiveDrawer(activeDrawer === 'cart' ? 'none' : 'cart');
  };

  const updateCartQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item))
    );
  };

  const burgerInk = isMenuOpen ? theme.burgerActiveInk : theme.burgerInk;
  const burgerContent = (
    <>
      <span>Menu</span>
      <BurgerIconWrap $isOpen={isMenuOpen}>
        <BurgerCornerArrowSvg color={burgerInk} />
        <CloseCrossSvg color={burgerInk} />
      </BurgerIconWrap>
    </>
  );

  const cartContent = (
    <>
      <span>Cart</span>
      {isCartOpen ? (
        <span style={{ marginLeft: 'auto', display: 'flex', width: 10, height: 10 }}>
          <CloseCrossSvg color={theme.ink} />
        </span>
      ) : (
        <CartMetaText $mutedColor={theme.mutedInk}>
          <span>({String(totalCartQty).padStart(2, '0')})</span>
          <span>ITEMS</span>
        </CartMetaText>
      )}
    </>
  );

  return (
      <FixedPageNavbar $align={config.dockAlign}>
        <HeaderBox
          $theme={theme}
          $width={config.boxWidth}
          $height={config.headerHeight}
          onMouseEnter={handleHeaderMouseEnter}
          onMouseLeave={handleHeaderMouseLeave}
        >
          <LogoCell
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveDrawer(isMenuOpen ? 'none' : 'menu');
            }}
            aria-label="SAFDS Home"
            $theme={theme}
            $logoWidth={config.logoWidth}
          >
            <SafdsLogoSvg />
          </LogoCell>

          <ActionsCol>
            <ActionItemButton
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={isMenuOpen}
              $theme={theme}
              $isBurger
              $isActive={isMenuOpen}
              onClick={handleBurgerClick}
            >
              <HoverTextViewport>
                <HoverTextInner>
                  <HoverTextRow className="hover-text__current">{burgerContent}</HoverTextRow>
                  <HoverTextRow className="hover-text__next" $isNext aria-hidden="true">
                    {burgerContent}
                  </HoverTextRow>
                </HoverTextInner>
              </HoverTextViewport>
            </ActionItemButton>

            <ActionItemButton
              type="button"
              aria-label="Toggle cart drawer"
              aria-expanded={isCartOpen}
              $theme={theme}
              $isActive={isCartOpen}
              onClick={handleCartClick}
            >
              <HoverTextViewport>
                <HoverTextInner>
                  <HoverTextRow className="hover-text__current">{cartContent}</HoverTextRow>
                  <HoverTextRow className="hover-text__next" $isNext aria-hidden="true">
                    {cartContent}
                  </HoverTextRow>
                </HoverTextInner>
              </HoverTextViewport>
            </ActionItemButton>
          </ActionsCol>

          <HolderOuter ref={holderOuterRef} $theme={theme}>
            <HolderInner ref={holderInnerRef} $theme={theme}>
              <div ref={contentMeasureRef}>
                {activeDrawer === 'cart' ? (
                  <CartManifestView theme={theme} items={cartItems} onUpdateQty={updateCartQty} />
                ) : (
                  <MenuNav aria-label="Main Directory">
                    <MenuUl>
                      {MENU_ITEMS.map((item) => (
                        <li key={item.id} className="slint-menu-row">
                          <MenuItemAnchor
                            href={item.href}
                            $theme={theme}
                            $paddingY={config.itemPaddingY}
                            $indentHover={config.itemIndentHover}
                            $isActive={activeItem === item.id}
                            onClick={(e) => {
                              e.preventDefault();
                              setActiveItem(item.id);
                            }}
                          >
                            <MenuCornerArrowSvg color={theme.itemHoverInk} />
                            <span>{item.label}</span>
                          </MenuItemAnchor>
                        </li>
                      ))}
                    </MenuUl>
                  </MenuNav>
                )}
              </div>
            </HolderInner>

            <RollerTrackContainer $theme={theme} $trackHeight={config.trackHeight}>
              <RollerTrackStrip ref={trackStripRef} $theme={theme} $pitch={config.stripePitch} />
            </RollerTrackContainer>
          </HolderOuter>
        </HeaderBox>
      </FixedPageNavbar>
  );
}
