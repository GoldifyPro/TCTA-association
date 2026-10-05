import { QuantitySoldTable } from '../../../components/AuctionViews'
import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'

export default function QuantitySoldSection() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Quantity Sold
      </h2>
      <Loaded resource={RESOURCES.unionSales}>{items => <QuantitySoldTable items={items} />}</Loaded>
    </div>
  )
}
