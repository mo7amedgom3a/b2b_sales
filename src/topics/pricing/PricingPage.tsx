import { CalendarCheck, Check, CircleHelp, Crown, Gift, ListChecks, Package, PiggyBank, PlusCircle, Rocket } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { faq, pages, pricing } from '../../content/ar'
import { TopicSection } from '../../landings/TopicSection'
import { TopicHero } from '../../landings/TopicHero'
import { TopicShell } from '../../landings/TopicShell'
import { Booking } from '../../sections/Booking'
import { Faq } from '../../sections/Faq'
import { FeatureTable, PlanCard, PricingAddons } from '../../sections/Pricing'
import { SectionJump } from '../../ui/SectionJump'
import type { JumpItem } from '../../ui/SectionJump'

const copy = pages.pricing
const planIcons: Record<(typeof pricing.plans)[number]['id'], LucideIcon> = { start: Rocket, growth: Crown, lead: Package }
const planId = (id: string) => `plan-${id}`
/** In the order of `copy.faqQuestions`, not of the home FAQ. */
const faqItems = copy.faqQuestions.flatMap((q) => faq.items.filter((item) => item.q === q))

const jumpItems: JumpItem[] = [
  ...pricing.plans.map((plan) => ({ id: planId(plan.id), label: plan.name, Icon: planIcons[plan.id] })),
  { id: 'compare', label: copy.compareTitle, Icon: ListChecks },
  { id: 'extras', label: pricing.addonsTitle, Icon: PlusCircle },
  { id: 'faq', label: copy.faqTitle, Icon: CircleHelp },
  { id: 'booking', label: 'احجز جلسة', Icon: CalendarCheck },
]

/** /pricing — the home pricing section with each plan, the full matrix and the extras as their own sections. */
export default function PricingPage() {
  return (
    <TopicShell page="pricing">
      <TopicHero
        eyebrow={copy.hero.eyebrow}
        title={copy.hero.title}
        mark={copy.hero.mark}
        lead={pricing.lead}
        stats={copy.hero.stats}
        firstSection={planId(pricing.plans[0].id)}
      />
      <SectionJump items={jumpItems} label={copy.jumpLabel} variant="nodes" />

      {pricing.plans.map((plan, index) => {
        const fit = copy.plans[plan.id]
        return (
          <TopicSection
            key={plan.id}
            id={planId(plan.id)}
            kicker={plan.team}
            kickerIcon={planIcons[plan.id]}
            title={`باقة ${plan.name}`}
            lead={fit.lead}
            flip={index % 2 === 1}
            band={index % 2 === 1}
            figure={
              <div className="tp-plan">
                {plan.featured ? (
                  <div className="plan-glow">
                    <PlanCard plan={plan} />
                  </div>
                ) : (
                  <PlanCard plan={plan} />
                )}
              </div>
            }
          >
            <p className="tp-subhead">{copy.fitsTitle}</p>
            <ul className="tp-list">
              {fit.fits.map((line) => (
                <li key={line}>
                  <Check aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            {plan.save ? (
              <p className="tp-output">
                <PiggyBank aria-hidden="true" />
                <span>{plan.save}</span>
              </p>
            ) : null}
            {plan.badge ? (
              <p className="tp-output">
                <Gift aria-hidden="true" />
                <span>{plan.badge}</span>
              </p>
            ) : null}
          </TopicSection>
        )
      })}

      <TopicSection id="compare" kicker="المقارنة" kickerIcon={ListChecks} title={copy.compareTitle} lead={copy.compareLead} stacked>
        <div className="matrix tp-matrix">
          <FeatureTable />
        </div>
      </TopicSection>

      <TopicSection id="extras" kicker="يُضاف لأي باقة" kickerIcon={PlusCircle} title={pricing.addonsTitle} lead={pricing.addonsLead} band stacked>
        <PricingAddons head={false} />
      </TopicSection>

      <Faq items={faqItems} title={copy.faqTitle} />
      <Booking />
    </TopicShell>
  )
}
