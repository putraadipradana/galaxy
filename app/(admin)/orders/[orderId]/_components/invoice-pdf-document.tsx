import {
  Document,
  Font,
  G,
  Image,
  Page,
  Rect,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer"

export type InvoicePdfData = {
  orderNumber: string
  issueDate: string
  customer: {
    name: string
    address: string
    phone: string
  }
  plateNumber: string
  items: Array<{
    id: string
    name: string
    quantity: number
    unitPrice: number
    lineTotal: number
  }>
  total: number
  paymentQrDataUrl?: string
  isPaid?: boolean
  paymentDate?: string
}

const fontSource = (weight: number) =>
  typeof document === "undefined"
    ? `${process.cwd()}/public/fonts/inter-${weight}.woff`
    : `/fonts/inter-${weight}.woff`

const geistFontSource = () =>
  typeof document === "undefined"
    ? `${process.cwd()}/public/fonts/geist-black-latin.ttf`
    : "/fonts/geist-black-latin.ttf"

Font.register({ family: "Inter", src: fontSource(400), fontWeight: 400 })
Font.register({ family: "Inter", src: fontSource(500), fontWeight: 500 })
Font.register({ family: "Inter", src: fontSource(600), fontWeight: 600 })
Font.register({ family: "Inter", src: fontSource(800), fontWeight: 800 })
Font.register({ family: "Geist", src: geistFontSource(), fontWeight: 900 })

const styles = StyleSheet.create({
  page: {
    paddingTop: 54,
    paddingHorizontal: 52,
    paddingBottom: 52,
    color: "#090909",
    fontFamily: "Inter",
    fontSize: 11,
    flexDirection: "column",
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 72,
  },
  seller: {
    color: "#666666",
    fontSize: 11,
    lineHeight: 1.5,
  },
  sellerName: {
    color: "#090909",
    fontWeight: 600,
  },
  title: {
    fontSize: 32,
    fontWeight: 800,
  },
  billMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
    minHeight: 86,
  },
  billBlock: {
    color: "#666666",
    fontSize: 11,
    lineHeight: 1.5,
  },
  billHeading: {
    color: "#090909",
    fontWeight: 600,
  },
  billText: {
    color: "#666666",
    fontSize: 11,
    lineHeight: 1.6,
  },
  customerName: {
    color: "#555555",
  },
  metadata: {
    width: 125,
    alignItems: "flex-end",
  },
  metadataGroup: {
    alignItems: "flex-end",
  },
  dateGroup: {
    marginTop: 18,
  },
  metadataLabel: {
    fontSize: 11,
    fontWeight: 600,
    lineHeight: 1.6,
  },
  metadataValue: {
    color: "#666666",
    fontSize: 12,
    lineHeight: 1.65,
  },
  wordmark: {
    flexDirection: "row",
    marginTop: 12,
  },
  wordmarkText: {
    fontFamily: "Geist",
    fontSize: 42,
    fontWeight: 900,
    letterSpacing: -1.1,
  },
  wordmarkDot: {
    color: "#00C8B3",
    marginLeft: -2,
  },
  table: {
    marginTop: 12,
    borderTopWidth: 0.6,
    borderTopColor: "#c9c9c9",
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 17,
  },
  tableHeading: {
    fontSize: 11,
    fontWeight: 600,
    lineHeight: 1.6,
  },
  descriptionColumn: {
    flexGrow: 1,
    flexBasis: 0,
    paddingRight: 8,
  },
  quantityColumn: {
    width: 65,
    textAlign: "center",
  },
  priceColumn: {
    width: 95,
    textAlign: "right",
  },
  totalColumn: {
    width: 120,
    textAlign: "right",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingBottom: 7,
  },
  itemText: {
    fontSize: 12,
    lineHeight: 1.5,
  },
  itemDetail: {
    color: "#666666",
    fontSize: 11,
    lineHeight: 1.45,
  },
  footer: {
    position: "absolute",
    right: 52,
    bottom: 52,
    left: 52,
  },
  footerHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 11,
    borderBottomWidth: 0.8,
    borderBottomColor: "#bdbdbd",
  },
  footerHeadingText: {
    fontSize: 11,
    fontWeight: 500,
    lineHeight: 1.6,
  },
  paymentTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginTop: 17,
  },
  paymentDetails: {
    alignItems: "flex-start",
  },
  paymentQrCode: {
    width: 96,
    height: 96,
  },
  paymentQrNote: {
    marginTop: 4,
    color: "#666666",
    fontSize: 8,
  },
  totalAmount: {
    fontSize: 30,
    fontWeight: 500,
    lineHeight: 1.27,
  },
})

function formatAmount(amount: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(
    Number.isFinite(amount) ? amount : 0
  )
}

