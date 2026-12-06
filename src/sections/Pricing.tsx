import {
  CalendarCheck,
  Check,
  Crown,
  Gift,
  ListChecks,
  MessageCircle,
  Minus,
  Package,
  PiggyBank,
  Plus,
  PlusCircle,
  Sparkles,
  Star,
  UsersRound,
} from 'lucide-react'
import { pricing } from '../content/ar'
import { Stagger, StaggerItem } from '../motion/Stagger'
import { Reveal } from '../motion/Reveal'
import { Button } from '../ui/Button'
import { SecHead } from '../ui/SecHead'
import { Tag } from '../ui/Tag'
import { cn } from '../lib/cx'
import { markBehavior, track } from '../lib/tracking'

export type Plan = (typeof pricing.plans)[number]

/** Exported for /pricing, which gives each plan its own section. */
export function PlanCard({ plan }: { plan: Plan }) {
  return (
    <article className={cn('plan', plan.featured && 'plan--featured')}>
      {plan.tag ? (
        <span className="plan__tag">
          <Tag tone="coral" icon={<Star aria-hidden="true" />}>{plan.tag}</Tag>
        </span>
      ) : null}

      <div className="plan__name">
        {plan.featured ? <Crown aria-hidden="true" /> : <Package aria-hidden="true" />}
        {plan.name}
      </div>
      <div className="plan__team">
        <UsersRound className="icon-pop" aria-hidden="true" />
        {plan.team}
      </div>

      <div className="plan__price">
        <span className="plan__amount" dir="ltr">
          {plan.price}
        </span>
        <span className="plan__unit">ريال للموظف شهرياً</span>
      </div>
      <p className="plan__vat">غير شامل الضريبة</p>
      {plan.save ? (
        <span className="plan__save">
          <PiggyBank aria-hidden="true" />
          {plan.save}
        </span>
      ) : null}
      <div className="plan__terms">
        <Tag tone="soft" className="plan__commit" icon={<CalendarCheck aria-hidden="true" />}>
          التزام سنوي
        </Tag>
      </div>

      <ul className="plan__features">
        {plan.features.map((feature) => (
          <li
            className={feature.included ? 'plan__feature' : 'plan__feature plan__feature--muted'}
            key={feature.label}
          >
            {feature.included ? <Check aria-hidden="true" /> : <Minus aria-hidden="true" />}
            <span>{feature.label}</span>
          </li>
        ))}
      </ul>

      {plan.badge ? (
        <div className="plan__badge">
          <Gift aria-hidden="true" />
          <span>{plan.badge}</span>
        </div>
      ) : null}

      <div className="plan__cta">
        <Button
          href="#booking"
          variant={plan.featured ? 'primary' : 'soft'}
          block
          data-plan={plan.id}
          onClick={() => {
            track('plan_cta_click', { plan: plan.id })
            markBehavior(`pricing_click_${plan.id}`)
          }}
        >
          {plan.id === 'lead' ? <MessageCircle aria-hidden="true" /> : <CalendarCheck aria-hidden="true" />}
          {plan.cta}
        </Button>
      </div>
    </article>
  )
}

export function Pricing({ sectionIndex = '11' }: { sectionIndex?: string } = {}) {
  return (
    <section className="section section--band pricing" id="pricing">
      <div className="ma-container">
        <SecHead index={sectionIndex} title={pricing.title} lead={pricing.lead} icon={Package} />

        <Stagger className="plans">
          {pricing.plans.map((plan) => (
            <StaggerItem className="plan-slot" key={plan.id}>
              {plan.featured ? (
                <div className="plan-glow">
                  <PlanCard plan={plan} />
                </div>
              ) : (
                <PlanCard plan={plan} />
              )}
            </StaggerItem>
          ))}
        </Stagger>

        <div className="matrix">
          <details
            className="matrix__details"
            onToggle={(event) => {
              if (!event.currentTarget.open) return
              track('compare_click')
              markBehavior('compare_click')
            }}
          >
            <summary className="matrix__summary">
              <span>
                <ListChecks aria-hidden="true" /> قارن كل المزايا
              </span>
              <Plus aria-hidden="true" />
            </summary>

            <FeatureTable />
          </details>
        </div>

        <PricingAddons />

      </div>
    </section>
  )
}

/** The full feature matrix: one sticky row of plan names, then a row per feature. */
export function FeatureTable() {
  // One list for every width: a sticky row of plan names, then a card row per feature.
  return (
    <div className="fmatrix" role="table" aria-label="مقارنة مزايا الباقات">
      <div className="fmatrix__head" role="row">
        <span className="fmatrix__label" role="columnheader">
          الميزة
        </span>
        {pricing.plans.map((plan) => (
          <span className={cn('fmatrix__plan', plan.featured && 'is-featured')} role="columnheader" key={plan.id}>
            {plan.featured ? <Crown aria-hidden="true" /> : null}
            {plan.name}
          </span>
        ))}
      </div>

      {pricing.matrix.map((row) => (
        <div className="fmatrix__row" role="row" key={row.label}>
          <span className="fmatrix__label" role="rowheader">
            {row.label}
          </span>
          {row.values.map((value, index) => {
            const plan = pricing.plans[index]
            return (
              <span
                role="cell"
                className={cn(
                  'fmatrix__cell',
                  value === '—' ? 'is-muted' : value === '✓' ? 'is-included' : 'is-value',
                  plan?.featured && 'is-featured',
                )}
                key={`${row.label}-${plan?.id ?? index}`}
              >
                {value === '✓' ? (
                  <Check aria-label="مشمولة" />
                ) : value === '—' ? (
                  <span className="sr-only">غير مشمولة</span>
                ) : (
                  <span className="fmatrix__pill">{value}</span>
                )}
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/** «تدريب موجّه»: extras priced separately, with a CTA to the booking form. `head={false}` when the page prints its own heading. */
export function PricingAddons({ head = true }: { head?: boolean } = {}) {
  return (
    <div className="addons">
      {head ? (
        <div className="addons__head">
          <div>
            <h3>
              <PlusCircle aria-hidden="true" />
              {pricing.addonsTitle}
            </h3>
            <p>{pricing.addonsLead}</p>
          </div>
          <Sparkles className="addons__spark" aria-hidden="true" size={20} />
        </div>
      ) : null}

      <div className="addons__grid">
        {pricing.addons.map((addon, index) => (
          <Reveal className="addon" key={addon.title} delay={index * 0.03}>
            <div className="addon__index">
              <Sparkles aria-hidden="true" />0{index + 1}
            </div>
            <h4>{addon.title}</h4>
            <p>{addon.body}</p>
          </Reveal>
        ))}
      </div>

      <div className="addons__cta">
        <Button
          href="#booking"
          variant="primary"
          onClick={() => {
            // «صمّم باقتك مع مستشار» is both the add-ons CTA and the advisor CTA.
            track('addons_cta_click')
            track('advisor_cta_click', { from: 'addons' })
            markBehavior('addons_click')
            markBehavior('advisor_cta')
          }}
        >
          <MessageCircle aria-hidden="true" />
          {pricing.addonsCta}
        </Button>
      </div>
    </div>
  )
}
