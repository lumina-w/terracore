import introJs from 'intro.js';
import 'intro.js/introjs.css';

type TourStep = {
  element?: Element;
  title: string;
  intro: string;
  icon: string;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'floating';
  tooltipClass: string;
};

const source = document.querySelector<HTMLElement>('[data-docs-tour]');
if (source) {
  const templates = Array.from(source.querySelectorAll<HTMLTemplateElement>('[data-tour-step]'));
  const banks = source.parentElement?.querySelector<HTMLElement>('.tour-banks');
  const buttonBank = banks?.querySelector<HTMLElement>('[data-tour-button-bank]');
  const iconBank = banks;
  const desktop = () => window.matchMedia('(min-width: 1000px)').matches;
  const sheet = () => document.querySelector<HTMLElement>('[data-sheet]');
  let activeTour: ReturnType<typeof introJs> | null = null;

  const findTarget = (name: string): Element | null => {
    const matches = Array.from(
      document.querySelectorAll<HTMLElement>(`[data-tour-target="${name}"]`),
    );
    return matches.find((element) => element.getClientRects().length > 0) ?? matches[0] ?? null;
  };

  const toSteps = (): TourStep[] => {
    const isDesktop = desktop();
    return templates.flatMap((template, index) => {
      const targetName = isDesktop ? template.dataset.targetDesktop : template.dataset.targetMobile;
      const element = targetName ? findTarget(targetName) : null;
      if (targetName && !element) return [];
      const intro =
        !isDesktop && template.dataset.introMobile
          ? template.dataset.introMobile
          : (template.dataset.intro ?? '');
      const position =
        index === 1
          ? isDesktop
            ? 'right'
            : 'top'
          : index === 2
            ? 'bottom'
            : index === 4
              ? isDesktop
                ? 'left'
                : 'top'
              : index === 5
                ? 'top'
                : undefined;
      return [
        {
          ...(element ? { element } : {}),
          title: template.dataset.title ?? '',
          intro,
          icon: template.dataset.icon ?? 'circle-help',
          ...(position ? { position } : {}),
          tooltipClass: index === 0 ? 'tc-tour-tooltip tc-tour-welcome' : 'tc-tour-tooltip',
        },
      ];
    });
  };

  const ensureIcon = (element: Element, name: string) => {
    const current = element.querySelector<HTMLElement>(':scope > .tc-tour-icon');
    if (current?.dataset.icon === name) return;
    current?.remove();
    const span = document.createElement('span');
    span.className = 'tc-tour-icon';
    span.dataset.icon = name;
    span.setAttribute('aria-hidden', 'true');
    const sourceIcon = iconBank?.querySelector<HTMLElement>(`[data-tour-bank-icon="${name}"]`);
    if (sourceIcon) {
      if (name === 'terracore') span.classList.add('tc-tour-icon--logo');
      span.innerHTML = sourceIcon.innerHTML;
    }
    element.prepend(span);
  };

  const decorate = (steps: TourStep[], instance: ReturnType<typeof introJs>) => {
    const tooltip = document.querySelector<HTMLElement>('.tc-tour-tooltip');
    if (!tooltip) return;
    const indexValue = instance.getCurrentStep();
    const index = typeof indexValue === 'number' ? indexValue : 0;
    const title = tooltip.querySelector('.introjs-tooltip-title');
    if (title) ensureIcon(title, steps[index]?.icon ?? 'circle-help');

    const controls = tooltip.querySelector<HTMLElement>('.introjs-tooltipbuttons');
    if (!controls || !buttonBank) return;
    let footer = controls.querySelector<HTMLElement>('.tc-tour-footer');
    if (!footer) {
      footer = document.createElement('div');
      footer.className = 'tc-tour-footer';
      footer.innerHTML = buttonBank.innerHTML;
      controls.append(footer);
    }
    const first = index === 0;
    const last = index === steps.length - 1;
    footer
      .querySelector<HTMLElement>('[data-tour-control="previous"]')
      ?.toggleAttribute('hidden', first);
    footer
      .querySelector<HTMLElement>('[data-tour-control="next"]')
      ?.toggleAttribute('hidden', last);
    footer
      .querySelector<HTMLElement>('[data-tour-control="finish"]')
      ?.toggleAttribute('hidden', !last);
  };

  const animateExit = (card: HTMLElement | null, overlays: (Element | null)[]) => {
    if (
      !card ||
      typeof card.animate !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const reverse: KeyframeAnimationOptions = {
      duration: 300,
      easing: 'ease-out',
      direction: 'reverse',
      fill: 'forwards',
    };
    const clone = (element: HTMLElement, frames: Keyframe[]) => {
      const rect = element.getBoundingClientRect();
      const ghost = element.cloneNode(true) as HTMLElement;
      ghost.setAttribute('aria-hidden', 'true');
      ghost.inert = true;
      Object.assign(ghost.style, {
        position: 'fixed',
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        margin: '0',
        pointerEvents: 'none',
        animation: 'none',
        transition: 'none',
        transformOrigin: 'center',
        zIndex: getComputedStyle(element).zIndex,
      });
      document.body.append(ghost);
      const remove = () => ghost.remove();
      ghost.animate(frames, reverse).finished.then(remove, remove);
    };
    overlays.forEach((overlay) => {
      if (overlay instanceof HTMLElement) clone(overlay, [{ opacity: 0 }, { opacity: 1 }]);
    });
    clone(card, [
      { opacity: 0, transform: 'scale(0.9)' },
      { opacity: 1, offset: 0.5 },
      { opacity: 1, transform: 'scale(1)' },
    ]);
  };

  document.querySelectorAll<HTMLElement>('[data-tour-open]').forEach((button) => {
    button.addEventListener('click', () => {
      if (activeTour) {
        const previous = activeTour;
        activeTour = null;
        void previous.exit(true);
      }

      const isDesktop = desktop();
      const steps = toSteps();
      const instance = introJs();
      activeTour = instance;
      let sheetOpen = Boolean(sheet() && !sheet()!.hidden);

      instance.setOptions({
        steps: steps as never[],
        nextLabel: 'Siguiente',
        prevLabel: 'Anterior',
        doneLabel: '¡Empezar!',
        skipLabel: 'Cerrar',
        tooltipClass: 'tc-tour-tooltip',
        highlightClass: 'tc-tour-highlight',
        overlayOpacity: 0.5,
        showBullets: false,
        showProgress: steps.length > 1,
        exitOnOverlayClick: false,
        disableInteraction: true,
        scrollToElement: true,
        autoPosition: true,
      });

      if (!isDesktop) {
        instance.onbeforechange(async (target) => {
          const wantOpen = !!target?.closest?.('[data-sheet]');
          if (wantOpen !== sheetOpen) {
            sheetOpen = wantOpen;
            const navSheet = sheet();
            if (navSheet) {
              navSheet.hidden = wantOpen;
              document.body.style.overflow = wantOpen ? 'hidden' : '';
            }
            await new Promise((resolve) => window.setTimeout(resolve, 260));
          }
          return true;
        });
      }

      const syncDecor = () => decorate(steps, instance);
      const observer = new MutationObserver(syncDecor);
      observer.observe(document.body, { childList: true, subtree: true });
      instance.onchange(syncDecor);
      instance.onafterchange(syncDecor);

      const finish = () => {
        observer.disconnect();
        if (sheetOpen && !isDesktop) {
          const navSheet = sheet();
          if (navSheet) navSheet.hidden = true;
          document.body.style.overflow = '';
          sheetOpen = false;
        }
        if (activeTour === instance) activeTour = null;
      };
      instance.onBeforeExit(() => {
        animateExit(document.querySelector<HTMLElement>('.tc-tour-tooltip'), [
          document.querySelector('.introjs-overlay'),
          document.querySelector('.introjs-helperLayer'),
        ]);
        return true;
      });
      instance.oncomplete(finish);
      instance.onexit(finish);

      void instance.start();
    });
  });

  document.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-tour-control]');
    if (!button) return;
    event.preventDefault();
    const control = button.dataset.tourControl;
    const target =
      control === 'close'
        ? '.tc-tour-tooltip .introjs-skipbutton'
        : control === 'previous'
          ? '.tc-tour-tooltip .introjs-prevbutton'
          : control === 'finish'
            ? '.tc-tour-tooltip .introjs-nextbutton'
            : '.tc-tour-tooltip .introjs-nextbutton';
    document.querySelector<HTMLElement>(target)?.click();
  });
}
