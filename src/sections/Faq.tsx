import { CircleHelp, MessageCircleQuestion, MessagesSquare } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { AnimateIcon, AnimatedPlus } from '../ui/animated-icons'
import { faq, site } from '../content/ar'
import { Reveal } from '../motion/Reveal'
import { Button } from '../ui/Button'
import { SecHead } from '../ui/SecHead'
import { isPrerender } from '../lib/prerender'

type FaqItem = (typeof faq.items)[number]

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
            <Button href={site.whatsappHref} target="_blank" rel="noopener noreferrer" variant="soft">
              <MessagesSquare aria-hidden="true" />
              تحدث مع مستشار
            </Button>
          </Reveal>

          <Reveal delay={0.08}>
            <Accordion className="faq__list" type="single" collapsible defaultValue="faq-0">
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
