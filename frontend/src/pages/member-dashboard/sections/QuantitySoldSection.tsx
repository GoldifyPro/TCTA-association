import { QuantitySoldTable } from '../../../components/AuctionViews'
import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'

export default function QuantitySoldSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Quantity Sold</h1>
      <Loaded resource={RESOURCES.unionSales}>{items => <QuantitySoldTable items={items} />}</Loaded>
    </div>
  )
}
