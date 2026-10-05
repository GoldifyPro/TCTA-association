import BulletinList from '../../../components/BulletinList'
import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'

/** Member › Marketing Bulletin: TCTA's published market bulletins. */
export default function MarketingBulletinSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Marketing Bulletin</h1>
      <Loaded resource={RESOURCES.bulletins}>{items => <BulletinList items={items} />}</Loaded>
    </div>
  )
}
