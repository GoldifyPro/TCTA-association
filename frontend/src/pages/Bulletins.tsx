import { RESOURCES } from '../api/resources'
import BulletinList from '../components/BulletinList'
import Loaded from '../components/Loaded'

/** Public › Market Bulletins: TCTA's official market bulletins. */
export default function Bulletins() {
  return (
    <div className="pt-16">
      <div style={{ backgroundColor: '#0F2118' }} className="py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: '#C49228' }}>
            Publications
          </p>
          <h1 className="text-5xl font-bold text-white mb-4" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.025em' }}>
            Market Bulletins
          </h1>
          <p className="text-base mx-auto" style={{ color: '#7FA891', fontWeight: 300 }}>
            TCTA's official bulletins on cashew prices, auction results and the market.
          </p>
        </div>
      </div>
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <Loaded resource={RESOURCES.bulletins}>{items => <BulletinList items={items} />}</Loaded>
        </div>
      </section>
    </div>
  )
}