function PaidStamp({ paymentDate }: { paymentDate?: string }) {
  return (
    <View style={{ marginLeft: -16 }}>
      <Svg width={210} height={100} viewBox="0 0 210 100">
        <G transform="rotate(-7 105 50)">
          <Rect
            x={18}
            y={15}
            width={176}
            height={70}
            rx={10}
            ry={10}
            fill="none"
            stroke="#00C8B3"
            strokeWidth={3}
          />
          <Rect
            x={24}
            y={21}
            width={164}
            height={58}
            rx={7}
            ry={7}
            fill="none"
            stroke="#00C8B3"
            strokeWidth={1}
          />
          <Text
            x={106}
            y={54}
            textAnchor="middle"
            style={{
              fontFamily: "Geist",
              fontSize: 20,
              fontWeight: 900,
              fill: "#00C8B3",
              letterSpacing: 1.2,
            }}
          >
            LUNAS
          </Text>
          {paymentDate && (
            <Text
              x={106}
              y={68}
              textAnchor="middle"
              style={{
                fontFamily: "Inter",
                fontSize: 7,
                fontWeight: 600,
                fill: "#00C8B3",
                letterSpacing: 0.4,
              }}
            >
              {paymentDate.toUpperCase()}
            </Text>
          )}
        </G>
      </Svg>
    </View>
  )
}

export function InvoicePdfDocument({ invoice }: { invoice: InvoicePdfData }) {
  return (
    <Document title={`Invoice ${invoice.orderNumber}`}>
      <Page size="LETTER" style={styles.page}>
        <View style={styles.top}>
          <View style={styles.seller}>
            <Text style={styles.sellerName}>Galaxy</Text>
            <Text>Gg. Jeruk</Text>
            <Text>Sangatta Utara, Kutim</Text>
            <Text>+62 823 3338 7023</Text>
          </View>
          <Text style={styles.title}>INVOICE</Text>
        </View>

        <View style={styles.billMeta}>
          <View style={styles.billBlock}>
            <Text style={styles.billHeading}>Ditagihkan ke</Text>
            <Text>{invoice.customer.name}</Text>
            <Text>{invoice.customer.address}</Text>
            <Text>{invoice.customer.phone}</Text>
          </View>
          <View style={styles.metadata}>
            <View style={styles.metadataGroup}>
              <Text style={styles.metadataLabel}>No.</Text>
              <Text style={styles.metadataValue}>{invoice.orderNumber}</Text>
            </View>
            <View style={[styles.metadataGroup, styles.dateGroup]}>
              <Text style={styles.metadataLabel}>Tanggal</Text>
              <Text style={styles.metadataValue}>{invoice.issueDate}</Text>
            </View>
          </View>
        </View>

        <View style={styles.wordmark}>
          <Text style={styles.wordmarkText}>Galaxy</Text>
          <Text style={[styles.wordmarkText, styles.wordmarkDot]}>.</Text>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeading, styles.descriptionColumn]}>
              Deskripsi
            </Text>
            <Text style={[styles.tableHeading, styles.quantityColumn]}>
              Qty
            </Text>
            <Text style={[styles.tableHeading, styles.priceColumn]}>Harga</Text>
            <Text style={[styles.tableHeading, styles.totalColumn]}>Total</Text>
          </View>
          {invoice.items.map((item) => (
            <View key={item.id} style={styles.itemRow} wrap={false}>
              <View style={styles.descriptionColumn}>
                <Text style={styles.itemText}>{item.name}</Text>
              </View>
              <Text style={[styles.itemText, styles.quantityColumn]}>
                {item.quantity}
              </Text>
              <Text style={[styles.itemText, styles.priceColumn]}>
                {formatAmount(item.unitPrice)}
              </Text>
              <Text style={[styles.itemText, styles.totalColumn]}>
                {formatAmount(item.lineTotal)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <View style={styles.footerHeading}>
            <Text style={styles.footerHeadingText}>
              {invoice.isPaid ? "Status pembayaran" : "Pembayaran"}
            </Text>
            <Text style={styles.footerHeadingText}>Total</Text>
          </View>
          <View style={styles.paymentTotal}>
            {invoice.isPaid ? (
              <PaidStamp paymentDate={invoice.paymentDate} />
            ) : (
              <View style={styles.paymentDetails}>
                {invoice.paymentQrDataUrl && (
                  <>
                    {/* React-PDF Image is embedded in the PDF, not an HTML img. */}
                    {/* eslint-disable-next-line jsx-a11y/alt-text */}
                    <Image
                      src={invoice.paymentQrDataUrl}
                      style={styles.paymentQrCode}
                    />
                    <Text style={styles.paymentQrNote}>
                      Scan to pay. Link valid for 7 days.
                    </Text>
                  </>
                )}
              </View>
            )}
            <Text style={styles.totalAmount}>
              {formatAmount(invoice.total)}
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  )
}
