/******/ (() => { // webpackBootstrap
/*!**********************************************!*\
  !*** ./src/carmo-h123-vertical-menu/view.js ***!
  \**********************************************/
/**
 * Vertical Table of Contents - Frontend functionality
 * Detects H2 and H3 headings, builds menu, and handles scroll highlighting
 */

(function () {
  'use strict';

  class VerticalTOC {
    constructor(blockElement) {
      this.block = blockElement;
      this.tocList = this.block.querySelector('.vertical-toc-list');
      this.tocNotice = this.block.querySelector('.vertical-toc-notice');
      this.hamburger = null;
      this.headings = [];
      this.ticking = false;
      this.scrollHandler = null;
      this.isMobile = window.innerWidth <= 768;
      if (!this.tocList) {
        return;
      }
      this.init();
    }
    init() {
      this.createHamburger();
      const contentArea = this.findContentArea();
      if (!contentArea) {
        return;
      }
      const allHeadingElements = contentArea.querySelectorAll('h2, h3');
      // Filter out the menu title (h2 inside the vertical menu block)
      const headingElements = Array.from(allHeadingElements).filter(heading => {
        // Exclude headings that are inside the vertical menu block
        return !this.block.contains(heading);
      });
      if (headingElements.length === 0) {
        this.showNoHeadingsMessage();
        return;
      }
      this.removeNotice();
      this.processHeadings(headingElements);
      this.buildMenu();
      this.initScrollSpy();
      this.initResizeHandler();
    }
    createHamburger() {
      this.hamburger = document.createElement('button');
      this.hamburger.className = 'vertical-toc-hamburger';
      this.hamburger.setAttribute('aria-label', 'Toggle menu');
      this.hamburger.innerHTML = `
				<span class="hamburger-icon">
					<span></span>
					<span></span>
					<span></span>
				</span>
			`;
      this.hamburger.addEventListener('click', () => {
        this.toggleMobileMenu();
      });
      this.block.appendChild(this.hamburger);
    }
    toggleMobileMenu() {
      const isOpen = this.block.classList.contains('mobile-open');
      if (isOpen) {
        this.block.classList.remove('mobile-open');
        this.hamburger.classList.remove('active');
      } else {
        this.block.classList.add('mobile-open');
        this.hamburger.classList.add('active');
      }
    }
    closeMobileMenu() {
      if (this.isMobile) {
        this.block.classList.remove('mobile-open');
        this.hamburger.classList.remove('active');
      }
    }
    initResizeHandler() {
      let resizeTimeout;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          const wasMobile = this.isMobile;
          this.isMobile = window.innerWidth <= 768;
          if (wasMobile && !this.isMobile) {
            this.block.classList.remove('mobile-open');
            this.hamburger.classList.remove('active');
          }
        }, 250);
      });
    }
    findContentArea() {
      const selectors = ['.entry-content', 'main', 'article', '.site-content', '#content'];
      for (const selector of selectors) {
        const element = document.querySelector(selector);
        if (element) {
          return element;
        }
      }
      return document.body;
    }
    showNoHeadingsMessage() {
      if (this.tocNotice) {
        this.tocNotice.textContent = 'No headings found on this page.';
      }
    }
    removeNotice() {
      if (this.tocNotice) {
        this.tocNotice.remove();
      }
    }
    processHeadings(headingElements) {
      headingElements.forEach((heading, index) => {
        if (!heading.id) {
          heading.id = this.generateHeadingId(heading, index);
        }
        this.headings.push({
          id: heading.id,
          text: heading.textContent.trim(),
          level: heading.tagName.toLowerCase(),
          element: heading
        });
      });
    }
    generateHeadingId(heading, index) {
      const text = heading.textContent.trim();
      const slug = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
      return `heading-${slug}-${index}`;
    }
    buildMenu() {
      this.tocList.innerHTML = '';
      let currentH2Item = null;
      let h3Count = 0;
      this.headings.forEach((heading, index) => {
        if (heading.level === 'h2') {
          h3Count = 0;
          for (let i = index + 1; i < this.headings.length; i++) {
            if (this.headings[i].level === 'h2') {
              break;
            }
            if (this.headings[i].level === 'h3') {
              h3Count++;
            }
          }
          const menuItem = this.createMenuItem(heading, h3Count > 0);
          this.tocList.appendChild(menuItem);
          currentH2Item = menuItem;
        } else if (heading.level === 'h3' && currentH2Item) {
          let sublist = currentH2Item.querySelector('.vertical-toc-sublist');
          if (!sublist) {
            sublist = this.createSublist();
            currentH2Item.appendChild(sublist);
          }
          const menuItem = this.createMenuItem(heading, false);
          sublist.appendChild(menuItem);
        }
      });
    }
    createMenuItem(heading, hasChildren) {
      const li = document.createElement('li');
      li.className = 'vertical-toc-item';
      const itemWrapper = document.createElement('div');
      itemWrapper.className = 'vertical-toc-item-wrapper';
      if (hasChildren) {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'vertical-toc-toggle';
        toggleBtn.setAttribute('aria-label', 'Toggle submenu');
        toggleBtn.innerHTML = '<span class="toggle-icon">+</span>';
        toggleBtn.addEventListener('click', e => {
          e.preventDefault();
          this.toggleSubmenu(li);
        });
        itemWrapper.appendChild(toggleBtn);
        li.classList.add('has-children');
      }
      const link = document.createElement('a');
      link.className = 'vertical-toc-link';
      link.href = `#${heading.id}`;
      link.textContent = heading.text;
      link.dataset.headingId = heading.id;
      link.addEventListener('click', e => {
        e.preventDefault();
        this.scrollToHeading(heading.id);
        this.closeMobileMenu();
      });
      itemWrapper.appendChild(link);
      li.appendChild(itemWrapper);
      return li;
    }
    createSublist() {
      const ul = document.createElement('ul');
      ul.className = 'vertical-toc-sublist';
      return ul;
    }
    toggleSubmenu(listItem) {
      const sublist = listItem.querySelector('.vertical-toc-sublist');
      const toggleBtn = listItem.querySelector('.vertical-toc-toggle');
      const toggleIcon = toggleBtn.querySelector('.toggle-icon');
      if (!sublist) {
        return;
      }
      const isCollapsed = listItem.classList.contains('collapsed');
      if (isCollapsed) {
        listItem.classList.remove('collapsed');
        toggleIcon.textContent = '+';
        sublist.style.maxHeight = sublist.scrollHeight + 'px';
        setTimeout(() => {
          sublist.style.maxHeight = 'none';
        }, 300);
      } else {
        listItem.classList.add('collapsed');
        toggleIcon.textContent = '-';
        sublist.style.maxHeight = sublist.scrollHeight + 'px';
        setTimeout(() => {
          sublist.style.maxHeight = '0';
        }, 10);
      }
    }
    scrollToHeading(headingId) {
      const target = document.getElementById(headingId);
      if (!target) {
        return;
      }
      const offset = 20;
      const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
    initScrollSpy() {
      this.scrollHandler = () => {
        if (!this.ticking) {
          window.requestAnimationFrame(() => {
            this.updateActiveLink();
            this.ticking = false;
          });
          this.ticking = true;
        }
      };
      this.updateActiveLink();
      window.addEventListener('scroll', this.scrollHandler, {
        passive: true
      });
    }
    updateActiveLink() {
      const scrollPosition = window.scrollY + 120;
      let currentActiveId = null;
      for (let i = this.headings.length - 1; i >= 0; i--) {
        const heading = this.headings[i];
        const elementTop = heading.element.getBoundingClientRect().top + window.pageYOffset;
        if (scrollPosition >= elementTop) {
          currentActiveId = heading.id;
          break;
        }
      }
      const allLinks = this.tocList.querySelectorAll('.vertical-toc-link');
      allLinks.forEach(link => {
        if (link.dataset.headingId === currentActiveId) {
          link.classList.add('active');
          const parentItem = link.closest('.vertical-toc-item');
          if (parentItem && parentItem.closest('.vertical-toc-sublist')) {
            const parentH2Item = parentItem.closest('.vertical-toc-item.has-children');
            if (parentH2Item && parentH2Item.classList.contains('collapsed')) {
              this.toggleSubmenu(parentH2Item);
            }
          }
        } else {
          link.classList.remove('active');
        }
      });
    }
    destroy() {
      if (this.scrollHandler) {
        window.removeEventListener('scroll', this.scrollHandler);
      }
    }
  }
  function initTOCBlocks() {
    const tocBlocks = document.querySelectorAll('.wp-block-create-block-carmo-h123-vertical-menu');
    tocBlocks.forEach(block => {
      new VerticalTOC(block);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTOCBlocks);
  } else {
    initTOCBlocks();
  }
})();
/******/ })()
;
//# sourceMappingURL=view.js.map