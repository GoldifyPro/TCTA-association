import { useEffect } from 'react'

export function useGlobalReveal() {
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      .reveal-section {
        opacity: 0;
        transform: translateY(36px);
        transition: opacity 0.75s cubic-bezier(0.22,1,0.36,1),
                    transform 0.75s cubic-bezier(0.22,1,0.36,1);
        will-change: opacity, transform;
      }
      .reveal-section.is-visible {
        opacity: 1;
        transform: none;
      }
      .reveal-card {
        opacity: 0;
        transform: translateY(28px);
        transition: opacity 0.65s cubic-bezier(0.22,1,0.36,1),
                    transform 0.65s cubic-bezier(0.22,1,0.36,1);
        will-change: opacity, transform;
      }
      .reveal-card.is-visible {
        opacity: 1;
        transform: none;
      }
    `
    document.head.appendChild(style)

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement
            const delay = el.dataset.delay ?? '0'
            setTimeout(() => el.classList.add('is-visible'), parseInt(delay))
            observer.unobserve(el)
          }
        })
      },
      { threshold: 0.07, rootMargin: '0px 0px -48px 0px' }
    )

    // Observe all sections and cards on the page, re-check on navigation
    const observe = () => {
      document.querySelectorAll('.reveal-section, .reveal-card').forEach(el => {
        if (!el.classList.contains('is-visible')) {
          observer.observe(el)
        }
      })
    }

    // Initial observe + watch for DOM changes (page navigation)
    observe()
    const mutation = new MutationObserver(observe)
    mutation.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      mutation.disconnect()
      document.head.removeChild(style)
    }
  }, [])
}
