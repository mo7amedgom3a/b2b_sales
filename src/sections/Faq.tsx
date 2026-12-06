import { CircleHelp, MessageCircleQuestion, MessagesSquare } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { AnimateIcon, AnimatedPlus } from '../ui/animated-icons'
import { faq } from '../content/ar'
import { Reveal } from '../motion/Reveal'
import { Button } from '../ui/Button'
import { SecHead } from '../ui/SecHead'
import { isPrerender } from '../lib/prerender'
import { markBehavior, track } from '../lib/tracking'

type FaqItem = (typeof faq.items)[number]

/** Segmentation signals of single questions, matched by their text (not their position). */
function faqBehavior(question: string): string | null {
  if (question.includes('«قوى»')) return 'faq_qiwa'
  if (question.includes('ماذا لو لم تتحقق النتائج المتوقعة')) return 'faq_risk'
  return null
}

/** `faq_open` with the question's number in the full FAQ (1-based), also on /pricing's subset. */
function trackFaqOpen(item: FaqItem | undefined): void {
  if (!item) return
  const number = faq.items.indexOf(item) + 1
  track('faq_open', { index: number, id: number > 0 ? `faq_${number}` : 'faq_other' })
  const code = faqBehavior(item.q)
  if (code) markBehavior(code)
}

type FaqProps = {
  sectionIndex?: string
  /** A subset of the questions (e.g. the pricing ones on /pricing); all by default. */
  items?: readonly FaqItem[]
  title?: string
}

export function Faq({ sectionIndex = '12', items = faq.items, title = faq.title }: FaqProps = {}) {
  // The FAQPage JSON-LD is built from the same `faq` content at build time (scripts/seo-plugin.ts).
  return (
    <section className="section faq" id="faq">
      <div className="ma-container">
        <div className="faq__grid">
          <Reveal className="faq__aside">
            <SecHead index={sectionIndex} title={title} icon={CircleHelp} />
            <p className="faq__aside-note">
              <MessageCircleQuestion aria-hidden="true" />
              لم تجد سؤالك؟ تحدث مع مستشار التدريب وسنوضح لك كيف يُبنى المسار على فريقك وقطاعك.
            </p>
            <Button href="#booking" variant="soft">
              <MessagesSquare aria-hidden="true" />
              تحدث مع مستشار
            </Button>
          </Reveal>

          <Reveal delay={0.08}>
            <Accordion
              className="faq__list"
              type="single"
              collapsible
              defaultValue="faq-0"
              onValueChange={(value) => {
                if (value) trackFaqOpen(items[Number(value.replace('faq-', ''))])
              }}
            >
              {items.map((item, index) => (
                <AccordionItem value={`faq-${index}`} key={item.q}>
                  <AccordionTrigger
                    indicator={
                      <AnimateIcon animateOnHover>
                        <AnimatedPlus size={14} />
                      </AnimateIcon>
                    }
                  >
                    <span className="faq-item__q">
                      <CircleHelp className="faq-item__q-icon" aria-hidden="true" />
                      {item.q}
                    </span>
                  </AccordionTrigger>
                  {/* Closed answers stay in the static HTML (as `hidden`) for crawlers. */}
                  <AccordionContent forceMount={isPrerender || undefined}>
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
